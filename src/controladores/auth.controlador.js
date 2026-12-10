const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { ErrorApp } = require('../middlewares/errores');

// Se compara contra un hash falso cuando el correo no existe,
// para que la respuesta tarde lo mismo y no revele qué correos están registrados
const HASH_FALSO = bcrypt.hashSync('contrasena-falsa', 10);

async function login(req, res) {
  const { correo, password } = req.body;

  const [filas] = await pool.query(
    'SELECT id, nombre, correo, rol, password_hash FROM usuarios WHERE correo = ? AND activo = 1',
    [correo]);
  const usuario = filas[0];

  const coincide = await bcrypt.compare(password, usuario ? usuario.password_hash : HASH_FALSO);
  if (!usuario || !coincide) {
    // Mismo mensaje para correo inexistente y contraseña incorrecta
    throw new ErrorApp(401, 'CREDENCIALES_INVALIDAS', 'Correo o contraseña incorrectos');
  }

  const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRA || '8h',
  });

  res.json({
    token,
    tipo: 'Bearer',
    usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol },
  });
}

// Devuelve el usuario dueño del token
function perfil(req, res) {
  res.json(req.usuario);
}

module.exports = { login, perfil };