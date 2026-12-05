import React, { useState, useEffect } from 'react';
import { AppUser, PaymentMethod, PaymentRecord, Reservation, ReservationStatus } from '../types';
import { SERVICES } from '../data/services';
import {
  createManualPayment,
  deletePaymentRecord,
  deleteReservation,
  getAdminDashboardData,
  getAppsScriptUrl,
  isGoogleSheetsConnected,
  setAppsScriptUrl,
  testAppsScriptConnection,
  updateReservationStatus,
  upsertClientProfile
} from '../services/sheetsApi';
import codeGsSource from '../../code.gs?raw';
import {
  CalendarCheck,
  Check,
  Copy,
  Database,
  DollarSign,
  Edit3,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  TrendingUp,
  Users,
  XCircle
} from 'lucide-react';

interface AdminPanelProps {
  currentUser: AppUser;
  refreshTrigger?: number;
  onOpenBookingForClient: (
    client: { name: string; phone: string; email?: string },
    isFollowUp: boolean,
    prevResId?: string,
    initialDate?: string,
    initialTimeSlot?: string
  ) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  refreshTrigger = 0,
  onOpenBookingForClient
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'agenda' | 'reservas' | 'crm' | 'cobros' | 'sheets'>('dashboard');

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [clients, setClients] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [resSearch, setResSearch] = useState('');
  const [resStatusFilter, setResStatusFilter] = useState<string>('all');
  const [crmSearch, setCrmSearch] = useState('');

  const getTodayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const [agendaDate, setAgendaDate] = useState<string>(getTodayStr());

  // Google Sheets (code.gs) Config State
  const [scriptUrlInput, setScriptUrlInput] = useState<string>(getAppsScriptUrl());
  const [testingUrl, setTestingUrl] = useState(false);
  const [connectionFeedback, setConnectionFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Client Modal (Create / Edit)
  const [showClientModal, setShowClientModal] = useState(false);
  const [editingClientId, setEditingClientId] = useState<string | undefined>(undefined);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientNotes, setClientNotes] = useState('');

  // Manual Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payClientName, setPayClientName] = useState('');
  const [payServiceName, setPayServiceName] = useState(SERVICES[0].name);
  const [payAmount, setPayAmount] = useState<number>(SERVICES[0].price);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('efectivo');
  const [payDate, setPayDate] = useState(getTodayStr());
  const [payNotes, setPayNotes] = useState('');

  const loadAllData = async () => {
    setLoading(true);
    try {
      const data = await getAdminDashboardData(currentUser.email);
      setReservations(data.reservations);
      setPayments(data.payments);
      setClients(data.clients);
    } catch (err) {
      console.warn('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [currentUser.email, refreshTrigger]);

  const handleStatusChange = async (res: Reservation, newStatus: ReservationStatus) => {
    if (!res.id) return;
    try {
      await updateReservationStatus(res.id, newStatus);
      await loadAllData();
    } catch (err: any) {
      alert(err?.message || 'Error al actualizar el estado de la reserva.');
    }
  };

  const handleDeleteReservation = async (res: Reservation) => {
    if (!res.id) return;
    const confirmed = window.confirm(
      `¿Eliminar la reserva de "${res.clientName}" (${res.date} a las ${res.timeSlot} hs)? El horario quedará libre.`
    );
    if (!confirmed) return;
    try {
      await deleteReservation(res.id);
      await loadAllData();
    } catch (err: any) {
      alert(err?.message || 'Error al eliminar la reserva.');
    }
  };

  const openNewClientModal = () => {
    setEditingClientId(undefined);
    setClientName('');
    setClientPhone('');
    setClientEmail('');
    setClientNotes('');
    setShowClientModal(true);
  };

  const openEditClientModal = (c: AppUser) => {
    setEditingClientId(c.id);
    setClientName(c.displayName);
    setClientPhone(c.phone);
    setClientEmail(c.email);
    setClientNotes(c.notes || '');
    setShowClientModal(true);
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) return;
    try {
      await upsertClientProfile({
        id: editingClientId,
        displayName: clientName.trim(),
        phone: clientPhone.trim(),
        email: clientEmail.trim(),
        notes: clientNotes.trim()
      });
      setShowClientModal(false);
      await loadAllData();
    } catch (err: any) {
      alert(err?.message || 'Error al guardar ficha del paciente.');
    }
  };

  const handleCreateManualPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payClientName.trim() || payAmount <= 0) return;
    try {
      await createManualPayment({
        reservationId: `manual_${Date.now()}`,
        clientName: payClientName.trim(),
        serviceName: payServiceName,
        amount: Number(payAmount),
        paymentMethod: payMethod,
        status: 'completado',
        date: payDate,
        notes: payNotes.trim() || 'Cobro registrado en clínica'
      });
      setShowPaymentModal(false);
      setPayClientName('');
      setPayNotes('');
      await loadAllData();
    } catch (err: any) {
      alert(err?.message || 'Error al registrar cobro.');
    }
  };

