const { User, Expense, ApprovalFlow, Company } = require('../models');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    const { userId, role } = req.query;
    const user = req.user;

    // Validate user
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Validate user has company
    if (!user.company || !user.company._id) {
      return res.status(400).json({
        success: false,
        message: 'User has no associated company'
      });
    }

    // Determine effective user ID (use provided userId or fallback to authenticated user)
    const effectiveUserId = (userId && userId !== 'undefined') ? userId : user._id;

    let stats = {
      totalExpenses: 0,
      pendingExpenses: 0,
      approvedExpenses: 0,
      rejectedExpenses: 0,
      totalAmount: 0,
      pendingAmount: 0,
      approvedAmount: 0,
      rejectedAmount: 0,
      recentExpenses: [],
      pendingApprovals: [],
      teamStats: null,
      companyStats: null
    };

    // Base query for expenses
    let expenseQuery = { company: user.company._id };

    if (role === 'Employee') {
      // Employee sees only their expenses
      expenseQuery.employee = effectiveUserId;
      
      const expenses = await Expense.find(expenseQuery)
        .populate('employee', 'firstName lastName email')
        .populate('company', 'name defaultCurrency')
        .sort({ createdAt: -1 })
        .limit(10);

      stats.totalExpenses = await Expense.countDocuments(expenseQuery);
      stats.pendingExpenses = await Expense.countDocuments({ ...expenseQuery, status: 'Pending' });
      stats.approvedExpenses = await Expense.countDocuments({ ...expenseQuery, status: 'Approved' });
      stats.rejectedExpenses = await Expense.countDocuments({ ...expenseQuery, status: 'Rejected' });

      // Calculate amounts
      const amounts = await Expense.aggregate([
        { $match: expenseQuery },
        {
          $group: {
            _id: '$status',
            total: { $sum: '$amount' }
          }
        }
      ]);

      amounts.forEach(item => {
        if (item._id === 'Pending') stats.pendingAmount = item.total;
        if (item._id === 'Approved') stats.approvedAmount = item.total;
        if (item._id === 'Rejected') stats.rejectedAmount = item.total;
      });

      stats.totalAmount = stats.pendingAmount + stats.approvedAmount + stats.rejectedAmount;
      stats.recentExpenses = expenses;

    } else if (role === 'Manager') {
      // Manager sees team expenses and pending approvals
      const teamMembers = await User.find({ 
        manager: effectiveUserId,
        company: user.company._id 
      }).select('_id');
      
      const teamMemberIds = teamMembers.map(m => m._id);

      // Team expenses
      const teamExpenseQuery = { 
        employee: { $in: teamMemberIds },
        company: user.company._id 
      };

      stats.totalExpenses = await Expense.countDocuments(teamExpenseQuery);
      stats.pendingExpenses = await Expense.countDocuments({ ...teamExpenseQuery, status: 'Pending' });
      stats.approvedExpenses = await Expense.countDocuments({ ...teamExpenseQuery, status: 'Approved' });
      stats.rejectedExpenses = await Expense.countDocuments({ ...teamExpenseQuery, status: 'Rejected' });

      // Get pending approvals for this manager
      // Find expenses where this manager is a required approver with Pending status
      const pendingApprovals = await Expense.find({
        company: user.company._id,
        status: 'Pending',
        'requiredApprovers': {
          $elemMatch: {
            user: effectiveUserId,
            status: 'Pending'
          }
        }
      })
        .populate('employee', 'firstName lastName email')
        .populate('submittedBy', 'firstName lastName email')
        .populate('company', 'name defaultCurrency')
        .sort({ createdAt: -1 })
        .limit(10);

      stats.pendingApprovals = pendingApprovals;

      // Recent team expenses
      const recentExpenses = await Expense.find(teamExpenseQuery)
        .populate('employee', 'firstName lastName email')
        .populate('company', 'name defaultCurrency')
        .sort({ createdAt: -1 })
        .limit(10);

      stats.recentExpenses = recentExpenses;

      // Calculate amounts
      const amounts = await Expense.aggregate([
        { $match: teamExpenseQuery },
        {
          $group: {
            _id: '$status',
            total: { $sum: '$amount' }
          }
        }
      ]);

      amounts.forEach(item => {
        if (item._id === 'Pending') stats.pendingAmount = item.total;
        if (item._id === 'Approved') stats.approvedAmount = item.total;
        if (item._id === 'Rejected') stats.rejectedAmount = item.total;
      });

      stats.totalAmount = stats.pendingAmount + stats.approvedAmount + stats.rejectedAmount;

      // Get manager's own expenses
      const myExpensesCount = await Expense.countDocuments({
        employee: effectiveUserId,
        company: user.company._id
      });

      stats.myExpenses = myExpensesCount;

      stats.teamStats = {
        totalMembers: teamMemberIds.length,
        totalExpenses: stats.totalExpenses,
        pendingApprovals: pendingApprovals.length
      };

    } else if (role === 'Admin') {
      // Admin sees all company expenses
      const companyExpenseQuery = { company: user.company._id };

      stats.totalExpenses = await Expense.countDocuments(companyExpenseQuery);
      stats.pendingExpenses = await Expense.countDocuments({ ...companyExpenseQuery, status: 'Pending' });
      stats.approvedExpenses = await Expense.countDocuments({ ...companyExpenseQuery, status: 'Approved' });
      stats.rejectedExpenses = await Expense.countDocuments({ ...companyExpenseQuery, status: 'Rejected' });

      // Recent expenses
      const recentExpenses = await Expense.find(companyExpenseQuery)
        .populate('employee', 'firstName lastName email')
        .populate('company', 'name defaultCurrency')
        .sort({ createdAt: -1 })
        .limit(10);

      stats.recentExpenses = recentExpenses;

      // Get all users count
      const totalUsers = await User.countDocuments({ company: user.company._id });
      const totalManagers = await User.countDocuments({ company: user.company._id, role: 'Manager' });
      const totalEmployees = await User.countDocuments({ company: user.company._id, role: 'Employee' });
      const totalFlows = await ApprovalFlow.countDocuments({ company: user.company._id });

      // Calculate amounts
      const amounts = await Expense.aggregate([
        { $match: companyExpenseQuery },
        {
          $group: {
            _id: '$status',
            total: { $sum: '$amount' }
          }
        }
      ]);

      amounts.forEach(item => {
        if (item._id === 'Pending') stats.pendingAmount = item.total;
        if (item._id === 'Approved') stats.approvedAmount = item.total;
        if (item._id === 'Rejected') stats.rejectedAmount = item.total;
      });

      stats.totalAmount = stats.pendingAmount + stats.approvedAmount + stats.rejectedAmount;

      stats.companyStats = {
        totalUsers,
        totalManagers,
        totalEmployees,
        totalFlows,
        totalExpenses: stats.totalExpenses
      };
    }

    res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
