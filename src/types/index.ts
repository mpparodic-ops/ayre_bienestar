export type ReservationStatus = 'pendiente' | 'confirmado' | 'cancelado' | 'pagado';

export interface ServiceItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  duration: number; // minutes
  price: number; // UYU
  benefits: string[];
  imageUrl: string;
  recommendedFor: string;
}

export interface AppUser {
  id: string;
  displayName: string;
  phone: string;
  email: string;
  role: 'client' | 'admin';
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Reservation {
  id?: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  serviceId: string;
  serviceName: string;
  serviceDuration: number;
  servicePrice: number;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  status: ReservationStatus;
  notes?: string;
  isFollowUp?: boolean;
  previousReservationId?: string;
  googleCalendarEventId?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMethod = 'efectivo' | 'transferencia' | 'mercadopago' | 'tarjeta';
export type PaymentStatus = 'completado' | 'reembolsado';

export interface PaymentRecord {
  id?: string;
  reservationId: string;
  clientId?: string;
  clientName: string;
  serviceName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  date: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export type ClientProfile = AppUser;
