const { body } = require('express-validator');

const login = [
  body('correo').trim().toLowerCase().isEmail().withMessage('Correo con formato inválido'),
  body('password').isString().bail().notEmpty().withMessage('La contraseña es obligatoria'),
];

module.exports = { login };