const router = require('express').Router();
const v = require('../validaciones/habitaciones.validaciones');
const validar = require('../middlewares/validar');
const c = require('../controladores/habitaciones.controlador');
const { permitir } = require('../middlewares/auth');

router.get('/', v.listar, validar, c.listar);
router.get('/:id', v.id, validar, c.obtener);
router.post('/', permitir('admin'), v.cuerpo, validar, c.crear);
router.put('/:id', permitir('admin'), v.id, v.cuerpo, validar, c.actualizar);
router.patch('/:id/estado', permitir('admin'), v.id, v.estado, validar, c.cambiarEstado);
router.delete('/:id', v.id, validar, c.eliminar);

module.exports = router;