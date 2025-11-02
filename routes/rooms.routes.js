const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');
const { getRooms, createRoom, updateRoom, deleteRoom } = require('../controllers/rooms.controller');

// ver habitaciones (con filtro por rol)
router.get('/', verifyToken, getRooms);

// ABM solo admin
router.post('/', verifyToken, checkRole('admin'), createRoom);
router.put('/:id', verifyToken, checkRole('admin'), updateRoom);
router.delete('/:id', verifyToken, checkRole('admin'), deleteRoom);

module.exports = router;
