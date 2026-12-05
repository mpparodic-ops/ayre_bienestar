import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { AppUser, Reservation, ServiceItem } from '../types';
import { SERVICES } from '../data/services';
import {
  createReservation,
  findClientByPhone,
  getAvailabilitySlots,
  registerUser
} from '../services/sheetsApi';
import { generateClientCalendarUrl } from '../services/calendarService';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  Sparkles,
  User as UserIcon
} from 'lucide-react';

interface BookingFlowProps {
  selectedServiceInitial?: ServiceItem | null;
  currentUser: AppUser | null;
  prefillClient?: { name: string; phone: string; email?: string } | null;
  isFollowUp?: boolean;
  previousReservationId?: string;
  initialDate?: string;
  initialTimeSlot?: string;
  onUserRegistered?: (user: AppUser) => void;
  onBookingComplete?: (reservation: Reservation) => void;
  onGoToPortal?: () => void;
  onClose?: () => void;
}

function formatDateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getNextOpenDays(count = 5): { dateStr: string; label: string; subLabel: string }[] {
  const days: { dateStr: string; label: string; subLabel: string }[] = [];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  const cursor = new Date();
  for (let i = 0; i < 14 && days.length < count; i++) {
    const candidate = new Date(cursor);
    candidate.setDate(cursor.getDate() + i);
    if (candidate.getDay() === 0) continue; // Skip Sunday

    const dateStr = formatDateLocal(candidate);
    const label =
      i === 0
        ? 'Hoy'
        : i === 1
        ? 'Mañana'
        : `${dayNames[candidate.getDay()]} ${candidate.getDate()}`;
    const subLabel = `${candidate.getDate()} ${monthNames[candidate.getMonth()]}`;
    days.push({ dateStr, label, subLabel });
  }
  return days;
}

