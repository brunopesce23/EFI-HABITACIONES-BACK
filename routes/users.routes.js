const express = require('express');
const router = express.Router();

const verifyToken = require('../middlewares/verifyToken');
const isAdmin = require('../middlewares/isAdmin');

// Importá TODAS las funciones que uses desde el controller
const {
  getUsuarios,
  getUsuarioById,
  createUsuario,
  updateUsuario,
  deleteUsuario,
  updateUsuarioRol, // <- ESTE es el nombre correcto en tu controller
} = require('../controllers/users.controller');

// Listar usuarios (solo admin)
router.get('/', verifyToken, isAdmin, getUsuarios);

// Obtener usuario por id (solo admin)
router.get('/:id', verifyToken, isAdmin, getUsuarioById);

// Crear usuario (solo admin)
router.post('/', verifyToken, isAdmin, createUsuario);

// Editar usuario (solo admin)
router.put('/:id', verifyToken, isAdmin, updateUsuario);

// Eliminar usuario (solo admin)
router.delete('/:id', verifyToken, isAdmin, deleteUsuario);

// Actualizar rol (solo admin)  👇  OJO: usar updateUsuarioRol
router.put('/:id/rol', verifyToken, isAdmin, updateUsuarioRol);

module.exports = router;
