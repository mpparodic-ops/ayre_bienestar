import { AppUser, PaymentRecord, Reservation, ReservationStatus } from '../types';

const STORAGE_KEYS = {
  SCRIPT_URL: 'ayre_apps_script_url',
  CURRENT_USER: 'ayre_v1_current_user',
  USERS: 'ayre_v1_users',
  RESERVATIONS: 'ayre_v1_reservations',
  PAYMENTS: 'ayre_v1_payments'
};

export const OWNER_ADMIN_EMAIL = 'mpparodic@gmail.com';
export const DEFAULT_ADMIN_PASS = 'ayre2026';

interface StoredUser extends AppUser {
  password?: string;
}

function getTodayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1); // Avoid Sunday
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function ensureLocalSeed() {
  if (typeof window === 'undefined') return;

  const existingUsers = localStorage.getItem(STORAGE_KEYS.USERS);
  if (!existingUsers) {
    const seedUsers: StoredUser[] = [
      {
        id: 'admin_owner',
        displayName: 'Directora Ayre Bienestar',
        phone: '+598 99 123 456',
        email: OWNER_ADMIN_EMAIL,
        password: DEFAULT_ADMIN_PASS,
        role: 'admin',
        notes: 'Cuenta administradora de la clínica',
        createdAt: new Date().toISOString()
      },
      {
        id: 'cli_demo_1',
        displayName: 'Valentina Silveira',
        phone: '099 456 789',
        email: 'valentina@ejemplo.uy',
        password: 'ayre1234',
        role: 'client',
        notes: 'Preferencia por maderoterapia corporal y aceites de lavanda.',
        createdAt: new Date().toISOString()
      },
      {
        id: 'cli_demo_2',
        displayName: 'Camila Pereira',
        phone: '098 321 654',
        email: 'camila@ejemplo.uy',
        password: 'ayre1234',
        role: 'client',
        notes: 'Contractura cervical recurrente. Enfoque en zona escapular.',
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(seedUsers));
  }

  const existingRes = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
  if (!existingRes) {
    const today = getTodayISO(0);
    const tomorrow = getTodayISO(1);
    const seedRes: Reservation[] = [
      {
        id: 'res_seed_1',
        clientId: 'cli_demo_1',
        clientName: 'Valentina Silveira',
        clientPhone: '099 456 789',
        clientEmail: 'valentina@ejemplo.uy',
        serviceId: 'maderoterapia-corporal',
        serviceName: 'Maderoterapia Corporal',
        serviceDuration: 60,
        servicePrice: 1800,
        date: today,
        timeSlot: '10:00',
        status: 'confirmado',
        notes: 'Sesión 2 del plan remodelador',
        isFollowUp: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'res_seed_2',
        clientId: 'cli_demo_2',
        clientName: 'Camila Pereira',
        clientPhone: '098 321 654',
        clientEmail: 'camila@ejemplo.uy',
        serviceId: 'masaje-descontracturante',
        serviceName: 'Masaje Terapéutico / Descontracturante',
        serviceDuration: 60,
        servicePrice: 1700,
        date: tomorrow,
        timeSlot: '15:00',
        status: 'pendiente',
        notes: 'Molestia en cuello y hombros',
        isFollowUp: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(seedRes));
  }

  const existingPays = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
  if (!existingPays) {
    const today = getTodayISO(0);
    const seedPays: PaymentRecord[] = [
      {
        id: 'pay_seed_1',
        reservationId: 'res_prev_1',
        clientId: 'cli_demo_1',
        clientName: 'Valentina Silveira',
        serviceName: 'Maderoterapia Corporal',
        amount: 1800,
        paymentMethod: 'transferencia',
        status: 'completado',
        date: today,
        notes: 'Sesión 1 abonada en clínica',
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(seedPays));
  }
}

export function getAppsScriptUrl(): string {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEYS.SCRIPT_URL);
    if (saved && saved.trim()) return saved.trim();
  }
  const envUrl = import.meta.env.VITE_APPS_SCRIPT_URL;
  return typeof envUrl === 'string' ? envUrl.trim() : '';
}

export function setAppsScriptUrl(url: string): void {
  if (typeof window === 'undefined') return;
  if (!url.trim()) {
    localStorage.removeItem(STORAGE_KEYS.SCRIPT_URL);
  } else {
    localStorage.setItem(STORAGE_KEYS.SCRIPT_URL, url.trim());
  }
}

export function isGoogleSheetsConnected(): boolean {
  return Boolean(getAppsScriptUrl());
}

async function callAppsScriptGet(params: Record<string, string>) {
  const baseUrl = getAppsScriptUrl();
  if (!baseUrl) return null;
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${baseUrl}?${query}`, { method: 'GET' });
  if (!res.ok) throw new Error('Error de comunicación con Google Sheets');
  return res.json();
}

async function callAppsScriptPost(payload: Record<string, unknown>) {
  const baseUrl = getAppsScriptUrl();
  if (!baseUrl) return null;
  // text/plain avoids CORS preflight issues on Google Apps Script Web Apps
  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Error de comunicación con Google Sheets');
  return res.json();
}

export async function testAppsScriptConnection(url: string): Promise<{ ok: boolean; message: string }> {
  try {
    const clean = url.trim();
    if (!clean.startsWith('https://script.google.com/')) {
      return { ok: false, message: 'La URL debe comenzar con https://script.google.com/' };
    }
    const res = await fetch(`${clean}?action=ping`, { method: 'GET' });
    const data = await res.json();
    if (data && data.ok) {
      return { ok: true, message: 'Conexión exitosa con Google Sheets y Apps Script.' };
    }
    return { ok: false, message: data?.error || 'El script respondió con error.' };
  } catch (err: any) {
    return { ok: false, message: 'No se pudo conectar. Verifica que la implementación sea "Cualquier usuario".' };
  }
}

// ---------------- SESSION MANAGEMENT ----------------

export function getStoredSessionUser(): AppUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return raw ? (JSON.parse(raw) as AppUser) : null;
  } catch {
    return null;
  }
}

export function setStoredSessionUser(user: AppUser | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

export async function registerUser(input: {
  displayName: string;
  phone: string;
  email: string;
  password: string;
}): Promise<AppUser> {
  const emailLower = input.email.trim().toLowerCase();

  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptPost({
      action: 'register',
      displayName: input.displayName.trim(),
      phone: input.phone.trim(),
      email: emailLower,
      password: input.password
    });
    if (!data?.ok) throw new Error(data?.error || 'Error al registrar usuario');
    setStoredSessionUser(data.user);
    return data.user;
  }

  ensureLocalSeed();
  const users: StoredUser[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  if (users.some(u => u.email.toLowerCase() === emailLower)) {
    throw new Error('Ya existe una cuenta registrada con este correo.');
  }

  const newUser: StoredUser = {
    id: `cli_${Date.now()}`,
    displayName: input.displayName.trim(),
    phone: input.phone.trim(),
    email: emailLower,
    password: input.password,
    role: emailLower === OWNER_ADMIN_EMAIL.toLowerCase() ? 'admin' : 'client',
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

  const { password: _, ...safeUser } = newUser;
  setStoredSessionUser(safeUser);
  return safeUser;
}

export async function loginUser(email: string, password: string): Promise<AppUser> {
  const emailLower = email.trim().toLowerCase();

  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptPost({
      action: 'login',
      email: emailLower,
      password
    });
    if (!data?.ok) throw new Error(data?.error || 'Correo o contraseña incorrectos.');
    setStoredSessionUser(data.user);
    return data.user;
  }

  ensureLocalSeed();
  const users: StoredUser[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  const match = users.find(
    u => u.email.toLowerCase() === emailLower && (u.password || '') === password
  );

  if (!match) {
    throw new Error('Correo o contraseña incorrectos.');
  }

  const { password: _, ...safeUser } = match;
  setStoredSessionUser(safeUser);
  return safeUser;
}

export function logoutUser(): void {
  setStoredSessionUser(null);
}

// ---------------- AVAILABILITY & BOOKINGS ----------------

export async function getAvailabilitySlots(date: string): Promise<Record<string, boolean>> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptGet({ action: 'availability', date });
    if (data?.ok) return data.occupied || {};
  }

  ensureLocalSeed();
  const all: Reservation[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVATIONS) || '[]');
  const map: Record<string, boolean> = {};
  all.forEach(r => {
    if (r.date === date && r.status !== 'cancelado') {
      map[r.timeSlot] = true;
    }
  });
  return map;
}

export async function createReservation(reservation: Omit<Reservation, 'id'>): Promise<{
  id: string;
  googleCalendarEventId?: string;
}> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptPost({
      action: 'createReservation',
      reservation
    });
    if (!data?.ok) throw new Error(data?.error || 'No se pudo confirmar la reserva.');
    return {
      id: data.id,
      googleCalendarEventId: data.googleCalendarEventId
    };
  }

  ensureLocalSeed();
  const all: Reservation[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVATIONS) || '[]');

  // Check atomic conflict
  const conflict = all.find(
    r => r.date === reservation.date && r.timeSlot === reservation.timeSlot && r.status !== 'cancelado'
  );
  if (conflict) {
    throw new Error('Ese horario acaba de ser ocupado. Por favor elige otro.');
  }

  const newId = `res_${Date.now()}`;
  const created: Reservation = {
    ...reservation,
    id: newId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  all.push(created);
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(all));

  // Ensure guest/client also appears in CRM list if new phone
  if (reservation.clientName && reservation.clientPhone) {
    const users: StoredUser[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const exists = users.some(
      u => u.id === reservation.clientId || u.phone.replace(/\D/g, '') === reservation.clientPhone.replace(/\D/g, '')
    );
    if (!exists) {
      users.push({
        id: reservation.clientId || `cli_${Date.now()}`,
        displayName: reservation.clientName,
        phone: reservation.clientPhone,
        email: reservation.clientEmail || '',
        password: 'ayre1234',
        role: 'client',
        notes: reservation.notes || '',
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }
  }

  return { id: newId };
}

export async function updateReservationStatus(
  reservationId: string,
  newStatus: ReservationStatus
): Promise<void> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptPost({
      action: 'updateReservationStatus',
      id: reservationId,
      status: newStatus
    });
    if (!data?.ok) throw new Error(data?.error || 'Error al actualizar estado.');
    return;
  }

  ensureLocalSeed();
  const all: Reservation[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVATIONS) || '[]');
  const idx = all.findIndex(r => r.id === reservationId);
  if (idx === -1) return;

  all[idx].status = newStatus;
  all[idx].updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(all));

  // Auto-generate payment if marked as paid
  if (newStatus === 'pagado') {
    const pays: PaymentRecord[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
    if (!pays.some(p => p.reservationId === reservationId)) {
      const target = all[idx];
      pays.push({
        id: `pay_${Date.now()}`,
        reservationId,
        clientId: target.clientId,
        clientName: target.clientName,
        serviceName: target.serviceName,
        amount: target.servicePrice,
        paymentMethod: 'efectivo',
        status: 'completado',
        date: target.date,
        notes: `Cobro automático por ${target.serviceName}`,
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(pays));
    }
  }
}

export async function deleteReservation(reservationId: string): Promise<void> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptPost({
      action: 'deleteReservation',
      id: reservationId
    });
    if (!data?.ok) throw new Error(data?.error || 'Error al eliminar reserva.');
    return;
  }

  ensureLocalSeed();
  const all: Reservation[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVATIONS) || '[]');
  const filtered = all.filter(r => r.id !== reservationId);
  localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(filtered));
}

export async function findClientByPhone(phone: string): Promise<{ name: string; phone: string; email?: string } | null> {
  const clean = phone.replace(/\D/g, '');
  if (clean.length < 6) return null;

  if (isGoogleSheetsConnected()) {
    // Only lookup if admin or fetch from adminData if configured; otherwise safe skip
    return null;
  }

  ensureLocalSeed();
  const users: StoredUser[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  const uMatch = users.find(u => u.phone.replace(/\D/g, '').includes(clean));
  if (uMatch) {
    return { name: uMatch.displayName, phone: uMatch.phone, email: uMatch.email };
  }
  const res: Reservation[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVATIONS) || '[]');
  const rMatch = res.find(r => r.clientPhone.replace(/\D/g, '').includes(clean));
  if (rMatch) {
    return { name: rMatch.clientName, phone: rMatch.clientPhone, email: rMatch.clientEmail };
  }
  return null;
}

// ---------------- CLIENT PORTAL DATA ----------------

export async function getClientPortalData(user: AppUser): Promise<{
  reservations: Reservation[];
  payments: PaymentRecord[];
}> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptGet({
      action: 'clientData',
      clientId: user.id,
      email: user.email
    });
    if (data?.ok) {
      return {
        reservations: (data.reservations || []).sort((a: Reservation, b: Reservation) =>
          `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`)
        ),
        payments: (data.payments || []).sort((a: PaymentRecord, b: PaymentRecord) =>
          (b.createdAt || '').localeCompare(a.createdAt || '')
        )
      };
    }
  }

  ensureLocalSeed();
  const allRes: Reservation[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVATIONS) || '[]');
  const myRes = allRes
    .filter(
      r =>
        r.clientId === user.id ||
        (user.email && r.clientEmail?.toLowerCase() === user.email.toLowerCase()) ||
        (user.phone && r.clientPhone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''))
    )
    .sort((a, b) => `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`));

  const allPays: PaymentRecord[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
  const myPays = allPays
    .filter(p => p.clientId === user.id || myRes.some(r => r.id === p.reservationId))
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return { reservations: myRes, payments: myPays };
}

// ---------------- ADMIN DASHBOARD DATA ----------------

export async function getAdminDashboardData(adminEmail: string): Promise<{
  reservations: Reservation[];
  payments: PaymentRecord[];
  clients: AppUser[];
}> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptGet({
      action: 'adminData',
      adminEmail
    });
    if (data?.ok) {
      return {
        reservations: (data.reservations || []).sort((a: Reservation, b: Reservation) =>
          `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`)
        ),
        payments: (data.payments || []).sort((a: PaymentRecord, b: PaymentRecord) =>
          (b.createdAt || '').localeCompare(a.createdAt || '')
        ),
        clients: (data.clients || []).filter((c: AppUser) => c.role !== 'admin')
      };
    }
  }

  ensureLocalSeed();
  const reservations: Reservation[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVATIONS) || '[]');
  const payments: PaymentRecord[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
  const users: StoredUser[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');

  return {
    reservations: reservations.sort((a, b) => `${b.date} ${b.timeSlot}`.localeCompare(`${a.date} ${a.timeSlot}`)),
    payments: payments.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
    clients: users.filter(u => u.role !== 'admin').map(({ password: _, ...u }) => u)
  };
}

export async function upsertClientProfile(client: Partial<AppUser> & { displayName: string; phone: string }): Promise<void> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptPost({
      action: 'upsertClient',
      client
    });
    if (!data?.ok) throw new Error(data?.error || 'Error al guardar cliente');
    return;
  }

  ensureLocalSeed();
  const users: StoredUser[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  const idx = users.findIndex(
    u => (client.id && u.id === client.id) || u.phone.replace(/\D/g, '') === client.phone.replace(/\D/g, '')
  );

  if (idx >= 0) {
    users[idx] = {
      ...users[idx],
      displayName: client.displayName,
      phone: client.phone,
      email: client.email || users[idx].email,
      notes: client.notes ?? users[idx].notes,
      updatedAt: new Date().toISOString()
    };
  } else {
    users.push({
      id: client.id || `cli_${Date.now()}`,
      displayName: client.displayName,
      phone: client.phone,
      email: client.email || '',
      password: 'ayre1234',
      role: 'client',
      notes: client.notes || '',
      createdAt: new Date().toISOString()
    });
  }
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export async function createManualPayment(payment: Omit<PaymentRecord, 'id' | 'createdAt'>): Promise<void> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptPost({
      action: 'createPayment',
      payment
    });
    if (!data?.ok) throw new Error(data?.error || 'Error al registrar cobro');
    return;
  }

  ensureLocalSeed();
  const pays: PaymentRecord[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
  pays.push({
    ...payment,
    id: `pay_${Date.now()}`,
    createdAt: new Date().toISOString()
  });
  localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(pays));
}

export async function deletePaymentRecord(paymentId: string): Promise<void> {
  if (isGoogleSheetsConnected()) {
    const data = await callAppsScriptPost({
      action: 'deletePayment',
      id: paymentId
    });
    if (!data?.ok) throw new Error(data?.error || 'Error al eliminar cobro');
    return;
  }

  ensureLocalSeed();
  const pays: PaymentRecord[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]');
  localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(pays.filter(p => p.id !== paymentId)));
}
