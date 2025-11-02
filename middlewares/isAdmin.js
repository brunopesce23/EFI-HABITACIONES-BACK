// middlewares/isAdmin.js
module.exports = (req, res, next) => {
  // soporta ambos formatos: { user: {...} } o {...} directo
  const u = req.user?.user || req.user;

  if (!u) return res.status(401).json({ message: 'No autenticado' });
  if (u.rol !== 'admin') {
    return res.status(403).json({ message: 'Acceso solo para administradores' });
  }

  // aplanamos para el resto de la request
  req.user = u;
  next();
};
