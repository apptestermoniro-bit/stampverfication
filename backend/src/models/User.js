const mongoose = require('mongoose');

const permissionsSchema = new mongoose.Schema({
  view_stamp:   { type: Boolean, default: true  },
  add_stamp:    { type: Boolean, default: false },
  edit_stamp:   { type: Boolean, default: false },
  delete_stamp: { type: Boolean, default: false },
  bulk_import:  { type: Boolean, default: false },
}, { _id: false });

const userSchema = new mongoose.Schema({
  username:          { type: String, required: true, unique: true, trim: true },
  password:          { type: String, required: true },
  role:              { type: String, default: 'admin', enum: ['admin', 'superadmin'] },
  permissions:       { type: permissionsSchema, default: () => ({}) },
  passwordChangedAt: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
