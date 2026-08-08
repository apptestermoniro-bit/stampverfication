require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const users = [
  { username: 'tester',      password: 'tester123', role: 'admin'      },
  { username: 'testersuper', password: 'tester123', role: 'superadmin' },
];

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  for (const u of users) {
    const existing = await User.findOne({ username: u.username });
    if (existing) {
      console.log(`"${u.username}" already exists — skipping`);
      continue;
    }
    const hashed = await bcrypt.hash(u.password, 10);
    await User.create({ username: u.username, password: hashed, role: u.role });
    console.log(`Created: ${u.username} (${u.role})`);
  }

  await mongoose.disconnect();
  console.log('Done');
};

run().catch((err) => { console.error(err); process.exit(1); });
