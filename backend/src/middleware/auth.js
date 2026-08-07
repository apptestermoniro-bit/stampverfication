const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Only superadmin can proceed
const superadminOnly = (req, res, next) => {
  if (req.user?.role !== 'superadmin')
    return res.status(403).json({ message: 'Superadmin access required' });
  next();
};

module.exports = authMiddleware;
module.exports.superadminOnly = superadminOnly;
