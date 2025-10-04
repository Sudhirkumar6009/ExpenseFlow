const express = require('express');
const router = express.Router();
const { Expense } = require('../models');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @desc    Get pending approvals for current user
// @route   GET /api/approvals/pending
// @access  Private (Manager, Admin)
router.get('/pending', authorize('Manager', 'Admin'), async (req, res) => {
  try {
    const { approverId } = req.query;
    const approverUserId = approverId || req.user.id;

    // Find expenses where this user is in the approval flow and hasn't approved yet
    const pendingExpenses = await Expense.find({
      company: req.user.company._id,
      status: 'Pending',
      'approvalHistory.approverId': approverUserId,
      'approvalHistory.status': 'Pending'
    })
      .populate('employee', 'firstName lastName email')
      .populate('company', 'name defaultCurrency')
      .populate('approvalHistory.approverId', 'firstName lastName email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: pendingExpenses.length,
      data: pendingExpenses
    });

  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;
