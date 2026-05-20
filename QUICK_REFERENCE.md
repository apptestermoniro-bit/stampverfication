# Quick Reference Guide

## 🚀 Getting Started (30 seconds)

```bash
# Navigate to project
cd stamp-verification-system

# Automated setup
./setup.sh          # macOS/Linux
# OR
setup.bat           # Windows

# In separate terminals, start both:
cd backend && npm run dev
cd frontend && npm start
```

Open http://localhost:3000 → Login with `admin` / `admin123`

---

## 📋 Default Credentials

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `admin123` |

⚠️ Change in production!

---

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| Admin Panel | http://localhost:3000/admin |
| Public Verify | http://localhost:3000/verify |

---

## 📁 Key Files

### Backend
```
backend/
├── src/
│   ├── server.js              # Main entry point
│   ├── config/initDatabase.js # DB setup
│   ├── controllers/           # Business logic
│   └── routes/                # API endpoints
├── database/stamps.db         # SQLite database (auto-created)
├── .env                       # Configuration
└── package.json              # Dependencies
```

### Frontend
```
frontend/
├── src/
│   ├── pages/                # Main pages
│   │   ├── Login.js
│   │   ├── Dashboard.js      # Admin panel
│   │   └── Verify.js         # Public verification
│   ├── components/           # Reusable components
│   │   ├── StampForm.js      # Add/Edit form
│   │   └── StampList.js      # Stamps table
│   └── services/api.js       # API client
├── .env                      # Configuration
└── package.json             # Dependencies
```

---

## ⚙️ Configuration

### Backend (.env)
```
PORT=5000
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
DATABASE_PATH=./database/stamps.db
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 📊 Data Fields

### Stamp Record Contains
- Stamp number & unique ID
- Status (issued/verified/cancelled)
- Applicant info (name, CNIC, contact, email)
- Challan details (number, type, amount, date, etc)
- Deed info (type, court fee)
- Location (district, tehsil)
- Two information tables
- Generated QR code

---

## 🔄 Common Operations

### Add a New Stamp
1. Login to admin panel
2. Click "+ Add New Stamp"
3. Fill all required fields
4. Click "Save Stamp"
5. QR is auto-generated

### Verify a Stamp
1. Go to /verify page
2. Scan QR OR enter stamp ID
3. View details
4. Print if needed

### Import Bulk Stamps
1. Click "📁 Bulk Import"
2. Upload CSV file with stamp data
3. System processes and creates QR codes
4. View success/error summary

### Download QR Code
1. In admin table, find stamp
2. Click "QR" button
3. QR image downloads

---

## 🐛 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 5000 taken | Change PORT in backend/.env |
| Port 3000 taken | Change port in frontend (PORT=3001 npm start) |
| CORS errors | Check FRONTEND_URL in backend/.env |
| Camera not working | Use HTTPS in production |
| Database locked | Delete database/stamps.db, run init-db |
| Modules missing | `npm install` in affected directory |
| Can't login | Reinit DB: `npm run init-db` |

---

## 🔐 Security Notes

- Change `JWT_SECRET` in production
- Change default admin password
- Use HTTPS for production
- Keep .env files secure (in .gitignore)
- Never commit sensitive data to git

---

## 📝 CSV Import Format

Required columns (in order):
```
stamp_number, stamp_status, total_paid_amount, challan_number, 
challan_type, branch_code, payment_reference, payment_date, 
stamp_amount, stamp_sno, vendor_stamp, stamp_paper_type, 
challan_amount_paid_by, deed_type, court_fee, district, tehsil, 
applicant_name, applicant_contact, applicant_cnic, applicant_email, 
info1_type, info1_name, info1_cnic, info1_contact, info1_use_on_form, 
info2_type, info2_name, info2_cnic, info2_contact, info2_use_on_form
```

---

## 🎨 Color Scheme

- **Primary**: #667eea (Purple-blue)
- **Secondary**: #95a5a6 (Gray)
- **Danger**: #e74c3c (Red)
- **Success**: #2ecc71 (Green)
- **Warning**: #f39c12 (Orange)
- **Dark**: #34495e (Dark slate)

---

## 📚 API Quick Reference

### Authentication
```bash
POST /api/auth/login
{
  "username": "admin",
  "password": "admin123"
}

GET /api/auth/verify  # Requires Bearer token
```

### Stamps (Admin)
```bash
POST /api/stamps       # Create
GET /api/stamps        # Get all (with ?search=term)
GET /api/stamps/:id    # Get one
PUT /api/stamps/:id    # Update
DELETE /api/stamps/:id # Delete
POST /api/stamps/bulk-import # CSV import
```

### Stamps (Public)
```bash
GET /api/stamps/verify/:uid  # No auth needed
```

---

## 🚨 Important Notes

- First time setup takes 2-3 minutes for npm install
- Database auto-initializes on first backend startup
- QR codes are generated immediately on stamp creation
- Search is real-time on frontend
- Print page is optimized for A4 paper
- Mobile camera works in HTTPS production only

---

## 📱 Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## 🎯 Next Steps After Setup

1. ✅ Run setup script
2. ✅ Start both servers
3. ✅ Login with default credentials
4. ✅ Add a test stamp
5. ✅ Download and scan QR code
6. ✅ Try verification page
7. ✅ Test bulk import
8. ✅ Customize as needed
9. ✅ Deploy to production

---

## 📞 Support

For detailed help, see:
- **SETUP.md** - Full installation guide
- **README.md** - Complete documentation
- **COMPLETION_CHECKLIST.md** - What's implemented

---

**Happy Stamping! 🎉**

Last Updated: 2026-05-20
