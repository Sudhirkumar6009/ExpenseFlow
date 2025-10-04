const currencyService = require('../utils/currencyService');

// @desc    Get all supported currencies
// @route   GET /api/currencies
// @access  Public
exports.getAllCurrencies = async (req, res) => {
  try {
    const currencies = await currencyService.getAllCurrencies();

    res.status(200).json({
      success: true,
      count: currencies.length,
      data: currencies
    });

  } catch (error) {
    console.error('Get currencies error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch currencies',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get exchange rates for a base currency
// @route   GET /api/currencies/rates/:baseCurrency
// @access  Public
exports.getExchangeRates = async (req, res) => {
  try {
    const { baseCurrency } = req.params;
    const rates = await currencyService.getExchangeRates(baseCurrency);

    res.status(200).json({
      success: true,
      data: rates
    });

  } catch (error) {
    console.error('Get exchange rates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch exchange rates',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Convert currency
// @route   POST /api/currencies/convert
// @access  Public
exports.convertCurrency = async (req, res) => {
  try {
    const { amount, fromCurrency, toCurrency } = req.body;

    if (!amount || !fromCurrency || !toCurrency) {
      return res.status(400).json({
        success: false,
        message: 'Please provide amount, fromCurrency, and toCurrency'
      });
    }

    const convertedAmount = await currencyService.convertCurrency(
      parseFloat(amount),
      fromCurrency,
      toCurrency
    );

    const rate = await currencyService.getConversionRate(fromCurrency, toCurrency);

    res.status(200).json({
      success: true,
      data: {
        originalAmount: parseFloat(amount),
        fromCurrency,
        toCurrency,
        convertedAmount,
        rate
      }
    });

  } catch (error) {
    console.error('Convert currency error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to convert currency',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get conversion rate between two currencies
// @route   GET /api/currencies/rate/:from/:to
// @access  Public
exports.getConversionRate = async (req, res) => {
  try {
    const { from, to } = req.params;

    const rate = await currencyService.getConversionRate(from, to);

    res.status(200).json({
      success: true,
      data: {
        from,
        to,
        rate
      }
    });

  } catch (error) {
    console.error('Get conversion rate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get conversion rate',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = exports;
