# QR-Based Stamp Paper Verification System

A complete web application for registering stamp papers, generating QR codes, and enabling public verification through QR scanning or manual lookup.

## 🎯 Features

### Admin Panel
- ✅ Login with JWT authentication
- ✅ Add, edit, delete stamp papers with comprehensive details
- ✅ View all registered stamps in a searchable table
- ✅ Search by name, CNIC, stamp number, or unique ID
- ✅ Automatic unique QR code generation for each stamp
- ✅ Download QR codes as images
- ✅ Bulk import stamps via CSV file
- ✅ Responsive admin dashboard

### Public Verification Page
- ✅ Scan QR codes using device camera
- ✅ Manual stamp ID input as fallback
- ✅ Display complete stamp details including:
  - Stamp details (number, status, amount)
  - Deed information
  - Challan details
  - Location information (district, tehsil)
  - Applicant information
  - Two information tables with contact details
  - QR code display
- ✅ Print-friendly verification page
- ✅ Mobile responsive design

## 🛠 Technology Stack

- **Backend**: Node.js + Express.js
- **Frontend**: React 18
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens)
- **QR Code**: qrcode library
- **Styling**: CSS3 with responsive design
- **File Upload**: Multer for CSV imports
- **HTTP Client**: Axios

## 📁 Project Structure

```
stamp-verification-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js           # SQLite connection
│   │   │   └── initDatabase.js       # Database initialization & schema
│   │   ├── controllers/
│   │   │   ├── authController.js     # Login & token verification
│   │   │   └── stampController.js    # Stamp CRUD & QR operations
│   │   ├── middleware/
│   │   │   └── auth.js               # JWT authentication middleware
│   │   ├── routes/
│   │   │   ├── authRoutes.js         # Authentication endpoints
│   │   │   └── stampRoutes.js        # Stamp endpoints
│   │   └── server.js                 # Express app entry point
│   ├── uploads/                      # CSV file uploads directory
│   ├── database/                     # SQLite database file (auto-created)
│   ├── .env                          # Environment variables
│   └── package.json                  # Backend dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── StampForm.js          # Form for add/edit stamps
│   │   │   ├── StampForm.css
│   │   │   ├── StampList.js          # Table of stamps with actions
│   │   │   └── StampList.css
│   │   ├── pages/
│   │   │   ├── Login.js              # Admin login page
│   │   │   ├── Login.css
│   │   │   ├── Dashboard.js          # Admin dashboard
│   │   │   ├── Dashboard.css
│   │   │   ├── Verify.js             # Public QR verification page
│   │   │   └── Verify.css
│   │   ├── services/
│   │   │   └── api.js                # Axios API client
│   │   ├── App.js                    # Main app component with routing
│   │   ├── App.css
│   │   └── index.js
│   ├── public/
│   │   └── index.html
│   ├── .env                          # Environment variables
│   └── package.json                  # Frontend dependencies
│
└── README.md                         # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Initialize the database:**
   ```bash
   npm run init-db
   ```
   This creates the SQLite database and default admin user.

4. **Configure environment variables (already set in .env):**
   ```
   PORT=5000
   FRONTEND_URL=http://localhost:3000
   JWT_SECRET=your-secret-key-change-in-production
   NODE_ENV=development
   DATABASE_PATH=./database/stamps.db
   ```

5. **Start the server:**
   ```bash
   npm run dev    # Development with auto-reload
   # or
   npm start      # Production
   ```
   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory (in a new terminal):**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables (already set in .env):**
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the development server:**
   ```bash
   npm start
   ```
   Application will open at `http://localhost:3000`

## 🔐 Default Credentials

- **Username**: `admin`
- **Password**: `admin123`

**⚠️ Important**: Change these credentials in production!

## 📝 Data Stored Per Stamp

- Stamp number and unique ID (auto-generated)
- Applicant name, CNIC, contact, email
- Stamp amount and issue date
- District and tehsil
- Challan information (number, type, branch code, payment details)
- Stamp type (Judicial/Non-Judicial)
- Deed type and court fee
- Two information tables with entity details

## 🔄 User Flows

### Admin Flow
```
Login → Add/Edit/Delete Stamps → System generates QR code → Download QR → Attach to stamp paper
```

### Public Verification Flow
```
Scan QR Code → Stamp Details Page → View all information → Print verification
```

## 📱 API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/verify` - Verify JWT token

### Stamps (Admin Only)
- `POST /api/stamps` - Create new stamp
- `GET /api/stamps` - Get all stamps (with optional search)
- `GET /api/stamps/:id` - Get stamp by ID
- `PUT /api/stamps/:id` - Update stamp
- `DELETE /api/stamps/:id` - Delete stamp
- `POST /api/stamps/bulk-import` - Import stamps from CSV

### Stamps (Public)
- `GET /api/stamps/verify/:uid` - Get stamp by unique ID (no auth required)

## 📊 CSV Import Format

Create a CSV file with the following columns:
```
stamp_number,stamp_status,total_paid_amount,challan_number,challan_type,branch_code,payment_reference,payment_date,stamp_amount,stamp_sno,vendor_stamp,stamp_paper_type,challan_amount_paid_by,deed_type,court_fee,district,tehsil,applicant_name,applicant_contact,applicant_cnic,applicant_email,info1_type,info1_name,info1_cnic,info1_contact,info1_use_on_form,info2_type,info2_name,info2_cnic,info2_contact,info2_use_on_form
```

## 🖨️ Print Features

Both admin and public pages are fully print-friendly with optimized layouts for A4 and mobile printing.

## 📱 Mobile Responsiveness

The application is fully responsive and works on:
- Desktop browsers
- Tablets
- Mobile devices (iOS and Android)
- Camera scanning supported on modern mobile browsers

## 🐛 Troubleshooting

### Database issues
- Delete `database/stamps.db` and run `npm run init-db` again

### Port already in use
- Change `PORT` in backend/.env
- Update `REACT_APP_API_URL` in frontend/.env

### CORS errors
- Ensure `FRONTEND_URL` in backend/.env matches your frontend URL

### Camera not working
- Ensure HTTPS (required for camera access in production)
- Check browser permissions for camera access

## 📄 License

MIT

## 👥 Support

For issues or questions, please create an issue in the project repository.
│   │   └── App.js
│   └── package.json
└── README.md
```

## Getting Started

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## Default Admin Credentials
- Username: admin
- Password: admin123

## License
MIT
