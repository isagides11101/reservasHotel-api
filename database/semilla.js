require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/db');

const usuarios = [
  ['Administrador', 'admin@hotel.com', 'Admin12345', 'admin'],
  ['Operador', 'operador@hotel.com', 'Operador12345', 'operador'],
];

async function main() {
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
  console.log('Semilla lista: usuarios creados');
  await pool.end();
}

main().catch((err) => { console.error('Error en la semilla:', err); process.exit(1); });