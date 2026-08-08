const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const { superadminOnly } = require('../middleware/auth');

router.post('/login', authController.login);
router.get('/verify', authMiddleware, authController.verifyToken);
router.put('/change-password', authMiddleware, authController.changePassword);

// Superadmin-only admin management
router.get('/admins',                        authMiddleware, authController.getAdmins);
router.post('/admins',                       authMiddleware, superadminOnly, authController.addAdmin);
router.delete('/admins/:id',                 authMiddleware, superadminOnly, authController.deleteAdmin);
router.put('/admins/:id/reset-password',     authMiddleware, superadminOnly, authController.resetAdminPassword);
router.put('/admins/:id/permissions',        authMiddleware, superadminOnly, authController.updatePermissions);

module.exports = router;
