const bcrypt = require('bcryptjs');
const pool = require('../db');
const { ErrorApp } = require('../middlewares/errores');
const { paginar, respuesta } = require('../utils/paginacion');

async function listar(req, res) {
  const { pagina, limite, offset } = paginar(req.query);

  const where = [];
  const valores = [];
  if (req.query.rol) { where.push('rol = ?'); valores.push(req.query.rol); }
  if (req.query.activo) { where.push('activo = ?'); valores.push(Number(req.query.activo)); }
  if (req.query.nombre) { where.push('nombre LIKE ?'); valores.push(`%${req.query.nombre}%`); }
  const condicion = where.length ? 'WHERE ' + where.join(' AND ') : '';

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM usuarios ${condicion}`, valores);
  // Nunca se selecciona password_hash
  const [datos] = await pool.query(
    `SELECT id, nombre, correo, rol, activo, created_at
     FROM usuarios ${condicion} ORDER BY nombre LIMIT ? OFFSET ?`,
    [...valores, limite, offset]);

  res.json(respuesta(datos, total, pagina, limite));
}

async function crear(req, res) {
  const { nombre, correo, password, rol = 'operador' } = req.body;
  const hash = await bcrypt.hash(password, 10);
  // Correo repetido: ER_DUP_ENTRY, el manejador responde 409
  const [r] = await pool.query(
    'INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?, ?, ?, ?)',
    [nombre, correo, hash, rol]);
  res.status(201).json({ id: r.insertId, nombre, correo, rol, activo: 1 });
}

async function desactivar(req, res) {
  if (Number(req.params.id) === req.usuario.id) {
    throw new ErrorApp(409, 'NO_PERMITIDO', 'No puedes desactivar tu propio usuario');
  }
  const [r] = await pool.query('UPDATE usuarios SET activo = 0 WHERE id = ?', [req.params.id]);
  if (r.affectedRows === 0) throw new ErrorApp(404, 'NO_ENCONTRADO', 'Usuario no encontrado');
  res.json({ id: Number(req.params.id), activo: 0 });
}

module.exports = { listar, crear, desactivar };