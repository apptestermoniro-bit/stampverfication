require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');

const fix = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');
    console.log('');

    const admin = await User.findOne({ username: 'admin' });
    if (!admin) {
      console.log('❌ Admin user not found!');
      process.exit(1);
    }

    console.log(`Current admin role: ${admin.role}`);
    
    if (admin.role !== 'superadmin') {
      admin.role = 'superadmin';
      admin.permissions = {
        view_stamp: true,
        add_stamp: true,
        edit_stamp: true,
        delete_stamp: true,
        bulk_import: true
      };
      await admin.save();
      console.log('✓ Updated admin to superadmin role');
    } else {
      console.log('✓ Admin already has superadmin role');
    }

    console.log('');
    console.log('✓ Done!');
    console.log('');
    console.log('Login with:');
    console.log('  Username: admin');
    console.log('  Password: admin123');

    await mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

fix();
