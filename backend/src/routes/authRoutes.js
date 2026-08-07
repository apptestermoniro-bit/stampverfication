const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const { superadminOnly } = require('../middleware/auth');

router.post('/login', authController.login);
router.get('/verify', authMiddleware, authController.verifyToken);

// Any authenticated user can change their own password
router.put('/change-password', authMiddleware, authController.changePassword);

// Superadmin only: list all admins, create, delete, reset password
router.get('/admins', authMiddleware, authController.getAdmins);
router.post('/admins', authMiddleware, superadminOnly, authController.addAdmin);
router.delete('/admins/:id', authMiddleware, superadminOnly, authController.deleteAdmin);
router.put('/admins/:id/reset-password', authMiddleware, superadminOnly, authController.resetAdminPassword);

module.exports = router;
