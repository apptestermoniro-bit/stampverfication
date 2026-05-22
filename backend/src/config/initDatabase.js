require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const init = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const existing = await User.findOne({ username: 'admin' });
    if (existing) {
      console.log('Default admin already exists — skipping seed');
    } else {
      const hashed = await bcrypt.hash('admin123', 10);
      await User.create({ username: 'admin', password: hashed, role: 'admin' });
      console.log('Default admin created (username: admin, password: admin123)');
    }

    await mongoose.disconnect();
    console.log('Done');
  } catch (err) {
    console.error('Init error:', err.message);
    process.exit(1);
  }
};

init();
