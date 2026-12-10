const router = require('express').Router();
const v = require('../validaciones/tipos-habitacion.validaciones');
const validar = require('../middlewares/validar');
const c = require('../controladores/tipos-habitacion.controlador');
const { permitir } = require('../middlewares/auth');

router.get('/', v.listar, validar, c.listar);
router.get('/:id', v.id, validar, c.obtener);
router.post('/', permitir('admin'), v.cuerpo, validar, c.crear);
router.put('/:id', permitir('admin'), v.id, v.cuerpo, validar, c.actualizar);
router.delete('/:id', permitir('admin'), v.id, validar, c.eliminar);

module.exports = router;