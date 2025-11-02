const { Usuario } = require('../models');

const ROLES_PERMITIDOS = ['admin', 'empleado', 'cliente'];

// Quita la contraseña de la respuesta
const sanitizeUser = (u) => {
  if (!u) return u;
  const json = typeof u.toJSON === 'function' ? u.toJSON() : u;
  const { password, ...rest } = json;
  return rest;
};

// ==========================
// Obtener todos los usuarios
// ==========================
const getUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.findAll();
    const data = usuarios.map(sanitizeUser);
    return res.json({ status: 200, data });
  } catch (error) {
    return res
      .status(500)
      .json({ status: 500, message: 'Error al obtener usuarios', error: error.message });
  }
};

// ======================
// Obtener usuario por ID
// ======================
const getUsuarioById = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) {
      return res.status(404).json({ status: 404, message: 'Usuario no encontrado' });
    }
    return res.json({ status: 200, data: sanitizeUser(usuario) });
  } catch (error) {
    return res
      .status(500)
      .json({ status: 500, message: 'Error al obtener usuario', error: error.message });
  }
};

// ==================
// Crear nuevo usuario
// ==================
const createUsuario = async (req, res) => {
  try {
    const { nombre, email, edad, password, rol } = req.body;

    if (!nombre || !email || !password) {
      return res
        .status(400)
        .json({ status: 400, message: 'Faltan campos obligatorios (nombre, email, password)' });
    }

    // Email único
    const existe = await Usuario.findOne({ where: { email } });
    if (existe) {
      return res.status(409).json({ status: 409, message: 'El email ya está registrado' });
    }

    // Rol validado (por defecto: cliente)
    let rolFinal = 'cliente';
    if (rol) {
      if (!ROLES_PERMITIDOS.includes(rol)) {
        return res.status(400).json({
          status: 400,
          message: 'Rol inválido. Usa admin | empleado | cliente',
        });
      }
      rolFinal = rol;
    }

    // IMPORTANTE: si tu login espera hash, acá deberías hashear.
    // Mantenemos como estaba tu proyecto anterior para no romper flujos.
    const nuevoUsuario = await Usuario.create({
      nombre,
      email,
      edad: edad ?? null,
      password,
      rol: rolFinal,
    });

    return res
      .status(201)
      .json({ status: 201, data: sanitizeUser(nuevoUsuario), message: 'Usuario creado exitosamente' });
  } catch (error) {
    return res
      .status(500)
      .json({ status: 500, message: 'Error al crear usuario', error: error.message });
  }
};

// ==============
// Editar usuario
// ==============
const updateUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) {
      return res.status(404).json({ status: 404, message: 'Usuario no encontrado' });
    }

    const { nombre, email, edad } = req.body;

    // Si cambia email, validar unicidad
    if (email && email !== usuario.email) {
      const yaExiste = await Usuario.findOne({ where: { email } });
      if (yaExiste) {
        return res.status(409).json({ status: 409, message: 'El email ya está registrado' });
      }
      usuario.email = email;
    }

    if (typeof nombre !== 'undefined') usuario.nombre = nombre;
    if (typeof edad !== 'undefined') usuario.edad = edad;

    await usuario.save();

    return res
      .status(200)
      .json({ status: 200, message: 'Usuario editado exitosamente', data: sanitizeUser(usuario) });
  } catch (error) {
    return res
      .status(500)
      .json({ status: 500, message: 'Error al editar usuario', error: error.message });
  }
};

// ================
// Eliminar usuario
// ================
const deleteUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) {
      return res.status(404).json({ status: 404, message: 'Usuario no encontrado' });
    }

    await usuario.destroy();

    return res.status(200).json({ status: 200, message: 'Usuario eliminado exitosamente' });
  } catch (error) {
    return res
      .status(500)
      .json({ status: 500, message: 'Error al eliminar usuario', error: error.message });
  }
};

// =====================================
// Actualizar rol de un usuario (solo admin)
// =====================================
const updateUsuarioRol = async (req, res) => {
  try {
    const { id } = req.params;
    const { rol } = req.body;

    if (!rol || !ROLES_PERMITIDOS.includes(rol)) {
      return res.status(400).json({
        status: 400,
        message: 'Rol inválido. Usa admin | empleado | cliente',
      });
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ status: 404, message: 'Usuario no encontrado' });
    }

    usuario.rol = rol;
    await usuario.save();

    return res
      .status(200)
      .json({ status: 200, message: 'Rol actualizado exitosamente', data: { id: usuario.id, rol: usuario.rol } });
  } catch (error) {
    return res
      .status(500)
      .json({ status: 500, message: 'Error al actualizar rol', error: error.message });
  }
};

module.exports = {
  getUsuarios,
  getUsuarioById,
  createUsuario,
  updateUsuario,
  deleteUsuario,
  updateUsuarioRol,
};
