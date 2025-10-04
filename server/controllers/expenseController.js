const { Expense, Company, User, ApprovalFlow } = require('../models');
const currencyService = require('../utils/currencyService');
const ocrService = require('../utils/ocrService');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads with disk storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads/receipts');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'receipt-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  }
}).single('receipt');

// Helper for OCR processing with memory buffer
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only images (JPEG, PNG) and PDF files are allowed'));
    }
  }
}).single('receipt');

// Helper function to setup approval workflow for expense
async function setupApprovalWorkflow(expense, user, company) {
  // Get company settings
  const companySettings = company.settings || {};
  
  // Check if manager approval is required
  const requireManagerApproval = companySettings.requireManagerApproval !== false;
  expense.managerApprovalRequired = requireManagerApproval && user.manager;

  // Find applicable approval flow
  let approvalFlow = null;
  const flows = await ApprovalFlow.find({
    company: company._id,
    isActive: true
  });

  // Find matching flow
  for (const flow of flows) {
    if (flow.matchesExpense(expense)) {
      approvalFlow = flow;
      break;
    }
  }

  // If no specific flow, get default
  if (!approvalFlow) {
    approvalFlow = await ApprovalFlow.findOne({
      company: company._id,
      isDefault: true,
      isActive: true
    });
  }

  if (approvalFlow) {
    expense.approvalFlow = approvalFlow._id;
    
    // Setup required approvers based on workflow
    const approvers = approvalFlow.approvers.sort((a, b) => a.step - b.step);
    expense.requiredApprovers = [];

    // Check if manager approval is required from approval flow
    const flowRequiresManager = approvalFlow.isManagerApprover !== false;
    
    // If manager approval required (from flow or company settings), add manager as step 0
    if ((flowRequiresManager || expense.managerApprovalRequired) && user.manager) {
      expense.requiredApprovers.push({
        user: user.manager,
        step: 0,
        status: 'Pending'
      });
      expense.currentApprovalStep = 0;
      expense.managerApprovalRequired = true;
    } else {
      expense.currentApprovalStep = 1;
      expense.managerApprovalRequired = false;
    }

    // Add workflow approvers with adjusted step numbers
    for (const approver of approvers) {
      // If manager approval is first step, shift all other steps by 1
      const stepNumber = expense.managerApprovalRequired ? approver.step + 1 : approver.step;
      expense.requiredApprovers.push({
        user: approver.user,
        step: stepNumber,
        status: 'Pending'
      });
    }
  } else if (expense.managerApprovalRequired && user.manager) {
    // No approval flow, but manager approval required
    expense.requiredApprovers = [{
      user: user.manager,
      step: 0,
      status: 'Pending'
    }];
    expense.currentApprovalStep = 0;
  }

  return expense;
}

