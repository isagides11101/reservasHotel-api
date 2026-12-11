require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/db');

const usuarios = [
  ['Administrador', 'admin@hotel.com', 'Admin12345', 'admin'],
  ['Operador', 'operador@hotel.com', 'Operador12345', 'operador'],
];

const huespedes = [
  ['María', 'López', '0801-1990-12345', '9988-1122', 'maria.lopez@correo.com'],
  ['Carlos', 'Martínez', '0501-1985-67890', '9876-5432', 'carlos.martinez@correo.com'],
  ['Ana', 'Hernández', '0703-1995-24680', '3344-5566', 'ana.hernandez@correo.com'],
];

// [indice del huésped, habitaciones, días desde hoy hasta la entrada, noches, estado]
const reservaciones = [
  [0, ['101'], -1, 3, 'activa'],
  [1, ['201', '202'], 0, 2, 'activa'],
  [2, ['301'], 5, 4, 'activa'],
  [0, ['102'], -10, 2, 'finalizada'],
  [1, ['203'], 3, 2, 'cancelada'],
];

function fecha(diasDesdeHoy) {
  const d = new Date();
  d.setDate(d.getDate() + diasDesdeHoy);
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

async function sembrarUsuarios() {
  for (const [nombre, correo, clave, rol] of usuarios) {
    const hash = await bcrypt.hash(clave, 10);
    await pool.query(
      `INSERT INTO usuarios (nombre, correo, password_hash, rol)
       VALUES (?, ?, ?, ?) AS nuevo
       ON DUPLICATE KEY UPDATE nombre = nuevo.nombre,
                               password_hash = nuevo.password_hash,
                               rol = nuevo.rol, activo = 1`,
      [nombre, correo, hash, rol]);
  }
  console.log('Usuarios listos (admin@hotel.com y operador@hotel.com)');
}

async function sembrarHuespedes() {
  const ids = [];
  for (const [nombre, apellido, dni, telefono, correo] of huespedes) {
    await pool.query(
      `INSERT INTO huespedes (nombre, apellido, dni, telefono, correo)
       VALUES (?, ?, ?, ?, ?) AS nuevo
       ON DUPLICATE KEY UPDATE nombre = nuevo.nombre, apellido = nuevo.apellido,
                               telefono = nuevo.telefono, correo = nuevo.correo`,
      [nombre, apellido, dni, telefono, correo]);
    const [[fila]] = await pool.query('SELECT id FROM huespedes WHERE dni = ?', [dni]);
    ids.push(fila.id);
  }
  console.log('Huéspedes de ejemplo listos');
  return ids;
}

async function sembrarReservaciones(idsHuespedes) {
  // Solo se crean si la tabla está vacía, para poder repetir la semilla sin duplicar.
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM reservaciones');
  if (total > 0) {
    console.log('Ya existen reservaciones; se omiten las de ejemplo');
    return;
  }

  const [[operador]] = await pool.query(
    'SELECT id FROM usuarios WHERE correo = ?', ['operador@hotel.com']);

  for (const [i, numeros, diasEntrada, noches, estado] of reservaciones) {
    const [habs] = await pool.query(
      `SELECT h.id, t.precio_noche
       FROM habitaciones h
       JOIN tipos_habitacion t ON t.id = h.tipo_habitacion_id
       WHERE h.numero IN (?)`, [numeros]);
    if (habs.length !== numeros.length) {
      throw new Error('Faltan habitaciones del catálogo; ejecuta primero database/esquema.sql');
    }

    const subtotales = habs.map((h) => Math.round(h.precio_noche * noches * 100) / 100);
    const total = Math.round(subtotales.reduce((a, b) => a + b, 0) * 100) / 100;

    const [r] = await pool.query(
      `INSERT INTO reservaciones (huesped_id, usuario_id, fecha_entrada, fecha_salida, estado, total)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [idsHuespedes[i], operador.id, fecha(diasEntrada), fecha(diasEntrada + noches), estado, total]);

    await pool.query(
      `INSERT INTO reservacion_detalle (reservacion_id, habitacion_id, precio_noche, noches, subtotal)
       VALUES ?`,
      [habs.map((h, k) => [r.insertId, h.id, h.precio_noche, noches, subtotales[k]])]);
  }
  console.log(`Reservaciones de ejemplo creadas: ${reservaciones.length}`);
}

async function main() {
  await sembrarUsuarios();
  const idsHuespedes = await sembrarHuespedes();
  await sembrarReservaciones(idsHuespedes);
  console.log('Semilla lista');
  await pool.end();
}

main().catch((err) => { console.error('Error en la semilla:', err); process.exit(1); });
