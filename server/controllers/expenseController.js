const { Expense, Company, User, ApprovalFlow } = require('../models');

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
      receiptUrl,
      receiptUrls,
      notes
    } = req.body;

    // Validation
    if (!title || !amount || !category || !description) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, amount, category, and description'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0'
      });
    }

    // Get user's company default currency if not provided
    let expenseCurrency = currency;
    if (!expenseCurrency) {
      const company = await Company.findById(req.user.company._id);
      expenseCurrency = company.defaultCurrency;
    }

    // Create expense
    const expense = await Expense.create({
      submittedBy: req.user.id,
      company: req.user.company._id,
      title: title || `${category} Expense`,
      description,
      amount,
      currency: expenseCurrency,
      category,
      date: date || Date.now(),
      status: 'Pending',
      receiptUrl,
      receiptUrls: receiptUrls || [],
      notes,
      currentApprovalLevel: 0
    });

    // Find applicable approval flow
    const approvalFlows = await ApprovalFlow.find({
      company: req.user.company._id,
      isActive: true
    });

    // Find matching flow based on category and amount
    let matchingFlow = null;
    for (const flow of approvalFlows) {
      if (flow.matchesExpense(expense)) {
        matchingFlow = flow;
        break;
      }
    }

    // If no specific flow found, use default flow
    if (!matchingFlow) {
      matchingFlow = await ApprovalFlow.findOne({
        company: req.user.company._id,
        isDefault: true,
        isActive: true
      });
    }

    // Assign approval flow to expense
    if (matchingFlow) {
      expense.approvalFlow = matchingFlow._id;
      await expense.save();
    }

    // Populate expense data for response
    const populatedExpense = await Expense.findById(expense._id)
      .populate('submittedBy', 'firstName lastName email role')
      .populate('company', 'name defaultCurrency')
      .populate('approvalFlow', 'name');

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
