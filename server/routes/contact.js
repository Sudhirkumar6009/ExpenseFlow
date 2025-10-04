const express = require('express');
const router = express.Router();
const {
  submitContactForm,
  getContactSubmissions,
  updateContactSubmission
} = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.post('/submit', submitContactForm);

// Protected routes (Admin only)
router.get('/submissions', protect, authorize('Admin'), getContactSubmissions);
router.put('/submissions/:id', protect, authorize('Admin'), updateContactSubmission);

module.exports = router;
