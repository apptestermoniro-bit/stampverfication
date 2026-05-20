const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

router.post('/login', authController.login);
router.get('/verify', authMiddleware, authController.verifyToken);
router.put('/change-password', authMiddleware, authController.changePassword);
router.get('/admins', authMiddleware, authController.getAdmins);
router.post('/admins', authMiddleware, authController.addAdmin);
router.delete('/admins/:id', authMiddleware, authController.deleteAdmin);

module.exports = router;
