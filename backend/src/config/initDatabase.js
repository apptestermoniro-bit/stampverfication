const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Ensure database directory exists
const dbDir = path.resolve(__dirname, '../../database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.resolve(dbDir, 'stamps.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Create users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create stamps table
  db.run(`
    CREATE TABLE IF NOT EXISTS stamps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      unique_id TEXT UNIQUE NOT NULL,
      stamp_number TEXT NOT NULL,
      stamp_status TEXT DEFAULT 'issued',
      total_paid_amount REAL NOT NULL,
      
      -- Challan Information
      challan_number TEXT NOT NULL,
      challan_type TEXT NOT NULL,
      branch_code TEXT NOT NULL,
      payment_reference TEXT NOT NULL,
      payment_date TEXT NOT NULL,
      stamp_amount REAL NOT NULL,
      stamp_sno INTEGER NOT NULL,
      vendor_stamp TEXT,
      
      -- Deed Detail
      stamp_paper_type TEXT NOT NULL,
      challan_amount_paid_by TEXT NOT NULL,
      deed_type TEXT NOT NULL,
      court_fee TEXT,
      
      -- Challan Information (Location)
      district TEXT NOT NULL,
      tehsil TEXT NOT NULL,
      
      -- Applicant Information
      applicant_name TEXT NOT NULL,
      applicant_contact TEXT NOT NULL,
      applicant_cnic TEXT NOT NULL,
      applicant_email TEXT,
      
      -- Information Table 1
      info1_type TEXT NOT NULL,
      info1_name TEXT NOT NULL,
      info1_cnic TEXT NOT NULL,
      info1_contact TEXT NOT NULL,
      info1_use_on_form TEXT,
      
      -- Information Table 2
      info2_type TEXT NOT NULL,
      info2_name TEXT NOT NULL,
      info2_cnic TEXT NOT NULL,
      info2_contact TEXT NOT NULL,
      info2_use_on_form TEXT,
      
      qr_code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create default admin user
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.run(
    `INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`,
    ['admin', hashedPassword, 'admin'],
    (err) => {
      if (err) {
        console.error('Error creating admin user:', err.message);
      } else {
        console.log('Default admin user created (username: admin, password: admin123)');
      }
    }
  );

  console.log('Database initialized successfully');
});

db.close();
