const jwt = require('jsonwebtoken');
const pool = require('../db');
const { ErrorApp } = require('./errores');

async function auth(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    throw new ErrorApp(401, 'NO_AUTENTICADO', 'Falta el token. Inicia sesión en /api/auth/login');
  }

  let datos;
  try {
    datos = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new ErrorApp(401, 'TOKEN_INVALIDO', 'Token inválido o expirado');
  }

  
  const [filas] = await pool.query(
    'SELECT id, nombre, correo, rol FROM usuarios WHERE id = ? AND activo = 1', [datos.id]);
  if (filas.length === 0) {
    throw new ErrorApp(401, 'TOKEN_INVALIDO', 'El usuario ya no está activo');
  }
  req.usuario = filas[0];
  next();
}

function permitir(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      throw new ErrorApp(403, 'SIN_PERMISO', 'No tienes permiso para esta acción');
    }
    next();
  };
}

module.exports = { auth, permitir };