const router = require('express').Router();
const v = require('../validaciones/reportes.validaciones');
const validar = require('../middlewares/validar');
const { permitir } = require('../middlewares/auth');
const c = require('../controladores/reportes.controlador');

router.get('/ocupacion', v.ocupacion, validar, c.ocupacion);
router.get('/ingresos', permitir('admin'), v.ingresos, validar, c.ingresos);
router.get('/huespedes', permitir('admin'), v.huespedes, validar, c.huespedes);

module.exports = router;
