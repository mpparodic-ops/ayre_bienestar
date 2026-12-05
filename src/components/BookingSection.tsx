import React from 'react';
import { AppUser, Reservation, ServiceItem } from '../types';
import { BookingFlow } from './BookingFlow';
import { Clock, MapPin, Phone, Sparkles } from 'lucide-react';

interface BookingSectionProps {
  currentUser: AppUser | null;
  selectedServiceInitial?: ServiceItem | null;
  onUserRegistered?: (user: AppUser) => void;
  onBookingComplete?: (reservation: Reservation) => void;
  onGoToPortal?: () => void;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  currentUser,
  selectedServiceInitial,
  onUserRegistered,
  onBookingComplete,
  onGoToPortal
}) => {
  return (
    <section className="py-12 lg:py-20 bg-[#faf7f2]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#b08968]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Agenda en Tiempo Real</span>
          </div>
          <h2 className="font-editorial text-3xl sm:text-5xl text-[#2e2620] font-normal tracking-tight">
            Reserva tu <span className="italic text-[#b08968]">momento</span> de calma
          </h2>
          <p className="text-xs sm:text-sm text-[#63574e] font-light">
            Elige tu tratamiento, selecciona el día y horario disponible y confirma tu turno en segundos.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Booking Wizard Card */}
          <div className="lg:col-span-8 bg-white/80 backdrop-blur-sm p-6 sm:p-8 rounded-3xl border border-[#e5dcd3] shadow-sm">
            <BookingFlow
              selectedServiceInitial={selectedServiceInitial}
              currentUser={currentUser}
              onUserRegistered={onUserRegistered}
              onBookingComplete={onBookingComplete}
              onGoToPortal={onGoToPortal}
            />
          </div>

          {/* Clinic Info Sidebar */}
          <aside className="lg:col-span-4 bg-[#f5efe6] p-6 sm:p-7 rounded-3xl border border-[#e5dcd3] space-y-6">
            <div>
              <h3 className="font-editorial text-2xl text-[#2e2620] font-semibold">
                Información de Tu Visita
              </h3>
              <p className="text-xs text-[#63574e] mt-1 font-light leading-relaxed">
                Cada turno incluye tiempo de preparación en cabina climatizada con aromaterapia orgánica.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-[#e5dcd3] text-xs text-[#63574e]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#b08968] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#2e2620]">Dirección</p>
                  <p>18 de Julio 1234, Paysandú</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#8a9e8c] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#2e2620]">Horarios</p>
                  <p>Lun a Vie: 09:00 a 20:00 hs</p>
                  <p>Sábados: 09:00 a 14:00 hs</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#b08968] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#2e2620]">Consultas Directas</p>
                  <p>WhatsApp: +598 99 123 456</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#faf7f2] rounded-2xl border border-[#e5dcd3] text-[11px] text-[#63574e] leading-relaxed">
              <strong className="text-[#2e2620] block mb-1">Política de Cancelación</strong>
              Si necesitas reprogramar tu turno, puedes hacerlo desde tu Portal de Pacientes o avisarnos con al menos 4 horas de anticipación.
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};
