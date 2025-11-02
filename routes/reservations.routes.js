const express = require('express');
const router = express.Router();

const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');

const {
  listReservations,           // GET /
  createReservation,          // POST /
  getReservationsByUser,      // GET /:id_usuario
  updateReservationStatus,    // PUT /:id
  cancelReservation,          // DELETE /:id
} = require('../controllers/reservations.controller');

// 🔎 Listar todas (admin/empleado) con filtros ?q=&estado=
router.get('/', verifyToken, checkRole('admin','empleado'), listReservations);

// Crear (cliente autenticado)
router.post('/', verifyToken, createReservation);

// Ver por usuario (cliente ve las suyas; admin/empleado cualquiera)
router.get('/:id_usuario', verifyToken, getReservationsByUser);

// Actualizar estado (admin/empleado)
router.put('/:id', verifyToken, checkRole('admin','empleado'), updateReservationStatus);

// Cancelar (cliente propietario o admin/empleado)
router.delete('/:id', verifyToken, cancelReservation);

module.exports = router;