  const handleDeletePayment = async (id: string) => {
    if (!window.confirm('¿Deseas eliminar este registro de cobro?')) return;
    try {
      await deletePaymentRecord(id);
      await loadAllData();
    } catch (err: any) {
      alert(err?.message || 'Error al eliminar cobro.');
    }
  };

  const handleExportCSV = () => {
    if (payments.length === 0) return;
    const headers = ['Fecha', 'Paciente', 'Servicio', 'Monto (UYU)', 'Metodo de Pago', 'Estado', 'Notas'];
    const rows = payments.map((p) => [
      p.date,
      `"${p.clientName}"`,
      `"${p.serviceName}"`,
      p.amount,
      p.paymentMethod,
      p.status,
      `"${p.notes || ''}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Ayre_Bienestar_Cobros_${getTodayStr()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTestAndSaveUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestingUrl(true);
    setConnectionFeedback(null);
    const result = await testAppsScriptConnection(scriptUrlInput);
    setConnectionFeedback(result);
    if (result.ok) {
      setAppsScriptUrl(scriptUrlInput);
      await loadAllData();
    }
    setTestingUrl(false);
  };

  const handleDisconnectSheets = () => {
    setAppsScriptUrl('');
    setScriptUrlInput('');
    setConnectionFeedback({ ok: true, message: 'Desconectado de Google Sheets. Usando modo local.' });
    loadAllData();
  };

  const handleCopyCodeGs = async () => {
    await navigator.clipboard.writeText(codeGsSource);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // KPIs
  const today = getTodayStr();
  const currentMonth = today.slice(0, 7);
  const turnosHoy = reservations.filter((r) => r.date === today && r.status !== 'cancelado').length;
  const ingresosHoy = payments
    .filter((p) => p.date === today && p.status === 'completado')
    .reduce((acc, p) => acc + (p.amount || 0), 0);
  const ingresosMes = payments
    .filter((p) => p.date?.startsWith(currentMonth) && p.status === 'completado')
    .reduce((acc, p) => acc + (p.amount || 0), 0);

  const filteredReservations = reservations.filter((r) => {
    const q = resSearch.toLowerCase();
    const matchesSearch =
      r.clientName.toLowerCase().includes(q) ||
      r.clientPhone.includes(resSearch) ||
      r.serviceName.toLowerCase().includes(q);
    const matchesStatus = resStatusFilter === 'all' || r.status === resStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredClients = clients.filter(
    (c) =>
      c.displayName.toLowerCase().includes(crmSearch.toLowerCase()) ||
      c.phone.includes(crmSearch) ||
      (c.email || '').toLowerCase().includes(crmSearch.toLowerCase())
  );

  const agendaTimeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00',
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
  ];
  const agendaReservations = reservations.filter((r) => r.date === agendaDate && r.status !== 'cancelado');

  const sheetsConnected = isGoogleSheetsConnected();

  return (
    <div className="py-10 bg-[#faf7f2] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Header */}
        <div className="bg-[#f5efe6] p-6 sm:p-8 rounded-3xl border border-[#e5dcd3] shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#b08968] tracking-widest uppercase">
              <Shield className="w-4 h-4 text-[#c9a96e]" />
              <span>Panel de Dirección · Ayre Bienestar</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#2e2620] font-normal">
              Gestión Clínica & Agenda
            </h1>
            <p className="text-xs text-[#63574e]">
              18 de Julio 1234, Paysandú · Cuenta: <span className="font-medium text-[#2e2620]">{currentUser.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('sheets')}
              className={`px-4 py-2.5 text-xs font-semibold rounded-xl border transition-luxury flex items-center gap-2 ${
                sheetsConnected
                  ? 'bg-[#eaf0eb] border-[#8a9e8c] text-[#2e2620]'
                  : 'bg-[#faf7f2] border-[#d9ccbe] text-[#7a5c42] hover:bg-white'
              }`}
            >
              <Database className="w-4 h-4 text-[#b08968]" />
              <span>{sheetsConnected ? 'Google Sheets Conectado' : 'Conectar Google Sheets (code.gs)'}</span>
            </button>

            <button
              onClick={loadAllData}
              disabled={loading}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl shadow-sm transition-luxury flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualizar</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#e5dcd3] pb-3 text-xs font-semibold">
          {[
            { id: 'dashboard' as const, label: 'Resumen' },
            { id: 'agenda' as const, label: 'Agenda Diaria' },
            { id: 'reservas' as const, label: `Reservas (${reservations.length})` },
            { id: 'crm' as const, label: `Pacientes (${clients.length})` },
            { id: 'cobros' as const, label: `Cobros (${payments.length})` },
            { id: 'sheets' as const, label: 'Google Sheets (code.gs)' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl transition-luxury ${
                activeTab === t.id
                  ? 'bg-[#2e2620] text-white shadow-sm'
                  : 'text-[#63574e] hover:bg-[#f5efe6] hover:text-[#2e2620]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-[#faf7f2] p-6 rounded-2xl border border-[#e5dcd3] shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[#8a796b]">
                  <span className="text-xs uppercase font-semibold">Pacientes</span>
                  <Users className="w-4 h-4 text-[#b08968]" />
                </div>
                <div className="font-editorial text-4xl text-[#2e2620] tabular-nums">{clients.length}</div>
                <p className="text-[11px] text-[#8a796b]">Registrados en clínica</p>
              </div>

              <div className="bg-[#faf7f2] p-6 rounded-2xl border border-[#e5dcd3] shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[#8a796b]">
                  <span className="text-xs uppercase font-semibold">Turnos Hoy</span>
                  <CalendarCheck className="w-4 h-4 text-[#8a9e8c]" />
                </div>
                <div className="font-editorial text-4xl text-[#b08968] tabular-nums">{turnosHoy}</div>
                <p className="text-[11px] text-[#8a796b]">Citas activas para hoy</p>
              </div>

              <div className="bg-[#faf7f2] p-6 rounded-2xl border border-[#e5dcd3] shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[#8a796b]">
                  <span className="text-xs uppercase font-semibold">Ingresos Hoy</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="font-editorial text-4xl text-[#2e2620] tabular-nums">
                  $ {ingresosHoy.toLocaleString('es-UY')}
                </div>
                <p className="text-[11px] text-[#8a796b]">UYU recaudados hoy</p>
              </div>

              <div className="bg-[#faf7f2] p-6 rounded-2xl border border-[#e5dcd3] shadow-sm space-y-2">
                <div className="flex items-center justify-between text-[#8a796b]">
                  <span className="text-xs uppercase font-semibold">Ingresos del Mes</span>
                  <TrendingUp className="w-4 h-4 text-[#c9a96e]" />
                </div>
                <div className="font-editorial text-4xl text-[#2e2620] tabular-nums">
                  $ {ingresosMes.toLocaleString('es-UY')}
                </div>
                <p className="text-[11px] text-[#8a796b]">Total del mes actual</p>
              </div>
            </div>

            <div className="bg-[#faf7f2] rounded-3xl border border-[#e5dcd3] shadow-sm overflow-hidden">
              <div className="p-6 border-b border-[#e5dcd3] flex items-center justify-between">
                <div>
                  <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold">
                    Próximas Citas
                  </h3>
                  <p className="text-xs text-[#8a796b]">Turnos activos a partir de hoy</p>
                </div>
                <button
                  onClick={() => setActiveTab('agenda')}
                  className="text-xs text-[#b08968] hover:text-[#7a5c42] font-semibold"
                >
                  Ir a Agenda Diaria →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f5efe6] text-[#63574e] uppercase font-semibold text-[10px] tracking-wider border-b border-[#e5dcd3]">
                    <tr>
                      <th className="py-3 px-6">Fecha & Hora</th>
                      <th className="py-3 px-6">Paciente</th>
                      <th className="py-3 px-6">Tratamiento</th>
                      <th className="py-3 px-6">Teléfono</th>
                      <th className="py-3 px-6">Estado</th>
                      <th className="py-3 px-6 text-right">Acciones Rápidas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0e7dc]">
                    {reservations
                      .filter((r) => r.date >= today && r.status !== 'cancelado')
                      .slice(0, 8)
                      .map((res) => (
                        <tr key={res.id} className="hover:bg-[#f5efe6]/40 transition-luxury">
                          <td className="py-4 px-6 font-medium text-[#2e2620] tabular-nums whitespace-nowrap">
                            {res.date} · {res.timeSlot} hs
                          </td>
                          <td className="py-4 px-6 font-semibold text-[#2e2620]">{res.clientName}</td>
                          <td className="py-4 px-6 text-[#63574e]">{res.serviceName}</td>
                          <td className="py-4 px-6 tabular-nums">{res.clientPhone}</td>
                          <td className="py-4 px-6">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase ${
                                res.status === 'confirmado'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : res.status === 'pagado'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {res.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right whitespace-nowrap space-x-3">
                            {res.status === 'pendiente' && (
                              <button
                                onClick={() => handleStatusChange(res, 'confirmado')}
                                className="text-[11px] font-semibold text-[#8a9e8c] hover:underline"
                              >
                                Confirmar
                              </button>
                            )}
                            {res.status !== 'pagado' && (
                              <button
                                onClick={() => handleStatusChange(res, 'pagado')}
                                className="text-[11px] font-semibold text-blue-700 hover:underline"
                              >
                                Marcar Pagado
                              </button>
                            )}
                            <button
                              onClick={() => handleStatusChange(res, 'cancelado')}
                              className="text-[11px] text-stone-500 hover:text-red-700 hover:underline"
                            >
                              Cancelar
                            </button>
                          </td>
                        </tr>
                      ))}
                    {reservations.filter((r) => r.date >= today && r.status !== 'cancelado').length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-xs text-[#8a796b]">
                          No hay citas programadas a partir de hoy.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: AGENDA DIARIA */}
        {activeTab === 'agenda' && (
          <div className="space-y-6">
            <div className="bg-[#f5efe6] p-4 rounded-2xl border border-[#e5dcd3] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-[#2e2620] uppercase tracking-wider">
                  Fecha:
                </label>
                <input
                  type="date"
                  value={agendaDate}
                  onChange={(e) => setAgendaDate(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-white border border-[#d9ccbe] rounded-lg font-medium text-[#2e2620]"
                />
                <button
                  onClick={() => setAgendaDate(getTodayStr())}
                  className="px-3 py-1.5 text-xs font-medium bg-[#faf7f2] border border-[#d9ccbe] rounded-lg hover:bg-white text-[#2e2620]"
                >
                  Hoy
                </button>
              </div>

              <span className="text-xs text-[#8a796b]">
                {agendaReservations.length} citas activas este día
              </span>
            </div>

            <div className="bg-[#faf7f2] rounded-3xl border border-[#e5dcd3] shadow-sm overflow-hidden p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#e5dcd3] pb-4">
                <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold">
                  Grilla Horaria (09:00 a 20:00 hs)
                </h3>
                <p className="text-xs text-[#8a796b]">Haz clic en cualquier turno libre para agendar.</p>
              </div>

              <div className="divide-y divide-[#f0e7dc]">
                {agendaTimeSlots.map((slot) => {
                  const resAtSlot = agendaReservations.find((r) => r.timeSlot === slot);
                  return (
                    <div
                      key={slot}
                      className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl transition-luxury ${
                        resAtSlot ? 'bg-[#f5efe6]/80 border border-[#e5dcd3]' : 'hover:bg-[#f5efe6]/30'
                      }`}
                    >
                      <div className="flex items-center gap-4 sm:w-44 shrink-0">
                        <div className="w-10 h-10 rounded-full bg-[#f0e7dc] flex items-center justify-center font-editorial text-base font-semibold text-[#b08968] tabular-nums">
                          {slot}
                        </div>
                        <div>
                          <span className="font-semibold text-xs text-[#2e2620] block">{slot} hs</span>
                          <span className="text-[10px] text-[#8a796b]">1 hora</span>
                        </div>
                      </div>

                      <div className="flex-1">
                        {resAtSlot ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm text-[#2e2620]">
                                {resAtSlot.clientName}
                              </span>
                              <span className="text-xs text-[#b08968]">({resAtSlot.serviceName})</span>
                              {resAtSlot.isFollowUp && (
                                <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-[#eaf0eb] text-[#3b523e]">
                                  Seguimiento
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 text-xs text-[#63574e]">
                              <span>Tel: {resAtSlot.clientPhone}</span>
                              <span>$ {resAtSlot.servicePrice} UYU</span>
                              {resAtSlot.notes && <span>Obs: {resAtSlot.notes}</span>}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400 italic">Disponible</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {resAtSlot ? (
                          <>
                            <select
                              value={resAtSlot.status}
                              onChange={(e) =>
                                handleStatusChange(resAtSlot, e.target.value as ReservationStatus)
                              }
                              className="px-2 py-1 text-xs bg-white border border-[#d9ccbe] rounded-lg font-medium text-[#2e2620]"
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="confirmado">Confirmado</option>
                              <option value="pagado">Pagado</option>
                              <option value="cancelado">Cancelado</option>
                            </select>
                            <button
                              onClick={() => handleDeleteReservation(resAtSlot)}
                              className="p-1.5 text-stone-400 hover:text-red-700"
                              title="Eliminar reserva"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() =>
                              onOpenBookingForClient({ name: '', phone: '' }, false, undefined, agendaDate, slot)
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-[#b08968] bg-[#f5efe6] hover:bg-[#ede4d8] border border-[#d9ccbe] rounded-lg transition-luxury"
                          >
                            + Agendar aquí
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB: RESERVAS */}
        {activeTab === 'reservas' && (
          <div className="space-y-6">
            <div className="bg-[#f5efe6] p-4 rounded-2xl border border-[#e5dcd3] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-[#8a796b] absolute left-3 top-3" />
                <input
                  type="text"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  placeholder="Buscar por paciente, teléfono o tratamiento..."
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <select
                  value={resStatusFilter}
                  onChange={(e) => setResStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] font-medium"
                >
                  <option value="all">Todos los estados</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="confirmado">Confirmado</option>
                  <option value="pagado">Pagado</option>
                  <option value="cancelado">Cancelado</option>
                </select>

                <button
                  onClick={() => onOpenBookingForClient({ name: '', phone: '' }, false)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl shadow-sm flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nueva Reserva</span>
                </button>
              </div>
            </div>

            <div className="bg-[#faf7f2] rounded-3xl border border-[#e5dcd3] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f5efe6] text-[#63574e] uppercase font-semibold text-[10px] tracking-wider border-b border-[#e5dcd3]">
                    <tr>
                      <th className="py-3 px-6">Fecha & Hora</th>
                      <th className="py-3 px-6">Paciente</th>
                      <th className="py-3 px-6">Teléfono</th>
                      <th className="py-3 px-6">Tratamiento</th>
                      <th className="py-3 px-6">Monto</th>
                      <th className="py-3 px-6">Estado</th>
                      <th className="py-3 px-6 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0e7dc]">
                    {filteredReservations.map((res) => (
                      <tr key={res.id} className="hover:bg-[#f5efe6]/40 transition-luxury">
                        <td className="py-4 px-6 font-medium text-[#2e2620] tabular-nums whitespace-nowrap">
                          {res.date} · {res.timeSlot} hs
                        </td>
                        <td className="py-4 px-6 font-semibold text-[#2e2620]">{res.clientName}</td>
                        <td className="py-4 px-6 tabular-nums text-[#63574e]">{res.clientPhone}</td>
                        <td className="py-4 px-6 text-[#2e2620]">{res.serviceName}</td>
                        <td className="py-4 px-6 tabular-nums text-[#63574e]">
                          $ {res.servicePrice.toLocaleString('es-UY')} UYU
                        </td>
                        <td className="py-4 px-6 whitespace-nowrap">
                          <select
                            value={res.status}
                            onChange={(e) => handleStatusChange(res, e.target.value as ReservationStatus)}
                            className="px-2 py-1 text-xs bg-white border border-[#d9ccbe] rounded-lg font-semibold text-[#2e2620]"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="confirmado">Confirmado</option>
                            <option value="pagado">Pagado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap space-x-2">
                          <button
                            onClick={() =>
                              onOpenBookingForClient(
                                { name: res.clientName, phone: res.clientPhone, email: res.clientEmail },
                                true,
                                res.id
                              )
                            }
                            className="text-[#b08968] hover:text-[#7a5c42] font-semibold text-[11px]"
                          >
                            + Seguimiento
                          </button>
                          <button
                            onClick={() => handleDeleteReservation(res)}
                            className="p-1.5 text-stone-400 hover:text-red-700"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: CRM DE PACIENTES */}
        {activeTab === 'crm' && (
          <div className="space-y-6">
            <div className="bg-[#f5efe6] p-4 rounded-2xl border border-[#e5dcd3] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-[#8a796b] absolute left-3 top-3" />
                <input
                  type="text"
                  value={crmSearch}
                  onChange={(e) => setCrmSearch(e.target.value)}
                  placeholder="Buscar paciente por nombre, teléfono o correo..."
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <button
                onClick={openNewClientModal}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl shadow-sm flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo Paciente</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClients.map((client) => {
                const clientRes = reservations.filter(
                  (r) => r.clientId === client.id || r.clientPhone === client.phone
                );
                const lastRes = clientRes[0];

                return (
                  <div
                    key={client.id}
                    className="bg-[#faf7f2] p-6 rounded-2xl border border-[#e5dcd3] shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-editorial text-xl font-semibold text-[#2e2620]">
                          {client.displayName}
                        </h4>
                        <button
                          onClick={() => openEditClientModal(client)}
                          className="p-1.5 text-[#8a796b] hover:text-[#b08968] rounded-lg"
                          title="Editar ficha"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-2 space-y-1 text-xs text-[#63574e]">
                        <p>
                          Tel: <span className="font-medium text-[#2e2620]">{client.phone}</span>
                        </p>
                        {client.email && <p className="truncate">Email: {client.email}</p>}
                        <p className="text-[11px] text-[#8a796b]">
                          {clientRes.length} {clientRes.length === 1 ? 'sesión' : 'sesiones'} registradas
                        </p>
                        {client.notes && (
                          <p className="mt-2 p-2.5 bg-[#f5efe6] rounded-lg text-[11px] text-[#7a5c42] italic">
                            "{client.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#f0e7dc] flex items-center justify-between gap-2">
                      <button
                        onClick={() =>
                          onOpenBookingForClient(
                            { name: client.displayName, phone: client.phone, email: client.email },
                            false
                          )
                        }
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-lg transition-luxury"
                      >
                        + Cita Nueva
                      </button>

                      <button
                        onClick={() =>
                          onOpenBookingForClient(
                            { name: client.displayName, phone: client.phone, email: client.email },
                            true,
                            lastRes?.id
                          )
                        }
                        className="px-3 py-1.5 text-xs font-semibold text-[#3b523e] bg-[#eaf0eb] hover:bg-[#dfe8e0] rounded-lg transition-luxury"
                      >
                        + Seguimiento
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: COBROS */}
        {activeTab === 'cobros' && (
          <div className="space-y-6">
            <div className="bg-[#f5efe6] p-4 rounded-2xl border border-[#e5dcd3] flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold">
                  Control de Cobros
                </h3>
                <p className="text-xs text-[#8a796b]">
                  Registro contable automático y manual de sesiones
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleExportCSV}
                  disabled={payments.length === 0}
                  className="px-4 py-2 text-xs font-semibold text-[#2e2620] bg-white hover:bg-[#faf7f2] border border-[#d9ccbe] rounded-xl flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                  <span>Exportar CSV</span>
                </button>

                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Registrar Cobro</span>
                </button>
              </div>
            </div>

            <div className="bg-[#faf7f2] rounded-3xl border border-[#e5dcd3] shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f5efe6] text-[#63574e] uppercase font-semibold text-[10px] tracking-wider border-b border-[#e5dcd3]">
                    <tr>
                      <th className="py-3 px-6">Fecha</th>
                      <th className="py-3 px-6">Paciente</th>
                      <th className="py-3 px-6">Tratamiento</th>
                      <th className="py-3 px-6">Método</th>
                      <th className="py-3 px-6">Monto</th>
                      <th className="py-3 px-6 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0e7dc]">
                    {payments.map((p) => (
                      <tr key={p.id} className="hover:bg-[#f5efe6]/40 transition-luxury">
                        <td className="py-4 px-6 text-[#2e2620] tabular-nums whitespace-nowrap">{p.date}</td>
                        <td className="py-4 px-6 font-semibold text-[#2e2620]">{p.clientName}</td>
                        <td className="py-4 px-6 text-[#63574e]">{p.serviceName}</td>
                        <td className="py-4 px-6 uppercase font-semibold text-[#b08968] text-[11px]">
                          {p.paymentMethod}
                        </td>
                        <td className="py-4 px-6 tabular-nums font-semibold text-[#2e2620]">
                          $ {p.amount.toLocaleString('es-UY')} UYU
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          <button
                            onClick={() => handleDeletePayment(p.id!)}
                            className="p-1.5 text-stone-400 hover:text-red-700"
                            title="Eliminar cobro"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: GOOGLE SHEETS & APPS SCRIPT (code.gs) */}
        {activeTab === 'sheets' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Connection Form & Status */}
            <div className="lg:col-span-5 bg-[#faf7f2] p-6 sm:p-8 rounded-3xl border border-[#e5dcd3] shadow-sm space-y-6">
              <div>
                <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold">
                  Conexión con Google Sheets
                </h3>
                <p className="text-xs text-[#63574e] mt-1 leading-relaxed">
                  Conecta la web directamente a tu Google Sheet usando el archivo <code className="px-1.5 py-0.5 bg-[#f5efe6] rounded text-[#7a5c42]">code.gs</code>. 
                  Además de guardar Clientes, Reservas y Cobros, creará automáticamente cada cita en tu Google Calendar.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-[#e5dcd3] bg-[#f5efe6] text-xs space-y-1">
                <p className="font-semibold text-[#2e2620]">
                  Estado actual: {sheetsConnected ? 'Conectado en vivo a Google Sheets' : 'Modo Local (Listo para conectar)'}
                </p>
                <p className="text-[11px] text-[#63574e]">
                  {sheetsConnected
                    ? 'Todas las reservas, clientes y cobros se guardan en tu Hoja de Cálculo.'
                    : 'Actualmente los datos de prueba se guardan en este navegador hasta que pegues tu URL de Apps Script.'}
                </p>
              </div>

              <form onSubmit={handleTestAndSaveUrl} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-[#2e2620] mb-1.5">
                    URL de Aplicación Web de Apps Script
                  </label>
                  <input
                    type="url"
                    required
                    value={scriptUrlInput}
                    onChange={(e) => setScriptUrlInput(e.target.value)}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                  />
                </div>

                {connectionFeedback && (
                  <div
                    className={`p-3 rounded-xl text-xs ${
                      connectionFeedback.ok
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    {connectionFeedback.message}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={testingUrl}
                    className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl shadow-sm transition-luxury"
                  >
                    {testingUrl ? 'Probando conexión...' : 'Probar y Guardar Conexión'}
                  </button>

                  {sheetsConnected && (
                    <button
                      type="button"
                      onClick={handleDisconnectSheets}
                      className="py-2.5 px-4 text-xs font-medium text-[#63574e] bg-white border border-[#d9ccbe] rounded-xl hover:bg-[#f5efe6]"
                    >
                      Desconectar
                    </button>
                  )}
                </div>
              </form>

              <div className="pt-4 border-t border-[#e5dcd3] space-y-2 text-xs text-[#63574e]">
                <p className="font-semibold text-[#2e2620]">Pasos rápidos de instalación:</p>
                <ol className="list-decimal list-inside space-y-1.5 text-[11px] leading-relaxed">
                  <li>Crea una hoja nueva en Google Sheets.</li>
                  <li>Ve a <strong>Extensiones → Apps Script</strong>.</li>
                  <li>Pega el código <code className="text-[#7a5c42]">code.gs</code> de la derecha y guarda.</li>
                  <li>Ejecuta la función <strong>inicializarBaseDeDatos</strong> una vez para crear las pestañas y dar permisos de Sheets + Calendar.</li>
                  <li>Pulsa <strong>Implementar → Nueva implementación → Aplicación web</strong> (Ejecutar como: Yo · Acceso: Cualquier usuario).</li>
                  <li>Copia la URL generada y pégala arriba.</li>
                </ol>
              </div>
            </div>

            {/* Right: Copyable code.gs Viewer */}
            <div className="lg:col-span-7 bg-[#2e2620] text-[#faf7f2] rounded-3xl border border-[#44382f] overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-[#241d18] border-b border-[#44382f] flex items-center justify-between">
                <div>
                  <h4 className="font-editorial text-xl text-[#e5cb9b] font-semibold">code.gs</h4>
                  <p className="text-[11px] text-[#a8998b]">Google Apps Script listo para copiar y pegar</p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCodeGs}
                  className="px-4 py-2 text-xs font-semibold text-[#2e2620] bg-[#e5cb9b] hover:bg-[#c9a96e] rounded-xl flex items-center gap-1.5 transition-luxury"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? '¡Copiado!' : 'Copiar code.gs'}</span>
                </button>
              </div>
              <pre className="p-6 text-[11px] leading-relaxed overflow-auto max-h-[520px] font-mono text-[#e8dfd5]">
                <code>{codeGsSource}</code>
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Create/Edit Client */}
      {showClientModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#faf7f2] rounded-3xl max-w-md w-full border border-[#e5dcd3] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#e5dcd3] pb-3">
              <h4 className="font-editorial text-2xl font-semibold text-[#2e2620]">
                {editingClientId ? 'Editar Ficha de Paciente' : 'Alta de Paciente'}
              </h4>
              <button onClick={() => setShowClientModal(false)} className="text-stone-400 hover:text-stone-700">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">Teléfono / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">Notas Terapéuticas</label>
                <textarea
                  rows={3}
                  value={clientNotes}
                  onChange={(e) => setClientNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowClientModal(false)}
                  className="px-4 py-2 text-xs text-[#63574e]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl"
                >
                  Guardar Ficha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Register Manual Payment */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#faf7f2] rounded-3xl max-w-md w-full border border-[#e5dcd3] shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#e5dcd3] pb-3">
              <h4 className="font-editorial text-2xl font-semibold text-[#2e2620]">
                Registrar Cobro Manual
              </h4>
              <button onClick={() => setShowPaymentModal(false)} className="text-stone-400 hover:text-stone-700">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateManualPayment} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">Paciente *</label>
                <input
                  type="text"
                  required
                  value={payClientName}
                  onChange={(e) => setPayClientName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">Tratamiento</label>
                <select
                  value={payServiceName}
                  onChange={(e) => {
                    setPayServiceName(e.target.value);
                    const match = SERVICES.find((s) => s.name === e.target.value);
                    if (match) setPayAmount(match.price);
                  }}
                  className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                >
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ($ {s.price} UYU)
                    </option>
                  ))}
                  <option value="Pack 5 Sesiones">Pack 5 Sesiones</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium text-[#63574e] mb-1">Monto ($ UYU) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#63574e] mb-1">Método</label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="transferencia">Transferencia BROU</option>
                    <option value="mercadopago">Mercado Pago</option>
                    <option value="tarjeta">Débito / Crédito</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">Fecha</label>
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#63574e] mb-1">Notas</label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 text-xs text-[#63574e]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl"
                >
                  Registrar Cobro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