export const BookingFlow: React.FC<BookingFlowProps> = ({
  selectedServiceInitial,
  currentUser,
  prefillClient,
  isFollowUp = false,
  previousReservationId,
  initialDate,
  initialTimeSlot,
  onUserRegistered,
  onBookingComplete,
  onGoToPortal,
  onClose
}) => {
  const quickDays = getNextOpenDays(5);

  const [step, setStep] = useState<1 | 2 | 3 | 'success'>(
    selectedServiceInitial ? 2 : 1
  );
  const [selectedService, setSelectedService] = useState<ServiceItem>(
    selectedServiceInitial || SERVICES[0]
  );

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    if (initialDate) return initialDate;
    return quickDays[0]?.dateStr || formatDateLocal(new Date());
  });
  const [selectedSlot, setSelectedSlot] = useState<string>(initialTimeSlot || '');

  // Patient fields
  const [patientType, setPatientType] = useState<'nuevo' | 'frecuente'>('nuevo');
  const [searchPhone, setSearchPhone] = useState('');
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);

  const [clientName, setClientName] = useState(prefillClient?.name || currentUser?.displayName || '');
  const [clientPhone, setClientPhone] = useState(prefillClient?.phone || currentUser?.phone || '');
  const [clientEmail, setClientEmail] = useState(prefillClient?.email || currentUser?.email || '');
  const [notes, setNotes] = useState('');

  // Optional account creation during booking
  const [wantsAccount, setWantsAccount] = useState(false);
  const [accountPassword, setAccountPassword] = useState('');

  // Slots & submission
  const [occupiedSlots, setOccupiedSlots] = useState<Record<string, boolean>>({});
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdReservation, setCreatedReservation] = useState<Reservation | null>(null);

  useEffect(() => {
    if (selectedServiceInitial) {
      setSelectedService(selectedServiceInitial);
      setStep(2);
    }
  }, [selectedServiceInitial]);

  useEffect(() => {
    if (prefillClient) {
      setClientName(prefillClient.name);
      setClientPhone(prefillClient.phone);
      setClientEmail(prefillClient.email || '');
    } else if (currentUser) {
      setClientName(currentUser.displayName);
      setClientPhone(currentUser.phone);
      setClientEmail(currentUser.email);
    }
  }, [currentUser, prefillClient]);

  const getDayInfo = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dayNum = dateObj.getDay();
    return {
      isSunday: dayNum === 0,
      isSaturday: dayNum === 6
    };
  };

  const dayInfo = getDayInfo(selectedDate);

  const dailySlots = dayInfo.isSunday
    ? []
    : dayInfo.isSaturday
    ? ['09:00', '10:00', '11:00', '12:00', '13:00']
    : ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!selectedDate || dayInfo.isSunday) {
        setOccupiedSlots({});
        return;
      }
      setLoadingSlots(true);
      try {
        const map = await getAvailabilitySlots(selectedDate);
        if (active) {
          setOccupiedSlots(map);
          if (selectedSlot && map[selectedSlot]) {
            setSelectedSlot('');
          }
        }
      } catch {
        if (active) setOccupiedSlots({});
      } finally {
        if (active) setLoadingSlots(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [selectedDate, dayInfo.isSunday]);

  const handleFrequentLookup = async () => {
    setSearchFeedback(null);
    if (!searchPhone.trim()) return;
    const found = await findClientByPhone(searchPhone);
    if (found) {
      setClientName(found.name);
      setClientPhone(found.phone);
      if (found.email) setClientEmail(found.email);
      setSearchFeedback(`Ficha encontrada: ${found.name}`);
    } else {
      setSearchFeedback('No encontramos registros con ese teléfono. Completa tus datos debajo.');
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!clientName.trim()) {
      setErrorMessage('Por favor ingresa tu nombre completo.');
      return;
    }
    if (!clientPhone.trim() || clientPhone.replace(/\D/g, '').length < 7) {
      setErrorMessage('Por favor ingresa un número de teléfono o WhatsApp válido.');
      return;
    }
    if (dayInfo.isSunday || !selectedSlot) {
      setErrorMessage('Por favor selecciona una fecha y horario disponible.');
      return;
    }
    if (wantsAccount && (!clientEmail.trim() || accountPassword.length < 4)) {
      setErrorMessage('Para crear tu cuenta ingresa un correo electrónico y una contraseña (mínimo 4 caracteres).');
      return;
    }

    setSubmitting(true);
    try {
      let activeClientId = currentUser?.id || `guest_${Date.now()}`;

      // If guest wants to create a client account simultaneously
      if (!currentUser && wantsAccount) {
        const newUser = await registerUser({
          displayName: clientName.trim(),
          phone: clientPhone.trim(),
          email: clientEmail.trim(),
          password: accountPassword
        });
        activeClientId = newUser.id;
        if (onUserRegistered) onUserRegistered(newUser);
      }

      const payload: Omit<Reservation, 'id'> = {
        clientId: activeClientId,
        clientName: clientName.trim(),
        clientPhone: clientPhone.trim(),
        clientEmail: clientEmail.trim() || undefined,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        serviceDuration: selectedService.duration,
        servicePrice: selectedService.price,
        date: selectedDate,
        timeSlot: selectedSlot,
        status: 'pendiente',
        notes: notes.trim() || undefined,
        isFollowUp,
        previousReservationId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const res = await createReservation(payload);
      const saved: Reservation = {
        id: res.id,
        googleCalendarEventId: res.googleCalendarEventId,
        ...payload
      };

      setCreatedReservation(saved);
      setStep('success');
      confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 } });

      if (onBookingComplete) onBookingComplete(saved);
    } catch (err: any) {
      setErrorMessage(err?.message || 'No se pudo completar la reserva. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetFlow = () => {
    setStep(1);
    setSelectedSlot('');
    setCreatedReservation(null);
    setErrorMessage(null);
  };

  const buildWhatsAppConfirmUrl = (res: Reservation) => {
    const text = `Hola Ayre Bienestar, acabo de reservar un turno:%0A• Tratamiento: ${res.serviceName}%0A• Fecha: ${res.date}%0A• Hora: ${res.timeSlot} hs%0A• Nombre: ${res.clientName}`;
    return `https://wa.me/59899123456?text=${text}`;
  };

  return (
    <div className="space-y-6">
      {/* 3-Step Indicator Bar */}
      {step !== 'success' && (
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#e5dcd3]">
          {[
            { num: 1 as const, label: 'Tratamiento' },
            { num: 2 as const, label: 'Fecha y Hora' },
            { num: 3 as const, label: 'Tus Datos' }
          ].map((item) => {
            const isActive = step === item.num;
            const isDone = step > item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => {
                  if (item.num < step || (item.num === 2 && selectedService) || (item.num === 3 && selectedSlot && !dayInfo.isSunday)) {
                    setStep(item.num);
                  }
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium transition-luxury ${
                  isActive
                    ? 'bg-[#2e2620] text-[#faf7f2] shadow-sm font-semibold'
                    : isDone
                    ? 'bg-[#eaf0eb] text-[#3b523e]'
                    : 'bg-[#f5efe6] text-[#8a796b]'
                }`}
              >
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold bg-white/15">
                  {isDone ? '✓' : item.num}
                </span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {errorMessage && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* STEP 1: SERVICE SELECTION */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-editorial text-2xl text-[#2e2620] font-semibold">
              Elige tu tratamiento
            </h4>
            <span className="text-xs text-[#8a796b]">Paso 1 de 3</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
            {SERVICES.map((service) => {
              const selected = selectedService.id === service.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setSelectedService(service)}
                  className={`text-left p-3.5 rounded-2xl border transition-luxury flex gap-3 items-center ${
                    selected
                      ? 'bg-[#f5efe6] border-[#b08968] ring-1 ring-[#b08968] shadow-sm'
                      : 'bg-white border-[#e5dcd3] hover:border-[#b08968]/60'
                  }`}
                >
                  <img
                    src={service.imageUrl}
                    alt={service.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#ede4d8]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-editorial text-lg font-semibold text-[#2e2620] leading-tight truncate">
                      {service.name}
                    </p>
                    <p className="text-[11px] text-[#63574e] line-clamp-1 mt-0.5">
                      {service.tagline}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs">
                      <span className="text-[#8a796b] flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {service.duration} min
                      </span>
                      <span className="font-semibold text-[#b08968] tabular-nums">
                        $ {service.price.toLocaleString('es-UY')}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#e5dcd3] flex items-center justify-between">
            <div className="text-xs text-[#63574e]">
              Seleccionado: <strong className="text-[#2e2620]">{selectedService.name}</strong>
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-full shadow-sm transition-luxury flex items-center gap-1.5"
            >
              <span>Elegir Fecha y Hora</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: DATE & TIME SLOT PICKER */}
      {step === 2 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-editorial text-2xl text-[#2e2620] font-semibold">
                Selecciona fecha y horario
              </h4>
              <p className="text-xs text-[#8a796b] mt-0.5">
                {selectedService.name} · {selectedService.duration} min · $ {selectedService.price.toLocaleString('es-UY')} UYU
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs font-medium text-[#b08968] hover:underline flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Cambiar terapia</span>
            </button>
          </div>

          {/* Quick Day Chips + Full Date Picker */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-[#2e2620] uppercase tracking-wider">
              1. Día de tu sesión
            </label>
            <div className="grid grid-cols-5 gap-2">
              {quickDays.map((d) => {
                const active = selectedDate === d.dateStr;
                return (
                  <button
                    key={d.dateStr}
                    type="button"
                    onClick={() => setSelectedDate(d.dateStr)}
                    className={`py-2 px-1 rounded-xl border text-center transition-luxury ${
                      active
                        ? 'bg-[#b08968] border-[#b08968] text-white shadow-sm'
                        : 'bg-white border-[#e5dcd3] text-[#2e2620] hover:border-[#b08968]'
                    }`}
                  >
                    <span className="block text-xs font-semibold">{d.label}</span>
                    <span className={`block text-[10px] ${active ? 'text-[#faf7f2]' : 'text-[#8a796b]'}`}>
                      {d.subLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <div className="flex-1">
                <input
                  type="date"
                  min={formatDateLocal(new Date())}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-[#d9ccbe] rounded-xl text-xs text-[#2e2620] font-medium focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                />
              </div>
              <p className="text-[11px] text-[#8a796b]">
                {dayInfo.isSunday
                  ? 'Domingos cerrado. Por favor elige de Lun a Sáb.'
                  : dayInfo.isSaturday
                  ? 'Sábados: 09:00 a 14:00 hs'
                  : 'Lun a Vie: 09:00 a 20:00 hs'}
              </p>
            </div>
          </div>

          {/* Time Slot Grid */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#2e2620] uppercase tracking-wider">
                2. Horarios disponibles
              </label>
              {!dayInfo.isSunday && !loadingSlots && (
                <span className="text-[11px] text-[#8a9e8c] font-medium">
                  {dailySlots.filter((s) => !occupiedSlots[s]).length} libres
                </span>
              )}
            </div>

            {dayInfo.isSunday ? (
              <div className="p-6 bg-[#f5efe6] rounded-2xl text-center text-xs text-[#7a5c42]">
                Nuestra clínica permanece cerrada los domingos para descanso. Selecciona cualquier día de lunes a sábado.
              </div>
            ) : loadingSlots ? (
              <div className="p-6 bg-[#f5efe6] rounded-2xl text-center text-xs text-[#8a796b] animate-pulse">
                Consultando disponibilidad en tiempo real...
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {dailySlots.map((slot) => {
                  const isBooked = Boolean(occupiedSlots[slot]);
                  const isSelected = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isBooked}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-medium transition-luxury tabular-nums ${
                        isBooked
                          ? 'bg-stone-200/70 text-stone-400 cursor-not-allowed line-through'
                          : isSelected
                          ? 'bg-[#2e2620] text-white shadow-md font-semibold'
                          : 'bg-white border border-[#e0d3c4] text-[#2e2620] hover:border-[#b08968] hover:bg-[#f5efe6]'
                      }`}
                    >
                      {slot} hs
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#e5dcd3] flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 text-xs font-medium text-[#63574e] hover:text-[#2e2620]"
            >
              Atrás
            </button>
            <button
              type="button"
              disabled={dayInfo.isSunday || !selectedSlot}
              onClick={() => setStep(3)}
              className="px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-white bg-[#b08968] hover:bg-[#7a5c42] disabled:opacity-45 disabled:cursor-not-allowed rounded-full shadow-sm transition-luxury flex items-center gap-1.5"
            >
              <span>Continuar con tus Datos</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PATIENT DETAILS & CONFIRMATION */}
      {step === 3 && (
        <form onSubmit={handleConfirmBooking} className="space-y-5">
          {/* Selected summary pill */}
          <div className="p-4 bg-[#f5efe6] rounded-2xl border border-[#e5dcd3] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-editorial text-lg font-semibold text-[#2e2620]">
                {selectedService.name}
              </p>
              <p className="text-[#63574e] tabular-nums">
                {selectedDate} · {selectedSlot} hs ({selectedService.duration} min)
              </p>
            </div>
            <div className="text-right">
              <span className="font-editorial text-xl font-semibold text-[#b08968] tabular-nums block">
                $ {selectedService.price.toLocaleString('es-UY')} UYU
              </span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-[11px] text-[#7a5c42] underline"
              >
                Cambiar fecha/hora
              </button>
            </div>
          </div>

          {/* Patient type selector if guest */}
          {!currentUser && !prefillClient && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#ede4d8] rounded-xl text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setPatientType('nuevo')}
                  className={`py-2 rounded-lg transition-luxury ${
                    patientType === 'nuevo' ? 'bg-[#faf7f2] text-[#2e2620] font-semibold shadow-sm' : 'text-[#63574e]'
                  }`}
                >
                  Primera Visita / Nuevo
                </button>
                <button
                  type="button"
                  onClick={() => setPatientType('frecuente')}
                  className={`py-2 rounded-lg transition-luxury ${
                    patientType === 'frecuente' ? 'bg-[#faf7f2] text-[#2e2620] font-semibold shadow-sm' : 'text-[#63574e]'
                  }`}
                >
                  Ya Soy Paciente
                </button>
              </div>

              {patientType === 'frecuente' && (
                <div className="p-3 bg-[#f5efe6] rounded-xl border border-[#e5dcd3] space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={searchPhone}
                      onChange={(e) => setSearchPhone(e.target.value)}
                      placeholder="Busca con tu teléfono (ej: 099 456 789)"
                      className="flex-1 px-3 py-2 text-xs bg-white border border-[#d9ccbe] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                    />
                    <button
                      type="button"
                      onClick={handleFrequentLookup}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-lg transition-luxury"
                    >
                      Buscar
                    </button>
                  </div>
                  {searchFeedback && (
                    <p className="text-[11px] text-[#7a5c42] font-medium">{searchFeedback}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Contact inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-[#63574e] mb-1">
                Nombre Completo *
              </label>
              <div className="relative">
                <UserIcon className="w-3.5 h-3.5 text-[#8a796b] absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej: Lucía Rodríguez"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#63574e] mb-1">
                Teléfono / WhatsApp *
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-[#8a796b] absolute left-3 top-3" />
                <input
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="Ej: 099 123 456"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-[#63574e] mb-1">
                Correo Electrónico {wantsAccount ? '*' : '(Opcional)'}
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#8a796b] absolute left-3 top-3" />
                <input
                  type="email"
                  required={wantsAccount}
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#63574e] mb-1">
                Notas o Molestias a Tratar
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej: Contractura cervical o preferencia de presión"
                className="w-full px-3 py-2.5 text-xs bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
              />
            </div>
          </div>

          {/* 1-Click Account Creation Option for New Patients */}
          {!currentUser && !prefillClient && (
            <div className="p-3.5 bg-[#f5efe6] rounded-2xl border border-[#e5dcd3] space-y-3">
              <label className="flex items-center gap-2.5 text-xs text-[#2e2620] cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={wantsAccount}
                  onChange={(e) => setWantsAccount(e.target.checked)}
                  className="rounded border-[#b08968] text-[#b08968] focus:ring-[#b08968]"
                />
                <span>Crear mi cuenta de paciente para consultar o cancelar mis turnos online</span>
              </label>

              {wantsAccount && (
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-[#8a796b] absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={accountPassword}
                    onChange={(e) => setAccountPassword(e.target.value)}
                    placeholder="Elige una contraseña (mínimo 4 caracteres)"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#d9ccbe] rounded-xl text-[#2e2620] focus:outline-none focus:ring-1 focus:ring-[#b08968]"
                  />
                </div>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-[#e5dcd3] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2 text-xs font-medium text-[#63574e] hover:text-[#2e2620]"
            >
              Atrás
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-3 text-xs font-semibold tracking-wider uppercase text-white bg-[#b08968] hover:bg-[#7a5c42] disabled:opacity-50 rounded-full shadow-md transition-luxury flex items-center gap-2"
            >
              <span>{submitting ? 'Guardando Reserva...' : 'Confirmar Turno'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* STEP SUCCESS */}
      {step === 'success' && createdReservation && (
        <div className="py-4 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#eaf0eb] border-2 border-[#8a9e8c] flex items-center justify-center text-[#8a9e8c] mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-1.5">
            <h4 className="font-editorial text-3xl text-[#2e2620] font-normal">
              ¡Tu turno está reservado!
            </h4>
            <p className="text-xs text-[#63574e] max-w-md mx-auto">
              Te esperamos en Ayre Bienestar (18 de Julio 1234, Paysandú). El horario ya quedó bloqueado para ti.
            </p>
          </div>

          <div className="max-w-md mx-auto p-5 bg-[#f5efe6] rounded-2xl border border-[#e5dcd3] text-left space-y-2.5 text-xs">
            <div className="flex justify-between pb-2 border-b border-[#e5dcd3]">
              <span className="text-[#63574e]">Tratamiento:</span>
              <span className="font-semibold text-[#2e2620]">{createdReservation.serviceName}</span>
            </div>
            <div className="flex justify-between pb-2 border-b border-[#e5dcd3]">
              <span className="text-[#63574e]">Fecha y Hora:</span>
              <span className="font-semibold text-[#2e2620] tabular-nums">
                {createdReservation.date} · {createdReservation.timeSlot} hs
              </span>
            </div>
            <div className="flex justify-between pb-2 border-b border-[#e5dcd3]">
              <span className="text-[#63574e]">Paciente:</span>
              <span className="font-medium text-[#2e2620]">{createdReservation.clientName}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#63574e]">Arancel en clínica:</span>
              <span className="font-editorial text-lg font-semibold text-[#b08968] tabular-nums">
                $ {createdReservation.servicePrice.toLocaleString('es-UY')} UYU
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={generateClientCalendarUrl(createdReservation)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#2e2620] bg-white hover:bg-[#f5efe6] border border-[#d9ccbe] rounded-full transition-luxury"
            >
              <CalendarIcon className="w-4 h-4 text-[#b08968]" />
              <span>Añadir a Google Calendar</span>
              <ExternalLink className="w-3 h-3 text-[#8a796b]" />
            </a>

            <a
              href={buildWhatsAppConfirmUrl(createdReservation)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#25D366] hover:bg-[#20ba59] rounded-full transition-luxury"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enviar por WhatsApp</span>
            </a>

            {onGoToPortal && (currentUser || wantsAccount) && (
              <button
                type="button"
                onClick={() => {
                  resetFlow();
                  onGoToPortal();
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#2e2620] hover:bg-[#44382f] rounded-full transition-luxury"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#c9a96e]" />
                <span>Ver Mi Portal</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                resetFlow();
                if (onClose) onClose();
              }}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#b08968] hover:bg-[#7a5c42] rounded-full transition-luxury"
            >
              Finalizar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
