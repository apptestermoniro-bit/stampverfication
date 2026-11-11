require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const list = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB\n');

    const users = await User.find({});
    
    if (users.length === 0) {
      console.log('❌ No users found in database!\n');
      console.log('Run: npm run init-db');
      process.exit(1);
    }

    console.log(`Found ${users.length} user(s):\n`);
    console.log('═══════════════════════════════════════════════════');
    
    for (const user of users) {
      console.log(`Username: ${user.username}`);
      console.log(`Role: ${user.role}`);
      console.log(`Permissions:`);
      console.log(`  - view_stamp: ${user.permissions?.view_stamp || false}`);
      console.log(`  - add_stamp: ${user.permissions?.add_stamp || false}`);
      console.log(`  - edit_stamp: ${user.permissions?.edit_stamp || false}`);
      console.log(`  - delete_stamp: ${user.permissions?.delete_stamp || false}`);
      console.log(`  - bulk_import: ${user.permissions?.bulk_import || false}`);
      
      // Test password
      const testPasswords = ['admin123', 'password123', 'tester123'];
      for (const pwd of testPasswords) {
        const isMatch = await bcrypt.compare(pwd, user.password);
        if (isMatch) {
          console.log(`✓ Password: ${pwd}`);
          break;
        }
      }
      console.log('─────────────────────────────────────────────────');
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

list();
