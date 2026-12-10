const router = require('express').Router();
const v = require('../validaciones/auth.validaciones');
const validar = require('../middlewares/validar');
const { auth } = require('../middlewares/auth');
const c = require('../controladores/auth.controlador');

router.post('/login', v.login, validar, c.login);
router.get('/yo', auth, c.perfil);

module.exports = router;