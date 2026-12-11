const { query } = require('express-validator');

const FECHA = { format: 'YYYY-MM-DD', strictMode: true };

const ocupacion = [
  query('fecha').optional().isDate(FECHA).withMessage('fecha debe tener el formato AAAA-MM-DD'),
];

const ingresos = [
  query('fecha_desde')
    .exists().withMessage('fecha_desde es obligatoria')
    .bail()
    .isDate(FECHA).withMessage('fecha_desde debe tener el formato AAAA-MM-DD'),
  query('fecha_hasta')
    .exists().withMessage('fecha_hasta es obligatoria')
    .bail()
    .isDate(FECHA).withMessage('fecha_hasta debe tener el formato AAAA-MM-DD')
    .bail()
    .custom((hasta, { req }) => hasta >= req.query.fecha_desde)
    .withMessage('fecha_hasta no puede ser anterior a fecha_desde'),
];

const huespedes = [
  query('limite').optional().isInt({ min: 1, max: 100 }).withMessage('limite debe estar entre 1 y 100'),
];

module.exports = { ocupacion, ingresos, huespedes };
