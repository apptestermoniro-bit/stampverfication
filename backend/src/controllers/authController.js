const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Username and password are required' });
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, username: user.username, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const verifyToken = (req, res) => {
  res.json({ message: 'Token is valid', user: req.user });
};

// Any user can change their own password
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return res.status(400).json({ message: 'Current and new password are required' });
  if (newPassword.length < 6)
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) return res.status(401).json({ message: 'Current password is incorrect' });
    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordChangedAt = new Date();
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Superadmin: reset any user's password (admin cannot do this)
const resetAdminPassword = async (req, res) => {
  const { id } = req.params;
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6)
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  try {
    const target = await User.findById(id);
    if (!target) return res.status(404).json({ message: 'User not found' });
    // Superadmin cannot have their password reset by this endpoint (must use changePassword)
    if (target.role === 'superadmin' && String(target._id) !== String(req.user.id))
      return res.status(403).json({ message: 'Cannot reset another superadmin password' });
    target.password = await bcrypt.hash(newPassword, 10);
    target.passwordChangedAt = new Date();
    await target.save();
    res.json({ message: `Password reset for ${target.username}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get admins — superadmin sees all, admin sees only themselves
const getAdmins = async (req, res) => {
  try {
    let users;
    if (req.user.role === 'superadmin') {
      users = await User.find({}, 'username role createdAt passwordChangedAt').sort({ createdAt: -1 });
    } else {
      users = await User.find({ _id: req.user.id }, 'username role createdAt passwordChangedAt');
    }
    const mapped = users.map((u) => ({
      id: u._id,
      username: u.username,
      role: u.role,
      created_at: u.createdAt,
      password_changed_at: u.passwordChangedAt || null,
    }));
    res.json({ users: mapped });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Superadmin only: create new admin
const addAdmin = async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Username and password are required' });
  if (password.length < 6)
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  // Only superadmin can create another superadmin
  const assignedRole = role === 'superadmin' ? 'superadmin' : 'admin';
  try {
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashed, role: assignedRole });
    res.status(201).json({ message: 'Admin user created successfully', id: user._id });
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ message: 'Username already exists' });
    res.status(500).json({ message: 'Error creating user', error: err.message });
  }
};

// Superadmin only: delete admin (cannot delete superadmin or self)
const deleteAdmin = async (req, res) => {
  const { id } = req.params;
  if (id === String(req.user.id))
    return res.status(400).json({ message: 'Cannot delete your own account' });
  try {
    const target = await User.findById(id);
    if (!target) return res.status(404).json({ message: 'User not found' });
    if (target.role === 'superadmin')
      return res.status(403).json({ message: 'Cannot delete a superadmin account' });
    await User.findByIdAndDelete(id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { login, verifyToken, changePassword, resetAdminPassword, getAdmins, addAdmin, deleteAdmin };
