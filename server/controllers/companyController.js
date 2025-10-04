const { Company, User } = require('../models');
const currencyService = require('../utils/currencyService');

// @desc    Get company details
// @route   GET /api/companies/:id
// @access  Private
exports.getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Check if user belongs to this company (unless they're requesting their own company)
    if (req.user.company._id.toString() !== company._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this company'
      });
    }

    res.status(200).json({
      success: true,
      data: company
    });

  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get user's company
// @route   GET /api/companies/me
// @access  Private
exports.getMyCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.user.company._id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Get company stats
    const totalEmployees = await User.countDocuments({ company: company._id });
    const activeEmployees = await User.countDocuments({ company: company._id, isActive: true });
    const managers = await User.countDocuments({ company: company._id, role: 'Manager' });
    const admins = await User.countDocuments({ company: company._id, role: 'Admin' });

    res.status(200).json({
      success: true,
      data: {
        company,
        stats: {
          totalEmployees,
          activeEmployees,
          managers,
          admins
        }
      }
    });

  } catch (error) {
    console.error('Get my company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update company
// @route   PUT /api/companies/:id
// @access  Private (Admin only)
exports.updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    // Check if user belongs to this company
    if (req.user.company._id.toString() !== company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this company'
      });
    }

    const allowedUpdates = [
      'name', 'defaultCurrency', 'country', 'countryCode', 'address',
      'contactEmail', 'contactPhone', 'settings'
    ];

    const updates = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedCompany = await Company.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Company updated successfully',
      data: updatedCompany
    });

  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all countries with currencies
// @route   GET /api/companies/countries/all
// @access  Public
exports.getCountries = async (req, res) => {
  try {
    const countries = await currencyService.getCountriesWithCurrencies();

    res.status(200).json({
      success: true,
      count: countries.length,
      data: countries
    });

  } catch (error) {
    console.error('Get countries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch countries',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get currency by country code
// @route   GET /api/companies/countries/:countryCode/currency
// @access  Public
exports.getCurrencyByCountry = async (req, res) => {
  try {
    const currency = await currencyService.getCurrencyByCountry(req.params.countryCode);

    res.status(200).json({
      success: true,
      data: { currency }
    });

  } catch (error) {
    console.error('Get currency by country error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch currency',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = exports;
