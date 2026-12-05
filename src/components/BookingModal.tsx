import React from 'react';
import { AppUser, Reservation, ServiceItem } from '../types';
import { BookingFlow } from './BookingFlow';
import { Sparkles, X } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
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
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  selectedServiceInitial,
  currentUser,
  prefillClient,
  isFollowUp = false,
  previousReservationId,
  initialDate,
  initialTimeSlot,
  onUserRegistered,
  onBookingComplete,
  onGoToPortal
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-[#faf7f2] rounded-3xl max-w-2xl w-full border border-[#e5dcd3] shadow-2xl overflow-hidden my-8">
        <div className="bg-[#f5efe6] px-6 py-4 border-b border-[#e5dcd3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#faf7f2] flex items-center justify-center text-[#b08968] border border-[#d6c4b2]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-editorial text-xl font-semibold text-[#2e2620]">
                {isFollowUp ? 'Agendar Sesión de Seguimiento' : 'Reserva de Turno Online'}
              </h3>
              <p className="text-xs text-[#8a796b]">
                Ayre Bienestar · 18 de Julio 1234, Paysandú
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#8a796b] hover:text-[#2e2620] hover:bg-[#ede4d8] transition-luxury"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          <BookingFlow
            selectedServiceInitial={selectedServiceInitial}
            currentUser={currentUser}
            prefillClient={prefillClient}
            isFollowUp={isFollowUp}
            previousReservationId={previousReservationId}
            initialDate={initialDate}
            initialTimeSlot={initialTimeSlot}
            onUserRegistered={onUserRegistered}
            onBookingComplete={onBookingComplete}
            onGoToPortal={() => {
              onClose();
              if (onGoToPortal) onGoToPortal();
            }}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
};
