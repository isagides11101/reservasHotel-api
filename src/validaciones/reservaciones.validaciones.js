const { body, param, query } = require('express-validator');

const ESTADOS = ['activa', 'finalizada', 'cancelada'];
const FECHA = { format: 'YYYY-MM-DD', strictMode: true };

const id = [
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo'),
];

const cuerpo = [
  body('huesped_id')
    .isInt({ min: 1 }).withMessage('huesped_id debe ser un entero positivo')
    .toInt(),
  // Temporal: cuando exista el login, el usuario saldrá de la sesión y no del body
  body('usuario_id')
    .isInt({ min: 1 }).withMessage('usuario_id debe ser un entero positivo')
    .toInt(),
  body('fecha_entrada')
    .isDate(FECHA).withMessage('fecha_entrada debe tener el formato AAAA-MM-DD'),
  body('fecha_salida')
    .isDate(FECHA).withMessage('fecha_salida debe tener el formato AAAA-MM-DD')
    .bail()
    .custom((salida, { req }) => salida > req.body.fecha_entrada)
    .withMessage('fecha_salida debe ser posterior a fecha_entrada'),
  body('habitaciones')
    .isArray({ min: 1 }).withMessage('Debe incluir al menos una habitación'),
  body('habitaciones.*')
    .isInt({ min: 1 }).withMessage('Cada habitación debe ser un id entero positivo')
    .toInt(),
];

const listar = [
  query('pagina').optional().isInt({ min: 1 }).withMessage('pagina debe ser un entero positivo'),
  query('limite').optional().isInt({ min: 1, max: 100 }).withMessage('limite debe estar entre 1 y 100'),
  query('estado').optional().isIn(ESTADOS).withMessage(`El estado debe ser: ${ESTADOS.join(', ')}`),
  query('huesped_id').optional().isInt({ min: 1 }).withMessage('huesped_id debe ser un entero positivo'),
  query('fecha_desde').optional().isDate(FECHA).withMessage('fecha_desde debe tener el formato AAAA-MM-DD'),
  query('fecha_hasta')
    .optional()
    .isDate(FECHA).withMessage('fecha_hasta debe tener el formato AAAA-MM-DD')
    .bail()
    .custom((hasta, { req }) => !req.query.fecha_desde || hasta >= req.query.fecha_desde)
    .withMessage('fecha_hasta no puede ser anterior a fecha_desde'),
];

module.exports = { id, cuerpo, listar };