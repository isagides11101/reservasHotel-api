const { body, param, query } = require('express-validator');

const id = [
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo'),
];

const cuerpo = [
  body('nombre')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 80 }).withMessage('Máximo 80 caracteres'),
  body('apellido')
    .trim()
    .notEmpty().withMessage('El apellido es obligatorio')
    .isLength({ max: 80 }).withMessage('Máximo 80 caracteres'),
  body('dni')
    .trim()
    .notEmpty().withMessage('El DNI es obligatorio')
    .isLength({ max: 20 }).withMessage('Máximo 20 caracteres')
    .matches(/^[0-9A-Za-z-]+$/).withMessage('El DNI solo puede tener letras, números y guiones'),
  body('telefono')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 20 }).withMessage('Máximo 20 caracteres')
    .matches(/^[0-9+() -]*$/).withMessage('El teléfono tiene caracteres no válidos'),
  body('correo')
    .optional({ nullable: true })
    .trim()
    .isEmail().withMessage('El correo no tiene un formato válido')
    .isLength({ max: 120 }).withMessage('Máximo 120 caracteres'),
];

const listar = [
  query('pagina').optional().isInt({ min: 1 }).withMessage('pagina debe ser un entero positivo'),
  query('limite').optional().isInt({ min: 1, max: 100 }).withMessage('limite debe estar entre 1 y 100'),
  query('nombre').optional().trim().isLength({ max: 80 }).withMessage('Máximo 80 caracteres'),
  query('apellido').optional().trim().isLength({ max: 80 }).withMessage('Máximo 80 caracteres'),
  query('dni').optional().trim().isLength({ max: 20 }).withMessage('Máximo 20 caracteres'),
];

module.exports = { id, cuerpo, listar };