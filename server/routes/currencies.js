const express = require('express');
const router = express.Router();
const {
  getAllCurrencies,
  getExchangeRates,
  convertCurrency,
  getConversionRate
} = require('../controllers/currencyController');

// All routes are public (no authentication required for currency data)
router.get('/', getAllCurrencies);
router.get('/rates/:baseCurrency', getExchangeRates);
router.post('/convert', convertCurrency);
router.get('/rate/:from/:to', getConversionRate);

module.exports = router;
