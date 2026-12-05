import { Reservation } from '../types';

export function formatCalendarDateTime(dateStr: string, timeSlotStr: string, durationMinutes = 60) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeSlotStr.split(':').map(Number);
  const start = new Date(year, month - 1, day, hours, minutes, 0);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  return {
    startISO: start.toISOString(),
    endISO: end.toISOString()
  };
}

/**
 * Generates an instant Google Calendar web link for clients
 */
export function generateClientCalendarUrl(reservation: Reservation): string {
  const { startISO, endISO } = formatCalendarDateTime(
    reservation.date,
    reservation.timeSlot,
    reservation.serviceDuration || 60
  );

  const cleanStart = startISO.replace(/-|:|\.\d\d\d/g, '');
  const cleanEnd = endISO.replace(/-|:|\.\d\d\d/g, '');

  const title = encodeURIComponent(`Ayre Bienestar: ${reservation.serviceName}`);
  const details = encodeURIComponent(
    `Tu cita de bienestar en Ayre Bienestar.\nServicio: ${reservation.serviceName}\nDuración: ${reservation.serviceDuration} min\nUbicación: 18 de Julio 1234, Paysandú, Uruguay\nTel: +598 99 123 456`
  );
  const location = encodeURIComponent('18 de Julio 1234, Paysandú, Uruguay');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${cleanStart}/${cleanEnd}&details=${details}&location=${location}`;
}
