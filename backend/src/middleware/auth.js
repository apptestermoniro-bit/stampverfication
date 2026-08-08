const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    // Fetch fresh user so permissions are always up to date
    const user = await User.findById(decoded.id).lean();
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Only superadmin
const superadminOnly = (req, res, next) => {
  if (req.user?.role !== 'superadmin')
    return res.status(403).json({ message: 'Superadmin access required' });
  next();
};

// Permission check factory — superadmin always passes
const requirePermission = (perm) => (req, res, next) => {
  if (req.user?.role === 'superadmin') return next();
  if (req.user?.permissions?.[perm]) return next();
  return res.status(403).json({ message: `Permission denied: ${perm}` });
};

module.exports = authMiddleware;
module.exports.superadminOnly = superadminOnly;
module.exports.requirePermission = requirePermission;
