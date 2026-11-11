require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const users = [
  { 
    username: 'admin', 
    password: 'admin123', 
    role: 'superadmin',
    permissions: {
      view_stamp: true,
      add_stamp: true,
      edit_stamp: true,
      delete_stamp: true,
      bulk_import: true
    }
  },
  { 
    username: 'testadmin', 
    password: 'password123', 
    role: 'admin',
    permissions: {
      view_stamp: true,
      add_stamp: true,
      edit_stamp: false,
      delete_stamp: false,
      bulk_import: false
    }
  }
];

const init = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');
    console.log('');

    for (const userData of users) {
      const existing = await User.findOne({ username: userData.username });
      if (existing) {
        console.log(`⚠ "${userData.username}" already exists — skipping`);
      } else {
        const hashed = await bcrypt.hash(userData.password, 10);
        await User.create({ 
          username: userData.username, 
          password: hashed, 
          role: userData.role,
          permissions: userData.permissions
        });
        console.log(`✓ Created: ${userData.username} (${userData.role})`);
        console.log(`  Password: ${userData.password}`);
      }
    }

    console.log('');
    console.log('✓ Database initialization complete!');
    console.log('');
    console.log('Login Credentials:');
    console.log('─────────────────────────────────────────');
    console.log('SUPERADMIN:');
    console.log('  Username: admin');
    console.log('  Password: admin123');
    console.log('  Can: View, Add, Edit, Delete stamps');
    console.log('');
    console.log('REGULAR ADMIN:');
    console.log('  Username: testadmin');
    console.log('  Password: password123');
    console.log('  Can: View, Add stamps (NOT edit/delete)');
    console.log('─────────────────────────────────────────');

    await mongoose.disconnect();
  } catch (err) {
    console.error('❌ Init error:', err.message);
    process.exit(1);
  }
};

init();
