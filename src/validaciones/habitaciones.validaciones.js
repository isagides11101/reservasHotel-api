const { body, param, query } = require('express-validator');

const ESTADOS = ['libre', 'ocupada', 'limpieza'];

const id = [
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo'),
];

const cuerpo = [
  body('numero')
    .trim()
    .notEmpty().withMessage('El número es obligatorio')
    .isLength({ max: 10 }).withMessage('Máximo 10 caracteres'),
  body('tipo_habitacion_id')
    .isInt({ min: 1 }).withMessage('tipo_habitacion_id debe ser un entero positivo')
    .toInt(),
  body('piso')
    .isInt({ min: 0, max: 100 }).withMessage('El piso debe ser un entero entre 0 y 100')
    .toInt(),
  body('estado')
    .optional()
    .isIn(ESTADOS).withMessage(`El estado debe ser: ${ESTADOS.join(', ')}`),
];

// Para PATCH /:id/estado: aquí el estado es obligatorio
const estado = [
  body('estado')
    .isIn(ESTADOS).withMessage(`El estado debe ser: ${ESTADOS.join(', ')}`),
];

const listar = [
  query('pagina').optional().isInt({ min: 1 }).withMessage('pagina debe ser un entero positivo'),
  query('limite').optional().isInt({ min: 1, max: 100 }).withMessage('limite debe estar entre 1 y 100'),
  query('estado').optional().isIn(ESTADOS).withMessage(`El estado debe ser: ${ESTADOS.join(', ')}`),
  query('piso').optional().isInt({ min: 0 }).withMessage('piso debe ser un entero'),
  query('tipo_habitacion_id').optional().isInt({ min: 1 }).withMessage('tipo_habitacion_id debe ser un entero positivo'),
  query('numero').optional().trim().isLength({ max: 10 }).withMessage('Máximo 10 caracteres'),
];

module.exports = { id, cuerpo, estado, listar };