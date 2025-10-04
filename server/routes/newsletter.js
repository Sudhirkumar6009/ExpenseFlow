const express = require('express');
const router = express.Router();
const {
  subscribeNewsletter,
  unsubscribeNewsletter,
  getSubscribers
} = require('../controllers/newsletterController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.post('/subscribe', subscribeNewsletter);
router.post('/unsubscribe', unsubscribeNewsletter);

// Protected routes (Admin only)
router.get('/subscribers', protect, authorize('Admin'), getSubscribers);

module.exports = router;
