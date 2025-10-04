const express = require('express');
const router = express.Router();
const {
  getCompany,
  getMyCompany,
  updateCompany,
  getCountries,
  getCurrencyByCountry
} = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/countries/all', getCountries);
router.get('/countries/:countryCode/currency', getCurrencyByCountry);

// Protected routes
router.get('/me', protect, getMyCompany);
router.route('/:id')
  .get(protect, getCompany)
  .put(protect, authorize('Admin'), updateCompany);

module.exports = router;
