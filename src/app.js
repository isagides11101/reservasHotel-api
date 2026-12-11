const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pool = require('./db');
const { noEncontrado, manejadorErrores } = require('./middlewares/errores');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/api/salud', async (req, res) => {
  const [filas] = await pool.query('SELECT 1 AS ok');
  res.json(filas[0]);
});

const { auth } = require('./middlewares/auth');

app.use('/api/auth', require('./rutas/auth.rutas'));
app.use('/api/usuarios', require('./rutas/usuarios.rutas'));
app.use('/api/tipos-habitacion', auth, require('./rutas/tipos-habitacion.rutas'));
app.use('/api/habitaciones', auth, require('./rutas/habitaciones.rutas'));
app.use('/api/huespedes', auth, require('./rutas/huespedes.rutas'));
app.use('/api/reservaciones', auth, require('./rutas/reservaciones.rutas'));
app.use('/api/reportes', auth, require('./rutas/reportes.rutas'));
app.use(noEncontrado);
app.use(manejadorErrores);

module.exports = app;