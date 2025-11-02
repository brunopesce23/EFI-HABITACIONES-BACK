const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');
const { getClients, createClient, updateClient, deleteClient } = require('../controllers/clients.controller');

// admin y empleado pueden ver/crear/editar
router.get('/', verifyToken, checkRole('admin', 'empleado'), getClients);
router.post('/', verifyToken, checkRole('admin', 'empleado'), createClient);
router.put('/:id', verifyToken, checkRole('admin', 'empleado'), updateClient);

// solo admin elimina
router.delete('/:id', verifyToken, checkRole('admin'), deleteClient);

module.exports = router;