// @desc    Process receipt with OCR
// @route   POST /api/expenses/ocr/process
// @access  Private
exports.processReceiptOCR = async (req, res) => {
  memoryUpload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a receipt image'
      });
    }

    try {
      // Process receipt with OCR
      const result = await ocrService.processReceipt(req.file.buffer);

      // Get company default currency
      const company = await Company.findById(req.user.company._id);
      
      // Convert amount to company currency if different
      let convertedAmount = result.expenseData.amount;
      let conversionRate = 1;
      
      if (result.expenseData.amount && result.expenseData.currency !== company.defaultCurrency) {
        convertedAmount = await currencyService.convertCurrency(
          result.expenseData.amount,
          result.expenseData.currency,
          company.defaultCurrency
        );
        conversionRate = await currencyService.getConversionRate(
          result.expenseData.currency,
          company.defaultCurrency
        );
      }

      res.status(200).json({
        success: true,
        message: 'Receipt processed successfully',
        data: {
          ...result.expenseData,
          convertedAmount,
          conversionRate,
          companyCurrency: company.defaultCurrency,
          extractedText: result.extractedText,
          confidence: result.confidence
        }
      });

    } catch (error) {
      console.error('OCR processing error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to process receipt',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });
};

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private (All authenticated users)
exports.createExpense = async (req, res) => {
  try {
    const {
      title,
      description,
      amount,
      currency,
      category,
      date,
      merchantName,
      receiptUrl,
      receiptUrls,
      notes,
      ocrData,
      lineItems
    } = req.body;

    // Validation
    if (!amount || !category || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide amount, category, and description'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    // Get company
    const company = await Company.findById(req.user.company._id);
    const user = await User.findById(req.user.id).populate('manager');

    // Get expense currency or use company default
    const expenseCurrency = currency || company.defaultCurrency || 'USD';

    // Convert amount to company currency (with fallback handling)
    let convertedAmount = amount;
    let conversionRate = 1;

    if (expenseCurrency !== company.defaultCurrency) {
      try {
        convertedAmount = await currencyService.convertCurrency(
          amount,
          expenseCurrency,
          company.defaultCurrency
        );
        conversionRate = await currencyService.getConversionRate(
          expenseCurrency,
          company.defaultCurrency
        );
        console.log(`✅ Currency conversion: ${amount} ${expenseCurrency} = ${convertedAmount} ${company.defaultCurrency} (rate: ${conversionRate})`);
      } catch (error) {
        console.warn(`⚠️  Currency conversion failed, using original amount: ${error.message}`);
        // If conversion fails, use original amount and rate 1
        convertedAmount = amount;
        conversionRate = 1;
      }
    }

    // Create expense
    let expense = new Expense({
      submittedBy: req.user.id,
      company: req.user.company._id,
      title: title || `${category} Expense`,
      description,
      amount,
      currency: expenseCurrency,
      convertedAmount,
      conversionRate,
      category,
      merchantName,
      date: date || Date.now(),
      status: 'Pending',
      receiptUrl,
      receiptUrls: receiptUrls || [],
      notes,
      ocrData,
      lineItems: lineItems || [],
      currentApprovalStep: 0
    });

    // Setup approval workflow
    expense = await setupApprovalWorkflow(expense, user, company);

    // Check auto-approve threshold
    if (company.settings?.autoApproveThreshold && 
        convertedAmount < company.settings.autoApproveThreshold) {
      expense.status = 'Approved';
      expense.notes = (expense.notes || '') + ' [Auto-approved due to amount threshold]';
    }

    await expense.save();

    // Populate expense data for response
    const populatedExpense = await Expense.findById(expense._id)
      .populate('submittedBy', 'firstName lastName email role')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name')
      .populate('requiredApprovers.user', 'firstName lastName email role');

    res.status(201).json({
      success: true,
      message: 'Expense submitted successfully',
      data: populatedExpense
    });

  } catch (error) {
    console.error('Create expense error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating expense',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all expenses
// @route   GET /api/expenses
// @access  Private
exports.getExpenses = async (req, res) => {
  try {
    let query = { company: req.user.company._id };

    // If employee, only show their own expenses
    if (req.user.role === 'Employee') {
      query.submittedBy = req.user.id;
    }

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by submitter (for managers/admins)
    if (req.query.submittedBy && req.user.role !== 'Employee') {
      query.submittedBy = req.query.submittedBy;
    }

    // Filter by date range
    if (req.query.startDate || req.query.endDate) {
      query.date = {};
      if (req.query.startDate) {
        query.date.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.date.$lte = new Date(req.query.endDate);
      }
    }

    // Filter by amount range
    if (req.query.minAmount || req.query.maxAmount) {
      query.amount = {};
      if (req.query.minAmount) {
        query.amount.$gte = parseFloat(req.query.minAmount);
      }
      if (req.query.maxAmount) {
        query.amount.$lte = parseFloat(req.query.maxAmount);
      }
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Execute query
    const expenses = await Expense.find(query)
      .populate('submittedBy', 'firstName lastName email role department')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name')
      .populate('approvalHistory.approver', 'firstName lastName email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const total = await Expense.countDocuments(query);

    res.status(200).json({
      success: true,
      count: expenses.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: expenses
    });

  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching expenses',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
exports.getExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id)
      .populate('submittedBy', 'firstName lastName email role department phone')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name description levels')
      .populate('approvalHistory.approver', 'firstName lastName email role');

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Check access rights
    if (req.user.role === 'Employee' && 
        expense.submittedBy._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this expense'
      });
    }

    // Check company access
    if (expense.company._id.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this expense'
      });
    }

    res.status(200).json({
      success: true,
      data: expense
    });

  } catch (error) {
    console.error('Get expense error:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while fetching expense',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update expense
// @route   PUT /api/expenses/:id
// @access  Private (Owner or Admin)
exports.updateExpense = async (req, res) => {
  try {
    let expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Check if user is the owner or admin
    if (expense.submittedBy.toString() !== req.user.id && 
        req.user.role !== 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this expense'
      });
    }

    // Check if expense can be edited
    if (!expense.canEdit()) {
      return res.status(400).json({
        success: false,
        message: `Cannot edit expense with status: ${expense.status}. Only Rejected expenses can be edited.`
      });
    }

    // Fields that can be updated
    const allowedUpdates = {
      title: req.body.title,
      description: req.body.description,
      amount: req.body.amount,
      currency: req.body.currency,
      category: req.body.category,
      date: req.body.date,
      receiptUrl: req.body.receiptUrl,
      receiptUrls: req.body.receiptUrls,
      notes: req.body.notes
    };

    // Remove undefined fields
    Object.keys(allowedUpdates).forEach(key => 
      allowedUpdates[key] === undefined && delete allowedUpdates[key]
    );

    // Validate amount if provided
    if (allowedUpdates.amount !== undefined && allowedUpdates.amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    // Update expense
    expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { ...allowedUpdates, status: 'Pending' }, // Reset to Pending when updated
      {
        new: true,
        runValidators: true
      }
    ).populate('submittedBy', 'firstName lastName email role')
     .populate('company', 'name defaultCurrency')
     .populate('approvalFlow', 'name');

    res.status(200).json({
      success: true,
      message: 'Expense updated successfully',
      data: expense
    });

  } catch (error) {
    console.error('Update expense error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating expense',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private (Owner or Admin)
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Check if user is the owner or admin
    if (expense.submittedBy.toString() !== req.user.id && 
        req.user.role !== 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this expense'
      });
    }

    // Only allow deletion of Rejected or Pending expenses
    if (!['Pending', 'Rejected'].includes(expense.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete expense with status: ${expense.status}`
      });
    }

    await expense.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Expense deleted successfully',
      data: {}
    });

  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting expense',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get expense statistics
// @route   GET /api/expenses/stats/summary
// @access  Private
exports.getExpenseStats = async (req, res) => {
  try {
    let matchQuery = { company: req.user.company._id };

    // If employee, only their expenses
    if (req.user.role === 'Employee') {
      matchQuery.submittedBy = req.user.id;
    }

    const stats = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    // Get total by category
    const categoryStats = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    // Get monthly stats
    const monthlyStats = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        byStatus: stats,
        byCategory: categoryStats,
        byMonth: monthlyStats
      }
    });

  } catch (error) {
    console.error('Get expense stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get my expenses (for logged in user)
// @route   GET /api/expenses/my/expenses
// @access  Private
exports.getMyExpenses = async (req, res) => {
  try {
    const query = { 
      submittedBy: req.user.id,
      company: req.user.company._id
    };

    // Filter by status if provided
    if (req.query.status) {
      query.status = req.query.status;
    }

    const expenses = await Expense.find(query)
      .populate('submittedBy', 'firstName lastName email')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name')
      .populate('approvalHistory.approver', 'firstName lastName email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses
    });

  } catch (error) {
    console.error('Get my expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching your expenses',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get expenses pending my approval
// @route   GET /api/expenses/pending/approvals
// @access  Private (Manager, Admin)
exports.getPendingApprovals = async (req, res) => {
  try {
    console.log('🔍 Getting pending approvals for user:', {
      userId: req.user.id,
      role: req.user.role,
      companyId: req.user.company._id
    });

    // Build query based on role
    let query = {
      company: req.user.company._id,
      status: { $in: ['Pending', 'In Review'] }
    };

    // For managers, find expenses where:
    // 1. They are in requiredApprovers array with pending status, OR
    // 2. They are the manager of the employee who submitted (legacy/fallback)
    if (req.user.role === 'Manager') {
      const expenses = await Expense.find(query)
        .populate('submittedBy', 'firstName lastName email role department manager')
        .populate('company', 'name defaultCurrency')
        .populate('approvalFlow', 'name')
        .populate('requiredApprovers.user', 'firstName lastName email role')
        .populate('approvalHistory.approver', 'firstName lastName email role')
        .sort({ createdAt: -1 });

      // Filter to find expenses that require this manager's approval
      const pendingForManager = expenses.filter(expense => {
        // Check 1: User is in requiredApprovers with pending status
        const isRequiredApprover = expense.requiredApprovers?.some(
          ra => ra.user?._id?.toString() === req.user.id && ra.status === 'Pending'
        );

        // Check 2: User is the manager of the submitter (fallback for expenses without workflow)
        const isSubmitterManager = 
          expense.submittedBy?.manager?.toString() === req.user.id;

        return isRequiredApprover || (isSubmitterManager && !expense.requiredApprovers?.length);
      });

      console.log('✅ Filtered expenses requiring approval:', {
        totalPending: expenses.length,
        requiresThisManager: pendingForManager.length,
        expenses: pendingForManager.map(e => ({
          id: e._id,
          title: e.title,
          status: e.status,
          submittedBy: `${e.submittedBy?.firstName} ${e.submittedBy?.lastName}`,
          hasRequiredApprovers: !!e.requiredApprovers?.length,
          requiredApproversCount: e.requiredApprovers?.length || 0
        }))
      });

      return res.status(200).json({
        success: true,
        count: pendingForManager.length,
        data: pendingForManager
      });
    }

    // For admins, get all pending expenses with requiredApprovers structure
    const expenses = await Expense.find({
      ...query,
      'requiredApprovers': {
        $elemMatch: {
          user: req.user.id,
          status: 'Pending'
        }
      }
    })
      .populate('submittedBy', 'firstName lastName email role department')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name')
      .populate('requiredApprovers.user', 'firstName lastName email role')
      .populate('approvalHistory.approver', 'firstName lastName email role')
      .sort({ createdAt: -1 });

    console.log('✅ Admin expenses requiring approval:', {
      count: expenses.length
    });

    res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses
    });

  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Approve or Reject expense
// @route   POST /api/expenses/:id/approve
// @route   POST /api/expenses/:id/reject
// @access  Private (Manager, Admin)
exports.approveExpense = async (req, res) => {
  try {
    const { comments } = req.body;
    const action = req.path.includes('reject') ? 'Rejected' : 'Approved';

    const expense = await Expense.findById(req.params.id)
      .populate('submittedBy', 'firstName lastName email')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow')
      .populate('requiredApprovers.user', 'firstName lastName email role');

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Check if expense belongs to same company
    if (expense.company._id.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to approve/reject this expense'
      });
    }

    // Check if expense is pending
    if (!['Pending', 'In Review'].includes(expense.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot ${action.toLowerCase()} expense with status: ${expense.status}`
      });
    }

    // ===== CFO FINAL APPROVAL AUTHORITY =====
    // If user is CFO, they have final approval authority
    if (req.user.role === 'CFO' && action === 'Approved') {
      // Auto-approve all pending approvers
      expense.requiredApprovers.forEach(ra => {
        if (ra.status === 'Pending') {
          ra.status = 'Approved';
        }
      });
      
      // Mark expense as approved
      expense.status = 'Approved';
      
      // Add CFO approval to history
      expense.addApproval(
        req.user.id, 
        'Approved', 
        comments || 'Approved by CFO - Final Approval', 
        999 // CFO approval step (highest priority)
      );
      
      await expense.save();

      const updatedExpense = await Expense.findById(expense._id)
        .populate('submittedBy', 'firstName lastName email role')
        .populate('company', 'name defaultCurrency')
        .populate('approvalFlow', 'name')
        .populate('requiredApprovers.user', 'firstName lastName email role')
        .populate('approvalHistory.approver', 'firstName lastName email role');

      return res.status(200).json({
        success: true,
        message: 'Expense approved by CFO - Final Approval',
        data: updatedExpense
      });
    }

    // If CFO is rejecting, process normally
    if (req.user.role === 'CFO' && action === 'Rejected') {
      expense.status = 'Rejected';
      expense.rejectionReason = comments || 'Rejected by CFO';
      expense.addApproval(req.user.id, 'Rejected', comments, 999);
      await expense.save();

      return res.status(200).json({
        success: true,
        message: 'Expense rejected by CFO',
        data: expense
      });
    }
    // ===== END CFO LOGIC =====

    // Find if user is a required approver
    const approverIndex = expense.requiredApprovers.findIndex(
      ra => ra.user._id.toString() === req.user.id && ra.status === 'Pending'
    );

    if (approverIndex === -1) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to approve this expense or have already approved it'
      });
    }

    const approver = expense.requiredApprovers[approverIndex];

    // Check if it's the current approval step
    if (expense.approvalFlow && expense.approvalFlow.rules?.requireSequential !== false) {
      if (approver.step !== expense.currentApprovalStep) {
        return res.status(400).json({
          success: false,
          message: 'This expense is waiting for approval from a previous step'
        });
      }
    }

    // Update approver status
    expense.requiredApprovers[approverIndex].status = action;

    // Add to approval history
    expense.addApproval(req.user.id, action, comments, approver.step);

    // Check for rejection
    if (action === 'Rejected') {
      expense.status = 'Rejected';
      expense.rejectionReason = comments;
      await expense.save();

      return res.status(200).json({
        success: true,
        message: 'Expense rejected successfully',
        data: expense
      });
    }

    // Determine approval flow type
    const approvalType = expense.approvalFlow?.approvalType || 'sequential';
    const totalApprovers = expense.requiredApprovers.length;
    const approvedCount = expense.requiredApprovers.filter(ra => ra.status === 'Approved').length;

    // ===== APPROVAL FLOW LOGIC =====
    
    // 1. Check for SPECIFIC APPROVER auto-approval (specific or hybrid)
    if ((approvalType === 'specific' || approvalType === 'hybrid') && 
        expense.approvalFlow && 
        expense.approvalFlow.checkAutoApproval(req.user.id)) {
      expense.status = 'Approved';
      expense.requiredApprovers.forEach(ra => {
        if (ra.status === 'Pending') ra.status = 'Approved';
      });
      await expense.save();

      const updatedExpense = await Expense.findById(expense._id)
        .populate('submittedBy', 'firstName lastName email role')
        .populate('company', 'name defaultCurrency')
        .populate('approvalFlow', 'name')
        .populate('requiredApprovers.user', 'firstName lastName email role')
        .populate('approvalHistory.approver', 'firstName lastName email role');

      return res.status(200).json({
        success: true,
        message: 'Expense auto-approved (Specific approver rule)',
        data: updatedExpense
      });
    }

    // 2. Check for PERCENTAGE threshold (percentage or hybrid)
    if ((approvalType === 'percentage' || approvalType === 'hybrid') && 
        expense.approvalFlow?.rules?.percentageRequired) {
      const approvedPercentage = (approvedCount / totalApprovers) * 100;
      const requiredPercentage = expense.approvalFlow.rules.percentageRequired;

      if (approvedPercentage >= requiredPercentage) {
        expense.status = 'Approved';
        // Mark all remaining as approved for record keeping
        expense.requiredApprovers.forEach(ra => {
          if (ra.status === 'Pending') ra.status = 'Approved';
        });
        await expense.save();

        const updatedExpense = await Expense.findById(expense._id)
          .populate('submittedBy', 'firstName lastName email role')
          .populate('company', 'name defaultCurrency')
          .populate('approvalFlow', 'name')
          .populate('requiredApprovers.user', 'firstName lastName email role')
          .populate('approvalHistory.approver', 'firstName lastName email role');

        return res.status(200).json({
          success: true,
          message: `Expense approved (${approvedPercentage.toFixed(0)}% threshold met)`,
          data: updatedExpense
        });
      }
    }

    // 3. SEQUENTIAL approval flow (default)
    if (approvalType === 'sequential') {
      // Check if all approvers in current step have approved
      const currentStepApprovers = expense.requiredApprovers.filter(
        ra => ra.step === expense.currentApprovalStep
      );
      const allCurrentStepApproved = currentStepApprovers.every(ra => ra.status === 'Approved');

      if (allCurrentStepApproved) {
        // Move to next step
        const nextStepApprovers = expense.requiredApprovers.filter(
          ra => ra.step > expense.currentApprovalStep
        );

        if (nextStepApprovers.length === 0) {
          // No more steps, approve expense
          expense.status = 'Approved';
        } else {
          // Move to next step
          const nextStep = Math.min(...nextStepApprovers.map(ra => ra.step));
          expense.currentApprovalStep = nextStep;
          expense.status = 'In Review';
        }
      }
    }

    // 4. For non-sequential flows, check if all required approvers have responded
    if (approvalType !== 'sequential') {
      const allApproved = expense.requiredApprovers.every(ra => ra.status === 'Approved');
      if (allApproved) {
        expense.status = 'Approved';
      }
    }

    await expense.save();

    const updatedExpense = await Expense.findById(expense._id)
      .populate('submittedBy', 'firstName lastName email role')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name')
      .populate('requiredApprovers.user', 'firstName lastName email role')
      .populate('approvalHistory.approver', 'firstName lastName email role');

    res.status(200).json({
      success: true,
      message: `Expense ${action.toLowerCase()} successfully`,
      data: updatedExpense
    });

  } catch (error) {
    console.error('Approve/Reject expense error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Alias for reject
exports.rejectExpense = exports.approveExpense;

// @desc    Get team expenses (for managers)
// @route   GET /api/expenses/team/expenses
// @access  Private (Manager)
exports.getTeamExpenses = async (req, res) => {
  try {
    // Find users who report to this manager
    const teamMembers = await User.find({
      manager: req.user.id,
      company: req.user.company._id
    }).select('_id');

    const teamMemberIds = teamMembers.map(u => u._id);

    const query = {
      submittedBy: { $in: teamMemberIds },
      company: req.user.company._id
    };

    if (req.query.status) {
      query.status = req.query.status;
    }

    const expenses = await Expense.find(query)
      .populate('submittedBy', 'firstName lastName email role department')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name')
      .populate('approvalHistory.approver', 'firstName lastName email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses
    });

  } catch (error) {
    console.error('Get team expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Override/Force approve expense (Admin only)
// @route   POST /api/expenses/:id/override-approve
// @access  Private (Admin only)
exports.overrideApprove = async (req, res) => {
  try {
    const { comments } = req.body;

    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    // Check company
    if (expense.company.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    expense.status = 'Approved';
    expense.requiredApprovers.forEach(ra => {
      if (ra.status === 'Pending') ra.status = 'Approved';
    });
    expense.addApproval(
      req.user.id,
      'Approved',
      comments || 'Admin override approval',
      -1
    );
    expense.notes = (expense.notes || '') + ' [Overridden by Admin]';

    await expense.save();

    const updatedExpense = await Expense.findById(expense._id)
      .populate('submittedBy', 'firstName lastName email role')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name')
      .populate('requiredApprovers.user', 'firstName lastName email role')
      .populate('approvalHistory.approver', 'firstName lastName email role');

    res.status(200).json({
      success: true,
      message: 'Expense approved successfully (Admin override)',
      data: updatedExpense
    });

  } catch (error) {
    console.error('Override approve error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Upload receipt for expense
// @route   POST /api/expenses/:id/receipt
// @access  Private
exports.uploadReceipt = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a receipt file'
      });
    }

    try {
      // Find the expense
      const expense = await Expense.findById(req.params.id);

      if (!expense) {
        return res.status(404).json({
          success: false,
          message: 'Expense not found'
        });
      }

      // Check authorization (only expense owner or admin can upload)
      if (expense.submittedBy.toString() !== req.user.id && req.user.role !== 'Admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to upload receipt for this expense'
        });
      }

      // File is saved to disk by multer, get the path
      const receiptUrl = `/uploads/receipts/${req.file.filename}`;
      
      // Process OCR if it's an image
      let ocrData = null;
      if (['image/jpeg', 'image/jpg', 'image/png'].includes(req.file.mimetype)) {
        try {
          // Read the file for OCR processing
          const fileBuffer = fs.readFileSync(req.file.path);
          ocrData = await ocrService.processReceipt(fileBuffer);
        } catch (ocrError) {
          console.log('OCR processing failed, continuing without OCR data:', ocrError.message);
        }
      }

      // Update expense with receipt URL
      expense.receiptUrl = receiptUrl;
      expense.receiptFileName = req.file.originalname;
      expense.receiptUploadedAt = new Date();
      
      await expense.save();

      res.status(200).json({
        success: true,
        message: 'Receipt uploaded successfully',
        data: {
          url: receiptUrl,
          fileName: req.file.originalname,
          ocrData: ocrData ? ocrData.expenseData : null
        }
      });

    } catch (error) {
      console.error('Upload receipt error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload receipt',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });
};
