const express = require('express');
const router = express.Router();
const stampController = require('../controllers/stampController');
const authMiddleware = require('../middleware/auth');
const { requirePermission, superadminOnly } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => { cb(null, uploadDir); },
  filename:    (req, file, cb) => { cb(null, `${Date.now()}-${file.originalname}`); },
});
const upload = multer({ storage });

// ── Public ──
router.get('/verify/:uid', stampController.getStampByUniqueId);
router.get('/qr/:uid', stampController.generateQRCode);

// ── Protected with permission checks ──
router.get('/',    authMiddleware, requirePermission('view_stamp'),   stampController.getAllStamps);
router.get('/:id', authMiddleware, requirePermission('view_stamp'),   stampController.getStampById);
router.post('/',   authMiddleware, requirePermission('add_stamp'),    stampController.createStamp);

// ── ONLY SUPERADMIN CAN EDIT AND DELETE ──
router.put('/:id', authMiddleware, superadminOnly, stampController.updateStamp);
router.delete('/:id', authMiddleware, superadminOnly, stampController.deleteStamp);

router.post('/bulk-import', authMiddleware, requirePermission('bulk_import'), upload.single('file'), stampController.bulkImport);

module.exports = router;
