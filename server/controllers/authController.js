const jwt = require('jsonwebtoken');
const { User, Company } = require('../models');
const currencyService = require('../utils/currencyService');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// @desc    Register Admin (First time signup - creates Company + Admin)
// @route   POST /api/auth/register/admin
// @access  Public
exports.registerAdmin = async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      companyName,
      country,
      defaultCurrency,
<<<<<<< HEAD
      countryCode,
      managerId,
      department,
=======
>>>>>>> 0a2f64d3 (feat: Complete authentication system with MongoDB integration)
      phone
    } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    if (!companyName) {
      return res.status(400).json({
        success: false,
        message: 'Company name is required for admin registration'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

<<<<<<< HEAD
    let company;

    // If companyId is provided, use existing company
    if (companyId) {
      company = await Company.findById(companyId);
      if (!company) {
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }
    } 
    // If creating new company (usually for first Admin user)
    else if (companyName) {
      // Check if company with same name exists
      const existingCompany = await Company.findOne({ name: companyName });
      if (existingCompany) {
        return res.status(400).json({
          success: false,
          message: 'Company with this name already exists. Please use companyId to join existing company.'
        });
      }

      // Get currency based on country if countryCode is provided
      let companyCurrency = defaultCurrency || 'USD';
      let companyCountry = null;
      
      if (countryCode) {
        try {
          // Fetch currency for the country
          companyCurrency = await currencyService.getCurrencyByCountry(countryCode);
          
          // Get country details
          const countries = await currencyService.getCountriesWithCurrencies();
          const countryData = countries.find(c => c.code === countryCode);
          if (countryData) {
            companyCountry = countryData.name;
          }
        } catch (error) {
          console.error('Error fetching country currency:', error);
          // Continue with default currency if API fails
        }
      }

      company = await Company.create({
        name: companyName,
        defaultCurrency: companyCurrency,
        countryCode: countryCode,
        country: companyCountry,
        settings: {
          requireManagerApproval: true,
          autoApproveThreshold: 0,
          allowMultipleCurrencies: true
        }
      });
    } else {
=======
    // Check if company with same name exists
    const existingCompany = await Company.findOne({ name: companyName });
    if (existingCompany) {
>>>>>>> 0a2f64d3 (feat: Complete authentication system with MongoDB integration)
      return res.status(400).json({
        success: false,
        message: 'Company with this name already exists'
      });
    }

    // Create company with country's currency
    const company = await Company.create({
      name: companyName,
      defaultCurrency: defaultCurrency || 'USD',
      address: {
        country: country
      }
    });

    // Create Admin user
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      firstName,
      lastName,
      role: 'Admin',
      company: company._id,
      phone
    });

    // Generate token
    const token = generateToken(user._id);

    // Return user data without password
    const userData = await User.findById(user._id)
      .select('-password')
      .populate('company', 'name defaultCurrency');

    res.status(201).json({
      success: true,
      message: 'Admin registered successfully. Company created.',
      data: {
        user: userData,
        token
      }
    });

  } catch (error) {
    console.error('Admin registration error:', error);
    
    // Handle mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find user and include password field
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('company', 'name defaultCurrency')
      .populate('manager', 'firstName lastName email');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Your account has been deactivated. Please contact administrator.'
      });
    }

    // Check password
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = Date.now();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Remove password from response
    user.password = undefined;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        token
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('company', 'name defaultCurrency')
      .populate('manager', 'firstName lastName email role');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/updateprofile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const fieldsToUpdate = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      phone: req.body.phone,
      department: req.body.department
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const user = await User.findByIdAndUpdate(
      req.user.id,
      fieldsToUpdate,
      {
        new: true,
        runValidators: true
      }
    ).select('-password')
     .populate('company', 'name defaultCurrency')
     .populate('manager', 'firstName lastName email');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/changepassword
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Generate new token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
      data: { token }
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    // In a stateless JWT system, logout is handled client-side by removing the token
    // But we can still track it server-side if needed
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully. Please remove the token from client side.',
      data: {}
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
