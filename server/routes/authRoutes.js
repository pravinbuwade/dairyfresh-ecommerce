const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const auth = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });
router.post('/register', authLimiter, auth.register);
router.post('/login', authLimiter, auth.login);
router.post('/logout', auth.logout);
router.get('/me', protect, auth.me);
router.put('/profile', protect, auth.updateProfile);
router.put('/change-password', protect, auth.changePassword);
router.post('/forgot-password', authLimiter, auth.forgotPassword);
router.post('/reset-password/:token', authLimiter, auth.resetPassword);
module.exports = router;
