// Controllers de Clientes (limpio, una sola import)

// MODELOS
const { Cliente } = require('../models');

// VALIDADORES AR
const {
  normalizeDNI, isValidDNI,
  normalizeCellAR, isValidCellAR
} = require('../utils/arg-validators');

// =======================
// Listar todos los clientes
// =======================
const getClients = async (_req, res) => {
  try {
    const data = await Cliente.findAll();
    return res.json({ status: 200, data });
  } catch (e) {
    console.error('getClients', e);
    return res.status(500).json({ status: 500, message: 'Error al obtener clientes' });
  }
};

// ==================
// Obtener por ID
// ==================
const getClientById = async (req, res) => {
  try {
    const { id } = req.params;
    const cli = await Cliente.findByPk(id);
    if (!cli) return res.status(404).json({ status: 404, message: 'Cliente no encontrado' });
    return res.json({ status: 200, data: cli });
  } catch (e) {
    console.error('getClientById', e);
    return res.status(500).json({ status: 500, message: 'Error al obtener cliente' });
  }
};

// ==================
// Crear cliente
// ==================
const createClient = async (req, res) => {
  try {
    let { documento_identidad, telefono, id_usuario } = req.body;

    const dni = normalizeDNI(documento_identidad);
    if (!isValidDNI(dni)) {
      return res.status(400).json({ message: 'DNI inválido (usar 7 u 8 dígitos)' });
    }

    let tel = telefono ? normalizeCellAR(telefono) : null;
    if (tel && !isValidCellAR(tel)) {
      return res.status(400).json({ message: 'Teléfono inválido' });
    }

    // id_usuario único (1-1 con cliente)
    const ya = await Cliente.findOne({ where: { id_usuario } });
    if (ya) return res.status(409).json({ message: 'Ese usuario ya tiene ficha de cliente' });

    const nuevo = await Cliente.create({
      documento_identidad: dni,
      telefono: tel,
      id_usuario,
    });

    return res.status(201).json({ message: 'Cliente creado', data: nuevo });
  } catch (e) {
    console.error('createClient', e);
    return res.status(500).json({ message: 'Error al crear cliente' });
  }
};

// ==================
// Actualizar cliente
// ==================
const updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    let { documento_identidad, telefono } = req.body;

    const cli = await Cliente.findByPk(id);
    if (!cli) return res.status(404).json({ message: 'Cliente no encontrado' });

    if (typeof documento_identidad !== 'undefined') {
      const dni = normalizeDNI(documento_identidad);
      if (!isValidDNI(dni)) {
        return res.status(400).json({ message: 'DNI inválido (usar 7 u 8 dígitos)' });
      }
      cli.documento_identidad = dni;
    }

    if (typeof telefono !== 'undefined') {
      const tel = telefono ? normalizeCellAR(telefono) : null;
      if (tel && !isValidCellAR(tel)) {
        return res.status(400).json({ message: 'Teléfono inválido' });
      }
      cli.telefono = tel;
    }

    await cli.save();
    return res.json({ message: 'Cliente actualizado', data: cli });
  } catch (e) {
    console.error('updateClient', e);
    return res.status(500).json({ message: 'Error al actualizar cliente' });
  }
};

// ==================
// Eliminar cliente
// ==================
const deleteClient = async (req, res) => {
  try {
    const { id } = req.params;
    const cli = await Cliente.findByPk(id);
    if (!cli) return res.status(404).json({ message: 'Cliente no encontrado' });

    await cli.destroy();
    return res.json({ message: 'Cliente eliminado' });
  } catch (e) {
    console.error('deleteClient', e);
    return res.status(500).json({ message: 'Error al eliminar cliente' });
  }
};

module.exports = {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
};
