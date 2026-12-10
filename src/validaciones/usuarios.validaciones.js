const { body, param, query } = require('express-validator');

const ROLES = ['admin', 'operador'];

const id = [param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo')];

const cuerpo = [
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio')
    .isLength({ max: 100 }).withMessage('Máximo 100 caracteres'),
  body('correo').trim().toLowerCase()
    .isEmail().withMessage('Correo con formato inválido')
    .isLength({ max: 120 }).withMessage('Máximo 120 caracteres'),
  body('password')
    .isString().withMessage('La contraseña es obligatoria').bail()
    .isLength({ min: 8, max: 72 }).withMessage('La contraseña debe tener entre 8 y 72 caracteres')
    .matches(/[A-Za-z]/).withMessage('Debe incluir al menos una letra')
    .matches(/[0-9]/).withMessage('Debe incluir al menos un número'),
  body('rol').optional().isIn(ROLES).withMessage(`El rol debe ser: ${ROLES.join(', ')}`),
];

const listar = [
  query('pagina').optional().isInt({ min: 1 }).withMessage('pagina debe ser un entero positivo'),
  query('limite').optional().isInt({ min: 1, max: 100 }).withMessage('limite debe estar entre 1 y 100'),
  query('rol').optional().isIn(ROLES).withMessage(`El rol debe ser: ${ROLES.join(', ')}`),
  query('activo').optional().isIn(['0', '1']).withMessage('activo debe ser 0 o 1'),
  query('nombre').optional().trim().isLength({ max: 100 }).withMessage('Máximo 100 caracteres'),
];

module.exports = { id, cuerpo, listar };