/**
 * AYRE BIENESTAR - Backend Serverless en Google Apps Script (code.gs)
 * Base de datos en Google Sheets + Sincronización automática con Google Calendar
 * 
 * INSTRUC  IONES DE INSTALACIÓN:
 * 1. Crea una nueva Hoja de Cálculo en Google Sheets (ej: "Ayre Bienestar DB").
 * 2. Ve al menú: Extensiones > Apps Script.
 * 3. Borra el código actual y pega todo este archivo (code.gs). Guarda (Ctrl+S).
 * 4. Ejecuta la función "inicializarBaseDeDatos" una vez desde el editor para crear las pestañas y autorizar permisos.
 * 5. Haz clic en "Implementar" > "Nueva implementación".
 *    - Tipo: "Aplicación web"
 *    - Ejecutar como: "Yo" (tu cuenta de Google, ej: mpparodic@gmail.com)
 *    - Quién tiene acceso: "Cualquier usuario"
 * 6. Copia la URL de la Aplicación Web generada y pégala en el Panel Admin de Ayre Bienestar.
 */

const ADMIN_EMAIL = 'mpparodic@gmail.com';
const DEFAULT_ADMIN_PASS = 'ayre2026'; // Puedes cambiar esta clave en la hoja "Clientes"
const CLINIC_ADDRESS = '18 de Julio 1234, Paysandú, Uruguay';

/**
 * Ejecuta esta función manualmente una vez para crear las hojas iniciales
 */
function inicializarBaseDeDatos() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Hoja Clientes / Usuarios
  let sheetClientes = ss.getSheetByName('Clientes');
  if (!sheetClientes) {
    sheetClientes = ss.insertSheet('Clientes');
    sheetClientes.appendRow(['id', 'nombre', 'telefono', 'email', 'password', 'rol', 'notas', 'creadoEn']);
    sheetClientes.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#f5efe6');
    // Crear usuario administradora por defecto
    sheetClientes.appendRow([
      'admin_owner',
      'Directora Ayre Bienestar',
      '+598 99 123 456',
      ADMIN_EMAIL,
      DEFAULT_ADMIN_PASS,
      'admin',
      'Cuenta propietaria de la clínica',
      new Date().toISOString()
    ]);
  }

  // 2. Hoja Reservas
  let sheetReservas = ss.getSheetByName('Reservas');
  if (!sheetReservas) {
    sheetReservas = ss.insertSheet('Reservas');
    sheetReservas.appendRow([
      'id', 'clienteId', 'clienteNombre', 'clienteTelefono', 'clienteEmail',
      'servicioId', 'servicioNombre', 'duracion', 'precio', 'fecha', 'hora',
      'estado', 'notas', 'esSeguimiento', 'calendarEventId', 'creadoEn', 'actualizadoEn'
    ]);
    sheetReservas.getRange(1, 1, 1, 17).setFontWeight('bold').setBackground('#f5efe6');
  }

  // 3. Hoja Cobros
  let sheetCobros = ss.getSheetByName('Cobros');
  if (!sheetCobros) {
    sheetCobros = ss.insertSheet('Cobros');
    sheetCobros.appendRow([
      'id', 'reservaId', 'clienteId', 'clienteNombre', 'servicioNombre',
      'monto', 'metodoPago', 'estado', 'fecha', 'notas', 'creadoEn'
    ]);
    sheetCobros.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#f5efe6');
  }

  // Eliminar "Hoja 1" vacía si existe
  const hoja1 = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (hoja1 && ss.getSheets().length > 1) {
    ss.deleteSheet(hoja1);
  }
}

function getOrInitSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    inicializarBaseDeDatos();
    sheet = ss.getSheetByName(name);
  }
  return sheet;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function sheetToObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  const rows = [];
  for (let i = 1; i < data.length; i++) {
    const rowObj = {};
    for (let j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = data[i][j];
    }
    rowObj._rowIndex = i + 1;
    rows.push(rowObj);
  }
  return rows;
}

