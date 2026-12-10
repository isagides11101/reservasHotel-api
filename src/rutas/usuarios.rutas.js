const router = require('express').Router();
const v = require('../validaciones/usuarios.validaciones');
const validar = require('../middlewares/validar');
const { auth, permitir } = require('../middlewares/auth');
const c = require('../controladores/usuarios.controlador');

router.use(auth, permitir('admin'));

router.get('/', v.listar, validar, c.listar);
router.post('/', v.cuerpo, validar, c.crear);
router.patch('/:id/desactivar', v.id, validar, c.desactivar);

module.exports = router;