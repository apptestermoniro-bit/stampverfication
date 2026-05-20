# Setup Instructions

## Quick Start

### Option 1: Automated Setup (macOS/Linux)
```bash
chmod +x setup.sh
./setup.sh
```

### Option 2: Automated Setup (Windows)
```bash
setup.bat
```

### Option 3: Manual Setup

## Manual Installation Steps

### Prerequisites
- Node.js v14+ ([Download](https://nodejs.org/))
- npm (comes with Node.js) or yarn
- Git (optional)

### Step 1: Clone/Navigate to Project

```bash
cd stamp-verification-system
```

### Step 2: Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Initialize the database (creates SQLite database + default admin user)
npm run init-db

# Start development server (with auto-reload)
npm run dev

# Or for production
npm start
```

Backend will be available at: **http://localhost:5000**

### Step 3: Frontend Setup (in a new terminal)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will be available at: **http://localhost:3000**

## Configuration

### Backend (.env)
Located in `backend/.env`:
```
PORT=5000
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
DATABASE_PATH=./database/stamps.db
```

### Frontend (.env)
Located in `frontend/.env`:
```
REACT_APP_API_URL=http://localhost:5000/api
```

## First Login

1. Open http://localhost:3000 in your browser
2. Click "Go to Verification" or navigate to admin panel
3. Login with default credentials:
   - **Username**: `admin`
   - **Password**: `admin123`

⚠️ **Important**: Change these credentials in production!

## Project Initialization

After setup, the system will have:
- ✅ SQLite database created at `database/stamps.db`
- ✅ Default admin user created
- ✅ All tables created with proper schema
- ✅ Upload directory for CSV imports

## Development Workflow

### Adding a New Stamp (Admin)
1. Login to admin dashboard
2. Click "+ Add New Stamp"
3. Fill in all required fields
4. Click "Save Stamp"
5. QR code is automatically generated

### Verifying a Stamp (Public)
1. Go to http://localhost:3000/verify
2. Either:
   - Scan QR code with camera
   - Or manually enter the Stamp ID (KP-PSW-XXXXX format)
3. View stamp details and print if needed

### Bulk Import Stamps (Admin)
1. Login to admin dashboard
2. Click "📁 Bulk Import"
3. Prepare CSV file with stamp data
4. Upload CSV file
5. System imports and generates QR codes for each stamp

## Stopping the Servers

### Backend
In the backend terminal: Press `Ctrl+C`

### Frontend
In the frontend terminal: Press `Ctrl+C`

## Common Issues

### Port Already in Use

**Backend port 5000 is taken:**
```bash
# Change in backend/.env
PORT=5001

# Also update frontend/.env
REACT_APP_API_URL=http://localhost:5001/api
```

### CORS Errors
Ensure `FRONTEND_URL` in `backend/.env` matches your frontend URL.

### Database Lock
If you get database lock errors:
1. Delete `database/stamps.db`
2. Run `npm run init-db` in backend directory

### Camera Permission Denied
- On production, use HTTPS
- Allow camera access when prompted by browser
- Chrome, Firefox, Safari all support camera scanning

### Module Not Found
```bash
# In the directory with the issue, reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Troubleshooting API Calls

Check browser console (F12) for errors:
- Open DevTools
- Go to Network tab
- Look for failed API requests
- Check the response to see error messages

## Database Backup

SQLite database is stored at: `backend/database/stamps.db`

To backup:
```bash
cp backend/database/stamps.db backend/database/stamps.db.backup
```

## Production Deployment

Before deploying to production:

1. Change JWT secret in `.env`
2. Change admin credentials (or add new admin user)
3. Set `NODE_ENV=production`
4. Use HTTPS
5. Set appropriate `FRONTEND_URL`
6. Build React app: `cd frontend && npm run build`
7. Use a production server (nginx, Apache, etc.)

## Support

For issues:
1. Check error messages in browser console
2. Check server logs in terminal
3. Verify .env variables are set correctly
4. Ensure all dependencies are installed
5. Try clearing browser cache (Ctrl+Shift+Delete)

## Next Steps

1. ✅ Complete initial setup
2. ✅ Login with default credentials
3. ✅ Add a test stamp
4. ✅ Verify the stamp via QR
5. ✅ Try bulk import with CSV
6. ✅ Customize and deploy!

Happy using the Stamp Verification System! 🎉
