const { ApprovalFlow, User, Company } = require('../models');

// @desc    Create approval flow
// @route   POST /api/approval-flows
// @access  Private (Admin only)
exports.createApprovalFlow = async (req, res) => {
  try {
    const {
      name,
      description,
      approvers,
      rules,
      isDefault,
      applicableCategories,
      minAmount,
      maxAmount,
      requiredDocuments,
      escalationRules
    } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Please provide approval flow name'
      });
    }

    if (!approvers || approvers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one approver is required'
      });
    }

    // Validate approvers exist and belong to same company
    const approverIds = approvers.map(a => a.user);
    const approverUsers = await User.find({
      _id: { $in: approverIds },
      company: req.user.company._id
    });

    if (approverUsers.length !== approverIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more approvers not found or not in same company'
      });
    }

    // Create approval flow
    const approvalFlow = await ApprovalFlow.create({
      name,
      company: req.user.company._id,
      description,
      approvers,
      rules: rules || {},
      isDefault: isDefault || false,
      applicableCategories: applicableCategories || ['All'],
      minAmount,
      maxAmount,
      requiredDocuments: requiredDocuments || [],
      escalationRules: escalationRules || { enabled: false }
    });

    const populatedFlow = await ApprovalFlow.findById(approvalFlow._id)
      .populate('approvers.user', 'firstName lastName email role')
      .populate('rules.autoApproveUser', 'firstName lastName email')
      .populate('company', 'name');

    res.status(201).json({
      success: true,
      message: 'Approval flow created successfully',
      data: populatedFlow
    });

  } catch (error) {
    console.error('Create approval flow error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all approval flows for company
// @route   GET /api/approval-flows
// @access  Private (Admin, Manager)
exports.getApprovalFlows = async (req, res) => {
  try {
    const query = { company: req.user.company._id };

    if (req.query.isActive !== undefined) {
      query.isActive = req.query.isActive === 'true';
    }

    const approvalFlows = await ApprovalFlow.find(query)
      .populate('approvers.user', 'firstName lastName email role')
      .populate('rules.autoApproveUser', 'firstName lastName email')
      .populate('escalationRules.escalateTo', 'firstName lastName email')
      .sort({ isDefault: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: approvalFlows.length,
      data: approvalFlows
    });

  } catch (error) {
    console.error('Get approval flows error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single approval flow
// @route   GET /api/approval-flows/:id
// @access  Private
exports.getApprovalFlow = async (req, res) => {
  try {
    const approvalFlow = await ApprovalFlow.findById(req.params.id)
      .populate('approvers.user', 'firstName lastName email role department')
      .populate('rules.autoApproveUser', 'firstName lastName email role')
      .populate('escalationRules.escalateTo', 'firstName lastName email role')
      .populate('company', 'name');

    if (!approvalFlow) {
      return res.status(404).json({
        success: false,
        message: 'Approval flow not found'
      });
    }

    // Check if user belongs to same company
    if (approvalFlow.company._id.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this approval flow'
      });
    }

    res.status(200).json({
      success: true,
      data: approvalFlow
    });

  } catch (error) {
    console.error('Get approval flow error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update approval flow
// @route   PUT /api/approval-flows/:id
// @access  Private (Admin only)
exports.updateApprovalFlow = async (req, res) => {
  try {
    const approvalFlow = await ApprovalFlow.findById(req.params.id);

    if (!approvalFlow) {
      return res.status(404).json({
        success: false,
        message: 'Approval flow not found'
      });
    }

    // Check if user belongs to same company
    if (approvalFlow.company.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this approval flow'
      });
    }

    const allowedUpdates = [
      'name', 'description', 'approvers', 'rules', 'isDefault',
      'applicableCategories', 'minAmount', 'maxAmount',
      'requiredDocuments', 'escalationRules', 'isActive'
    ];

    const updates = {};
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Validate approvers if being updated
    if (updates.approvers) {
      const approverIds = updates.approvers.map(a => a.user);
      const approverUsers = await User.find({
        _id: { $in: approverIds },
        company: req.user.company._id
      });

      if (approverUsers.length !== approverIds.length) {
        return res.status(400).json({
          success: false,
          message: 'One or more approvers not found or not in same company'
        });
      }
    }

    const updatedFlow = await ApprovalFlow.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('approvers.user', 'firstName lastName email role')
      .populate('rules.autoApproveUser', 'firstName lastName email')
      .populate('escalationRules.escalateTo', 'firstName lastName email');

    res.status(200).json({
      success: true,
      message: 'Approval flow updated successfully',
      data: updatedFlow
    });

  } catch (error) {
    console.error('Update approval flow error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete approval flow
// @route   DELETE /api/approval-flows/:id
// @access  Private (Admin only)
exports.deleteApprovalFlow = async (req, res) => {
  try {
    const approvalFlow = await ApprovalFlow.findById(req.params.id);

    if (!approvalFlow) {
      return res.status(404).json({
        success: false,
        message: 'Approval flow not found'
      });
    }

    // Check if user belongs to same company
    if (approvalFlow.company.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this approval flow'
      });
    }

    // Soft delete - just mark as inactive
    approvalFlow.isActive = false;
    await approvalFlow.save();

    res.status(200).json({
      success: true,
      message: 'Approval flow deleted successfully',
      data: {}
    });

  } catch (error) {
    console.error('Delete approval flow error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get matching approval flow for an expense
// @route   POST /api/approval-flows/match
// @access  Private
exports.getMatchingFlow = async (req, res) => {
  try {
    const { amount, category } = req.body;

    if (!amount || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide amount and category'
      });
    }

    const flows = await ApprovalFlow.find({
      company: req.user.company._id,
      isActive: true
    })
      .populate('approvers.user', 'firstName lastName email role')
      .populate('rules.autoApproveUser', 'firstName lastName email');

    // Find matching flow
    let matchingFlow = null;
    for (const flow of flows) {
      const mockExpense = { amount, category };
      if (flow.matchesExpense(mockExpense)) {
        matchingFlow = flow;
        break;
      }
    }

    // If no specific flow, get default
    if (!matchingFlow) {
      matchingFlow = flows.find(f => f.isDefault);
    }

    res.status(200).json({
      success: true,
      data: matchingFlow || null
    });

  } catch (error) {
    console.error('Get matching flow error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = exports;