/**
 * Maneja peticiones GET (Disponibilidad pública, ping, lectura)
 */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'ping';

    if (action === 'ping') {
      return jsonResponse({ ok: true, service: 'Ayre Bienestar API (Google Sheets)', timestamp: new Date().toISOString() });
    }

    if (action === 'availability') {
      const date = e.parameter.date;
      const sheet = getOrInitSheet('Reservas');
      const rows = sheetToObjects(sheet);
      const occupied = {};
      rows.forEach(r => {
        const rDate = formatCellDate(r.fecha);
        if (rDate === date && r.estado !== 'cancelado') {
          occupied[String(r.hora)] = true;
        }
      });
      return jsonResponse({ ok: true, date: date, occupied: occupied });
    }

    if (action === 'clientData') {
      const clientId = e.parameter.clientId || '';
      const email = (e.parameter.email || '').toLowerCase();
      const resRows = sheetToObjects(getOrInitSheet('Reservas')).filter(r =>
        (clientId && r.clienteId === clientId) || (email && String(r.clienteEmail).toLowerCase() === email)
      ).map(normalizeReservationRow);

      const payRows = sheetToObjects(getOrInitSheet('Cobros')).filter(p =>
        (clientId && p.clienteId === clientId) || resRows.some(r => r.id === p.reservaId)
      ).map(normalizePaymentRow);

      return jsonResponse({ ok: true, reservations: resRows, payments: payRows });
    }

    if (action === 'adminData') {
      const adminEmail = (e.parameter.adminEmail || '').toLowerCase();
      if (adminEmail !== ADMIN_EMAIL.toLowerCase()) {
        return jsonResponse({ ok: false, error: 'No autorizado' });
      }
      const reservations = sheetToObjects(getOrInitSheet('Reservas')).map(normalizeReservationRow);
      const payments = sheetToObjects(getOrInitSheet('Cobros')).map(normalizePaymentRow);
      const clients = sheetToObjects(getOrInitSheet('Clientes')).map(c => ({
        id: String(c.id),
        displayName: String(c.nombre),
        phone: String(c.telefono),
        email: String(c.email),
        role: String(c.rol || 'client'),
        notes: String(c.notas || ''),
        createdAt: String(c.creadoEn || '')
      }));
      return jsonResponse({ ok: true, reservations, payments, clients });
    }

    return jsonResponse({ ok: false, error: 'Acción GET no reconocida' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * Maneja peticiones POST (Crear usuarios, login, reservas, cobros, cambios de estado)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;

    // --- AUTENTICACIÓN: REGISTRO DE CLIENTE ---
    if (action === 'register') {
      const sheet = getOrInitSheet('Clientes');
      const users = sheetToObjects(sheet);
      const emailLower = String(body.email || '').trim().toLowerCase();

      const existing = users.find(u => String(u.email).toLowerCase() === emailLower);
      if (existing) {
        return jsonResponse({ ok: false, error: 'Ya existe una cuenta registrada con ese correo.' });
      }

      const newId = 'cli_' + new Date().getTime();
      const now = new Date().toISOString();
      sheet.appendRow([
        newId,
        body.displayName || '',
        body.phone || '',
        emailLower,
        body.password || '',
        'client',
        body.notes || '',
        now
      ]);

      return jsonResponse({
        ok: true,
        user: {
          id: newId,
          displayName: body.displayName,
          phone: body.phone,
          email: emailLower,
          role: 'client',
          createdAt: now
        }
      });
    }

    // --- AUTENTICACIÓN: INICIO DE SESIÓN ---
    if (action === 'login') {
      const sheet = getOrInitSheet('Clientes');
      const users = sheetToObjects(sheet);
      const emailLower = String(body.email || '').trim().toLowerCase();
      const pass = String(body.password || '');

      const match = users.find(u =>
        String(u.email).toLowerCase() === emailLower && String(u.password) === pass
      );

      if (!match) {
        return jsonResponse({ ok: false, error: 'Correo o contraseña incorrectos.' });
      }

      return jsonResponse({
        ok: true,
        user: {
          id: String(match.id),
          displayName: String(match.nombre),
          phone: String(match.telefono),
          email: String(match.email),
          role: String(match.rol || 'client'),
          notes: String(match.notas || ''),
          createdAt: String(match.creadoEn || '')
        }
      });
    }

    // --- RESERVAS: CREAR NUEVA CITA + GOOGLE CALENDAR ---
    if (action === 'createReservation') {
      const sheet = getOrInitSheet('Reservas');
      const rows = sheetToObjects(sheet);
      const r = body.reservation;

      // Verificar disponibilidad atómica
      const conflict = rows.find(row =>
        formatCellDate(row.fecha) === r.date &&
        String(row.hora) === r.timeSlot &&
        row.estado !== 'cancelado'
      );

      if (conflict) {
        return jsonResponse({ ok: false, error: 'Ese horario acaba de ser reservado. Por favor elige otro.' });
      }

      const resId = 'res_' + new Date().getTime();
      const now = new Date().toISOString();
      let calendarEventId = '';

      // Crear evento automático en el Google Calendar de la dueña
      try {
        const startParts = r.date.split('-').map(Number);
        const timeParts = r.timeSlot.split(':').map(Number);
        const startDate = new Date(startParts[0], startParts[1] - 1, startParts[2], timeParts[0], timeParts[1], 0);
        const endDate = new Date(startDate.getTime() + (Number(r.serviceDuration) || 60) * 60000);

        const title = '🌿 Ayre Bienestar: ' + r.serviceName + ' - ' + r.clientName;
        const description =
          'Paciente: ' + r.clientName + '\n' +
          'Teléfono: ' + r.clientPhone + '\n' +
          'Tratamiento: ' + r.serviceName + ' (' + r.serviceDuration + ' min)\n' +
          'Arancel: $ ' + r.servicePrice + ' UYU\n' +
          'Observaciones: ' + (r.notes || 'Ninguna');

        const event = CalendarApp.getDefaultCalendar().createEvent(title, startDate, endDate, {
          location: CLINIC_ADDRESS,
          description: description
        });
        calendarEventId = event.getId();
      } catch (calErr) {
        // Si no se otorgaron permisos de calendario aún, la reserva igual se guarda en Sheets
        calendarEventId = '';
      }

      sheet.appendRow([
        resId,
        r.clientId || '',
        r.clientName,
        r.clientPhone,
        r.clientEmail || '',
        r.serviceId,
        r.serviceName,
        r.serviceDuration || 60,
        r.servicePrice || 0,
        r.date,
        r.timeSlot,
        r.status || 'pendiente',
        r.notes || '',
        r.isFollowUp ? 'SI' : 'NO',
        calendarEventId,
        now,
        now
      ]);

      return jsonResponse({
        ok: true,
        id: resId,
        googleCalendarEventId: calendarEventId
      });
    }

    // --- RESERVAS: ACTUALIZAR ESTADO ---
    if (action === 'updateReservationStatus') {
      const sheet = getOrInitSheet('Reservas');
      const rows = sheetToObjects(sheet);
      const target = rows.find(row => String(row.id) === String(body.id));
      if (!target) return jsonResponse({ ok: false, error: 'Reserva no encontrada' });

      const newStatus = body.status;
      sheet.getRange(target._rowIndex, 12).setValue(newStatus);
      sheet.getRange(target._rowIndex, 17).setValue(new Date().toISOString());

      // Si se cancela, eliminar evento de Google Calendar
      if (newStatus === 'cancelado' && target.calendarEventId) {
        try {
          const ev = CalendarApp.getEventById(String(target.calendarEventId));
          if (ev) ev.deleteEvent();
        } catch (e) {}
      }

      // Si se marca pagado, generar registro automático en Cobros
      if (newStatus === 'pagado') {
        const paySheet = getOrInitSheet('Cobros');
        const payRows = sheetToObjects(paySheet);
        const alreadyPaid = payRows.some(p => String(p.reservaId) === String(body.id));
        if (!alreadyPaid) {
          paySheet.appendRow([
            'pay_' + new Date().getTime(),
            target.id,
            target.clienteId || '',
            target.clienteNombre,
            target.servicioNombre,
            target.precio,
            'efectivo',
            'completado',
            formatCellDate(target.fecha),
            'Cobro automático al marcar sesión pagada',
            new Date().toISOString()
          ]);
        }
      }

      return jsonResponse({ ok: true });
    }

    // --- RESERVAS: ELIMINAR ---
    if (action === 'deleteReservation') {
      const sheet = getOrInitSheet('Reservas');
      const rows = sheetToObjects(sheet);
      const target = rows.find(row => String(row.id) === String(body.id));
      if (target) {
        if (target.calendarEventId) {
          try {
            const ev = CalendarApp.getEventById(String(target.calendarEventId));
            if (ev) ev.deleteEvent();
          } catch (e) {}
        }
        sheet.deleteRow(target._rowIndex);
      }
      return jsonResponse({ ok: true });
    }

    // --- CRM: CREAR / ACTUALIZAR CLIENTE ---
    if (action === 'upsertClient') {
      const sheet = getOrInitSheet('Clientes');
      const rows = sheetToObjects(sheet);
      const c = body.client;
      const existing = rows.find(u => String(u.id) === String(c.id) || (c.phone && String(u.telefono) === String(c.phone)));

      if (existing) {
        sheet.getRange(existing._rowIndex, 2).setValue(c.displayName);
        sheet.getRange(existing._rowIndex, 3).setValue(c.phone);
        sheet.getRange(existing._rowIndex, 4).setValue(c.email || existing.email);
        sheet.getRange(existing._rowIndex, 7).setValue(c.notes || '');
        return jsonResponse({ ok: true, id: String(existing.id) });
      } else {
        const newId = c.id || ('cli_' + new Date().getTime());
        sheet.appendRow([
          newId,
          c.displayName,
          c.phone,
          c.email || '',
          c.password || 'ayre1234',
          'client',
          c.notes || '',
          new Date().toISOString()
        ]);
        return jsonResponse({ ok: true, id: newId });
      }
    }

    // --- COBROS: REGISTRAR / ELIMINAR ---
    if (action === 'createPayment') {
      const sheet = getOrInitSheet('Cobros');
      const p = body.payment;
      const newId = 'pay_' + new Date().getTime();
      sheet.appendRow([
        newId,
        p.reservationId || 'manual',
        p.clientId || '',
        p.clientName,
        p.serviceName,
        p.amount,
        p.paymentMethod,
        p.status || 'completado',
        p.date,
        p.notes || '',
        new Date().toISOString()
      ]);
      return jsonResponse({ ok: true, id: newId });
    }

    if (action === 'deletePayment') {
      const sheet = getOrInitSheet('Cobros');
      const rows = sheetToObjects(sheet);
      const target = rows.find(row => String(row.id) === String(body.id));
      if (target) sheet.deleteRow(target._rowIndex);
      return jsonResponse({ ok: true });
    }

    return jsonResponse({ ok: false, error: 'Acción POST no reconocida' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function formatCellDate(val) {
  if (val instanceof Date) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const d = String(val.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }
  return String(val || '').slice(0, 10);
}

function normalizeReservationRow(r) {
  return {
    id: String(r.id),
    clientId: String(r.clienteId || ''),
    clientName: String(r.clienteNombre || ''),
    clientPhone: String(r.clienteTelefono || ''),
    clientEmail: String(r.clienteEmail || ''),
    serviceId: String(r.servicioId || ''),
    serviceName: String(r.servicioNombre || ''),
    serviceDuration: Number(r.duracion) || 60,
    servicePrice: Number(r.precio) || 0,
    date: formatCellDate(r.fecha),
    timeSlot: String(r.hora || ''),
    status: String(r.estado || 'pendiente'),
    notes: String(r.notas || ''),
    isFollowUp: r.esSeguimiento === 'SI' || r.esSeguimiento === true,
    googleCalendarEventId: String(r.calendarEventId || ''),
    createdAt: String(r.creadoEn || ''),
    updatedAt: String(r.actualizadoEn || '')
  };
}

function normalizePaymentRow(p) {
  return {
    id: String(p.id),
    reservationId: String(p.reservaId || ''),
    clientId: String(p.clienteId || ''),
    clientName: String(p.clienteNombre || ''),
    serviceName: String(p.servicioNombre || ''),
    amount: Number(p.monto) || 0,
    paymentMethod: String(p.metodoPago || 'efectivo'),
    status: String(p.estado || 'completado'),
    date: formatCellDate(p.fecha),
    notes: String(p.notas || ''),
    createdAt: String(p.creadoEn || '')
  };
}
