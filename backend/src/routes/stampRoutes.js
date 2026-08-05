const express = require('express');
const router = express.Router();
const stampController = require('../controllers/stampController');
const authMiddleware = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const uploadDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => { cb(null, uploadDir); },
  filename: (req, file, cb) => { cb(null, `${Date.now()}-${file.originalname}`); },
});

const upload = multer({ storage });

// ── Public ──
router.get('/verify/:uid', stampController.getStampByUniqueId);

// ── Protected — specific routes BEFORE /:id wildcard ──
router.post('/bulk-import', authMiddleware, upload.single('file'), stampController.bulkImport);
router.post('/', authMiddleware, stampController.createStamp);
router.get('/', authMiddleware, stampController.getAllStamps);

// ── Wildcard /:id must be last ──
router.get('/:id', authMiddleware, stampController.getStampById);
router.put('/:id', authMiddleware, stampController.updateStamp);
router.delete('/:id', authMiddleware, stampController.deleteStamp);

module.exports = router;
