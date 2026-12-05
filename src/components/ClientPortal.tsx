import React, { useState, useEffect } from 'react';
import { AppUser, PaymentRecord, Reservation } from '../types';
import { getClientPortalData, updateReservationStatus } from '../services/sheetsApi';
import { generateClientCalendarUrl } from '../services/calendarService';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  LogOut,
  Sparkles,
  XCircle
} from 'lucide-react';

interface ClientPortalProps {
  currentUser: AppUser;
  onOpenBooking: () => void;
  onLogout: () => void;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({
  currentUser,
  onOpenBooking,
  onLogout
}) => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getClientPortalData(currentUser);
      setReservations(data.reservations);
      setPayments(data.payments);
    } catch (err) {
      console.warn('Error loading client data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser.id]);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  const upcomingReservations = reservations
    .filter((r) => r.date >= todayStr && r.status !== 'cancelado')
    .sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`));

  const nextAppointment = upcomingReservations[0] || null;

  const attendedCount = reservations.filter(
    (r) => r.status === 'pagado' || (r.status === 'confirmado' && r.date < todayStr)
  ).length;

  const handleCancelReservation = async (res: Reservation) => {
    if (!res.id) return;
    const confirmed = window.confirm(
      `¿Confirmas la cancelación de tu turno de ${res.serviceName} del ${res.date} a las ${res.timeSlot} hs? El horario volverá a quedar disponible en la clínica.`
    );
    if (!confirmed) return;

    try {
      await updateReservationStatus(res.id, 'cancelado');
      await loadData();
    } catch {
      setActionError('No se pudo cancelar el turno. Por favor contáctanos por WhatsApp.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmado':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
            Confirmado
          </span>
        );
      case 'pagado':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
            Completado & Pagado
          </span>
        );
      case 'cancelado':
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-stone-200 text-stone-600">
            Cancelado
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
            Pendiente
          </span>
        );
    }
  };

  return (
    <div className="py-12 lg:py-16 bg-[#faf7f2] min-h-[80vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Welcome Header */}
        <div className="bg-[#f5efe6] p-6 sm:p-8 rounded-3xl border border-[#e5dcd3] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#b08968] tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Portal Privado de Pacientes</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#2e2620] font-normal">
              Hola, <span className="font-semibold text-[#b08968]">{currentUser.displayName}</span>
            </h1>
            <p className="text-xs text-[#63574e]">
              {currentUser.email} {currentUser.phone ? `· ${currentUser.phone}` : ''} · Historial y turnos
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenBooking}
              className="px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-full shadow-sm transition-luxury flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Agendar Nuevo Turno</span>
            </button>
            <button
              onClick={onLogout}
              className="p-2.5 text-[#8a796b] hover:text-[#b08968] rounded-full hover:bg-[#ede4d8] transition-luxury"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Next Appointment Card */}
          <div className="md:col-span-2 bg-[#faf7f2] p-6 rounded-2xl border border-[#e5dcd3] shadow-sm flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#b08968] uppercase tracking-wider">
                Próxima Cita Programada
              </span>
              {nextAppointment && getStatusBadge(nextAppointment.status)}
            </div>

            {nextAppointment ? (
              <div className="space-y-2">
                <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold">
                  {nextAppointment.serviceName}
                </h3>
                <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#63574e]">
                  <div className="flex items-center gap-1.5 font-medium text-[#2e2620]">
                    <Calendar className="w-4 h-4 text-[#b08968]" />
                    <span>{nextAppointment.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium text-[#2e2620]">
                    <Clock className="w-4 h-4 text-[#8a9e8c]" />
                    <span>
                      {nextAppointment.timeSlot} hs ({nextAppointment.serviceDuration} min)
                    </span>
                  </div>
                  <span>$ {nextAppointment.servicePrice.toLocaleString('es-UY')} UYU</span>
                </div>

                <div className="pt-3 flex flex-wrap gap-3">
                  <a
                    href={generateClientCalendarUrl(nextAppointment)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#b08968] hover:text-[#7a5c42] font-semibold transition-luxury"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Guardar en Google Calendar</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    onClick={() => handleCancelReservation(nextAppointment)}
                    className="text-xs text-stone-500 hover:text-red-700 underline transition-luxury"
                  >
                    Cancelar este turno
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center sm:text-left text-xs text-[#8a796b]">
                <p>No tienes citas programadas próximamente.</p>
                <button
                  onClick={onOpenBooking}
                  className="mt-2 text-[#b08968] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Elige un horario para tu próxima sesión</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Sessions Counter Card */}
          <div className="bg-[#faf7f2] p-6 rounded-2xl border border-[#e5dcd3] shadow-sm flex flex-col justify-between space-y-2">
            <span className="text-xs font-semibold text-[#8a796b] uppercase tracking-wider">
              Sesiones Asistidas
            </span>
            <div className="font-editorial text-5xl text-[#b08968] font-normal tabular-nums">
              {attendedCount}
            </div>
            <p className="text-xs text-[#63574e]">
              Tratamientos completados en tu historial terapéutico.
            </p>
          </div>
        </div>

        {actionError && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* History of Reservations Table */}
        <div className="bg-[#faf7f2] rounded-3xl border border-[#e5dcd3] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#e5dcd3] flex items-center justify-between">
            <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold">
              Historial de Reservas & Citas
            </h3>
            <span className="text-xs text-[#8a796b]">
              Total: {reservations.length} {reservations.length === 1 ? 'reserva' : 'reservas'}
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-[#8a796b] animate-pulse">
              Cargando tu historial...
            </div>
          ) : reservations.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#8a796b] space-y-3">
              <p>Aún no has registrado citas en Ayre Bienestar.</p>
              <button
                onClick={onOpenBooking}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#b08968] rounded-full shadow-sm"
              >
                Reservar Mi Primer Turno
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f5efe6] text-[#63574e] uppercase font-semibold text-[10px] tracking-wider border-b border-[#e5dcd3]">
                  <tr>
                    <th className="py-3 px-6">Fecha & Hora</th>
                    <th className="py-3 px-6">Tratamiento</th>
                    <th className="py-3 px-6">Arancel</th>
                    <th className="py-3 px-6">Estado</th>
                    <th className="py-3 px-6 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e7dc]">
                  {reservations.map((res) => (
                    <tr key={res.id} className="hover:bg-[#f5efe6]/40 transition-luxury">
                      <td className="py-4 px-6 font-medium text-[#2e2620] tabular-nums whitespace-nowrap">
                        {res.date} · {res.timeSlot} hs
                      </td>
                      <td className="py-4 px-6 text-[#2e2620]">
                        <span className="font-medium">{res.serviceName}</span>
                        {res.isFollowUp && (
                          <span className="ml-2 text-[10px] text-[#8a9e8c] font-semibold uppercase">
                            (Seguimiento)
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 tabular-nums text-[#63574e]">
                        $ {res.servicePrice.toLocaleString('es-UY')} UYU
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">{getStatusBadge(res.status)}</td>
                      <td className="py-4 px-6 text-right whitespace-nowrap space-x-3">
                        {res.status !== 'cancelado' && res.status !== 'pagado' && (
                          <button
                            onClick={() => handleCancelReservation(res)}
                            className="text-stone-500 hover:text-red-700 transition-luxury text-[11px]"
                          >
                            Cancelar
                          </button>
                        )}
                        <a
                          href={generateClientCalendarUrl(res)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#b08968] hover:text-[#7a5c42] font-semibold transition-luxury inline-flex items-center gap-1 text-[11px]"
                        >
                          <Calendar className="w-3 h-3" />
                          <span>Google Cal</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Payments & Receipts History */}
        <div className="bg-[#faf7f2] rounded-3xl border border-[#e5dcd3] shadow-sm overflow-hidden">
          <div className="p-6 border-b border-[#e5dcd3] flex items-center justify-between">
            <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold">
              Comprobantes de Pago & Facturación
            </h3>
            <span className="text-xs text-[#8a796b]">{payments.length} comprobantes</span>
          </div>

          {payments.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#8a796b]">
              Los recibos de tus sesiones abonadas aparecerán aquí una vez registrados en clínica.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f5efe6] text-[#63574e] uppercase font-semibold text-[10px] tracking-wider border-b border-[#e5dcd3]">
                  <tr>
                    <th className="py-3 px-6">Fecha</th>
                    <th className="py-3 px-6">Servicio</th>
                    <th className="py-3 px-6">Método de Pago</th>
                    <th className="py-3 px-6">Monto</th>
                    <th className="py-3 px-6 text-right">Comprobante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0e7dc]">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-[#f5efe6]/40 transition-luxury">
                      <td className="py-4 px-6 text-[#2e2620] tabular-nums whitespace-nowrap">{p.date}</td>
                      <td className="py-4 px-6 font-medium text-[#2e2620]">{p.serviceName}</td>
                      <td className="py-4 px-6 uppercase text-[#63574e] font-medium text-[11px]">
                        {p.paymentMethod}
                      </td>
                      <td className="py-4 px-6 tabular-nums font-semibold text-[#2e2620]">
                        $ {p.amount.toLocaleString('es-UY')} UYU
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <button
                          onClick={() => setSelectedReceipt(p)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f5efe6] hover:bg-[#ede4d8] text-[#b08968] font-semibold rounded-lg transition-luxury"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Ver Recibo</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#faf7f2] rounded-3xl max-w-md w-full border border-[#e5dcd3] shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#e5dcd3]">
              <div>
                <h4 className="font-editorial text-2xl font-semibold text-[#2e2620]">Ayre Bienestar</h4>
                <p className="text-[11px] text-[#8a796b]">18 de Julio 1234 · Paysandú, Uruguay</p>
              </div>
              <button onClick={() => setSelectedReceipt(null)} className="p-1.5 text-stone-400 hover:text-stone-800">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#f5efe6] rounded-xl space-y-1">
                <span className="text-[10px] font-semibold text-[#8a796b] uppercase">Recibo Oficial</span>
                <p className="font-semibold text-sm text-[#2e2620]">
                  Nº REC-{selectedReceipt.id?.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-[#63574e]">Fecha: {selectedReceipt.date}</p>
              </div>

              <div className="flex justify-between py-1 border-b border-[#f0e7dc]">
                <span className="text-[#63574e]">Paciente:</span>
                <span className="font-semibold text-[#2e2620]">{selectedReceipt.clientName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#f0e7dc]">
                <span className="text-[#63574e]">Tratamiento:</span>
                <span className="font-medium text-[#2e2620]">{selectedReceipt.serviceName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#f0e7dc]">
                <span className="text-[#63574e]">Forma de Pago:</span>
                <span className="uppercase font-semibold text-[#b08968]">{selectedReceipt.paymentMethod}</span>
              </div>
              <div className="flex justify-between py-2 text-sm font-semibold border-b border-[#e5dcd3]">
                <span>Total Abonado:</span>
                <span className="tabular-nums text-[#2e2620]">
                  $ {selectedReceipt.amount.toLocaleString('es-UY')} UYU
                </span>
              </div>
              <div className="text-center pt-2">
                <p className="text-[11px] text-emerald-800 font-semibold flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Pago Confirmado & Asentado en Clínica</span>
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-xl shadow-sm transition-luxury"
              >
                Imprimir / Guardar PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
