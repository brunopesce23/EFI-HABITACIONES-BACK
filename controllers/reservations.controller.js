const { Op } = require('sequelize');
const { Reserva, Habitacion, Cliente, Usuario } = require('../models');

// ================================
// Helpers
// ================================
function calcNoches(fecha_inicio, fecha_fin) {
  const ini = new Date(fecha_inicio);
  const fin = new Date(fecha_fin);
  const ms = fin - ini;
  const noches = Math.ceil(ms / (1000 * 60 * 60 * 24));
  return noches > 0 ? noches : 0;
}

// ================================
// GET /reservations  (admin/empleado)  ?q=&estado=
// ================================
exports.listReservations = async (req, res) => {
  try {
    const { q } = req.query;
    const estadoRaw = req.query.estado;
    const estadoParam = estadoRaw ? String(estadoRaw).toLowerCase() : '';

    const where = {};
    // Acepta 'confirmada' | 'cancelada' — ignora 'todos'
    if (estadoParam && estadoParam !== 'todos') {
      where.estado = estadoParam;
    }

    const include = [
      { model: Habitacion, as: 'habitacion', attributes: ['id','numero_habitacion','tipo','precio_noche'] },
      { 
        model: Cliente, as: 'cliente', attributes: ['id','documento_identidad','id_usuario'],
        include: [{ model: Usuario, as: 'usuario', attributes: ['id','nombre','email'] }]
      }
    ];

    if (q && q.trim()) {
      const like = `%${q}%`;
      const qNum = q.replace(/\D/g, '');
      where[Op.or] = [
        qNum ? { '$habitacion.numero_habitacion$': { [Op.like]: `%${qNum}%` } } : null,
        { '$habitacion.tipo$': { [Op.like]: like } },
        { '$cliente.usuario.nombre$': { [Op.like]: like } },
        { '$cliente.usuario.email$': { [Op.like]: like } },
        qNum ? { '$cliente.documento_identidad$': { [Op.like]: `%${qNum}%` } } : null,
      ].filter(Boolean);
    }

    const rows = await Reserva.findAll({
      where,
      include,
      order: [['createdAt','DESC']],
    });

    return res.json({ status: 200, data: rows });
  } catch (e) {
    console.error('listReservations', e);
    return res.status(500).json({ message: 'Error al listar reservas' });
  }
};


// ================================
// POST /reservations  (cliente crea)
// body: { id_habitacion, fecha_inicio, fecha_fin }
// ================================
exports.createReservation = async (req, res) => {
  try {
    const u = req.user?.user || req.user;
    if (!u) return res.status(401).json({ message: 'No autenticado' });

    const { id_habitacion, fecha_inicio, fecha_fin } = req.body;

    if (!id_habitacion || !fecha_inicio || !fecha_fin) {
      return res.status(400).json({ message: 'Faltan datos de reserva' });
    }

    const hab = await Habitacion.findByPk(id_habitacion);
    if (!hab) return res.status(404).json({ message: 'Habitación no encontrada' });

    // Buscar ficha de cliente asociada al usuario autenticado
    const cliente = await Cliente.findOne({ where: { id_usuario: u.id } });
    if (!cliente) return res.status(400).json({ message: 'El usuario no tiene ficha de cliente' });

    const noches = calcNoches(fecha_inicio, fecha_fin);
    if (!noches) return res.status(400).json({ message: 'Rango de fechas inválido' });

    const total = Number(hab.precio_noche) * noches;

    const nueva = await Reserva.create({
      id_habitacion: hab.id,
      id_cliente: cliente.id,
      fecha_inicio,
      fecha_fin,
      total,
      estado: 'confirmada',
    });

    const creada = await Reserva.findByPk(nueva.id, {
      include: [
        { model: Habitacion, as: 'habitacion' },
        { model: Cliente, as: 'cliente', include: [{ model: Usuario, as: 'usuario' }] }
      ]
    });

    return res.status(201).json({ message: 'Reserva creada', data: creada });
  } catch (e) {
    console.error('createReservation', e);
    return res.status(500).json({ message: 'Error al crear reserva' });
  }
};

// ========================================
// GET /reservations/:id_usuario  (cliente ve las suyas / admin-emp cualquiera)
// ========================================
exports.getReservationsByUser = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const u = req.user?.user || req.user;
    if (!u) return res.status(401).json({ message: 'No autenticado' });

    const isSelf = Number(id_usuario) === Number(u.id);
    const isStaff = u.rol === 'admin' || u.rol === 'empleado';
    if (!isSelf && !isStaff) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const cliente = await Cliente.findOne({ where: { id_usuario } });
    if (!cliente) return res.json({ status: 200, data: [] });

    const rows = await Reserva.findAll({
      where: { id_cliente: cliente.id },
      include: [
        { model: Habitacion, as: 'habitacion' },
        { model: Cliente, as: 'cliente', include: [{ model: Usuario, as: 'usuario' }] }
      ],
      order: [['createdAt','DESC']],
    });

    return res.json({ status: 200, data: rows });
  } catch (e) {
    console.error('getReservationsByUser', e);
    return res.status(500).json({ message: 'Error al obtener reservas' });
  }
};

// ========================================
// PUT /reservations/:id   (admin/empleado)
// body: { estado: 'confirmada' | 'cancelada' }
// ========================================
exports.updateReservationStatus = async (req, res) => {
  try {
    const u = req.user?.user || req.user;
    if (!u || (u.rol !== 'admin' && u.rol !== 'empleado')) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const { id } = req.params;
    const { estado } = req.body;
    if (!['confirmada','cancelada'].includes(estado)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const r = await Reserva.findByPk(id, {
      include: [
        { model: Habitacion, as: 'habitacion' },
        { model: Cliente, as: 'cliente', include: [{ model: Usuario, as: 'usuario' }] }
      ],
    });
    if (!r) return res.status(404).json({ message: 'Reserva no encontrada' });

    r.estado = estado;
    await r.save();

    return res.json({ message: 'Reserva actualizada', data: r });
  } catch (e) {
    console.error('updateReservationStatus', e);
    return res.status(500).json({ message: 'Error al actualizar reserva' });
  }
};

// ========================================
// DELETE /reservations/:id  (cliente suya / admin-emp cualquiera) -> cancelación
// ========================================
exports.cancelReservation = async (req, res) => {
  try {
    const u = req.user?.user || req.user;
    if (!u) return res.status(401).json({ message: 'No autenticado' });

    const { id } = req.params;
    const r = await Reserva.findByPk(id, {
      include: [{ model: Cliente, as: 'cliente' }]
    });
    if (!r) return res.status(404).json({ message: 'Reserva no encontrada' });

    const isOwner = !!r.cliente && Number(r.cliente.id_usuario) === Number(u.id);
    const isStaff = u.rol === 'admin' || u.rol === 'empleado';
    if (!isOwner && !isStaff) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    r.estado = 'cancelada';
    await r.save();

    return res.json({ message: 'Reserva cancelada', data: { id: r.id, estado: r.estado } });
  } catch (e) {
    console.error('cancelReservation', e);
    return res.status(500).json({ message: 'Error al cancelar reserva' });
  }
};
