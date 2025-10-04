const express = require('express');
const router = express.Router();

// List of valid pages in the application
const validPages = [
  '/',
  '/about',
  '/features',
  '/pricing',
  '/blog',
  '/contact',
  '/faq',
  '/legal/terms',
  '/legal/privacy',
  '/auth/login',
  '/auth/signup',
  '/admin',
  '/admin/users',
  '/admin/expenses',
  '/admin/company',
  '/admin/approval-flows',
  '/manager',
  '/manager/team',
  '/manager/approvals',
  '/employee',
  '/employee/expenses',
  '/employee/submit'
];

// @desc    Validate if a page exists
// @route   GET /api/pages/validate-page
// @access  Public
router.get('/validate-page', (req, res) => {
  try {
    const { path } = req.query;

    if (!path) {
      return res.status(400).json({
        success: false,
        message: 'Path is required'
      });
    }

    const isValid = validPages.includes(path);

    res.status(200).json({
      success: true,
      data: {
        valid: isValid,
        redirect: !isValid ? '/' : undefined
      }
    });

  } catch (error) {
    console.error('Validate page error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @desc    Get all valid pages
// @route   GET /api/pages
// @access  Public
router.get('/', (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        pages: validPages
      }
    });

  } catch (error) {
    console.error('Get pages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
