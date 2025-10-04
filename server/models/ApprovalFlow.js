const mongoose = require('mongoose');

const approvalFlowSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Approval flow name is required'],
    trim: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: [true, 'Approval flow must belong to a company']
  },
  description: {
    type: String,
    trim: true
  },
  isManagerApprover: {
    type: Boolean,
    default: true,
    comment: 'If true, expense must be approved by employee manager first (Step 0)'
  },
  approvalType: {
    type: String,
    enum: ['sequential', 'percentage', 'specific', 'hybrid'],
    default: 'sequential',
    comment: 'Type of approval flow: sequential (step by step), percentage (% threshold), specific (one approver auto-approves), hybrid (combination)'
  },
  approvers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    step: {
      type: Number,
      required: true,
      min: 1
    }
  }],
  rules: {
    percentageRequired: {
      type: Number,
      min: 0,
      max: 100,
      default: 100,
      comment: 'Percentage of approvers required for approval'
    },
    autoApproveUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      comment: 'If this specific approver approves, auto-approve the expense'
    },
    requireSequential: {
      type: Boolean,
      default: true,
      comment: 'Whether approvals must follow the step order'
    },
    amountThresholds: [{
      minAmount: Number,
      maxAmount: Number,
      requiredApprovers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }]
    }]
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  applicableCategories: [{
    type: String,
    enum: ['Travel', 'Food', 'Office Supplies', 'Equipment', 'Software', 'Marketing', 'Utilities', 'Other', 'All']
  }],
  minAmount: {
    type: Number,
    default: 0
  },
  maxAmount: {
    type: Number
  },
  requiredDocuments: [{
    type: String,
    enum: ['Receipt', 'Invoice', 'PurchaseOrder', 'Contract', 'Other']
  }],
  escalationRules: {
    enabled: {
      type: Boolean,
      default: false
    },
    escalateAfterHours: {
      type: Number,
      default: 48
    },
    escalateTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  },
  toObject: {
    virtuals: true,
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes
approvalFlowSchema.index({ company: 1, isActive: 1 });
approvalFlowSchema.index({ company: 1, isDefault: 1 });

// Method to check if expense matches flow criteria
approvalFlowSchema.methods.matchesExpense = function(expense) {
  // Check category
  if (this.applicableCategories.length > 0 && 
      !this.applicableCategories.includes('All') &&
      !this.applicableCategories.includes(expense.category)) {
    return false;
  }
  
  // Check amount range
  if (this.minAmount && expense.amount < this.minAmount) {
    return false;
  }
  
  if (this.maxAmount && expense.amount > this.maxAmount) {
    return false;
  }
  
  return true;
};

// Method to get next approver based on step sequence
approvalFlowSchema.methods.getNextApprover = function(currentStep = 0) {
  const sortedApprovers = this.approvers.sort((a, b) => a.step - b.step);
  const nextApprover = sortedApprovers.find(approver => approver.step > currentStep);
  return nextApprover || null;
};

// Method to get approvers for a specific step
approvalFlowSchema.methods.getApproversForStep = function(step) {
  return this.approvers.filter(approver => approver.step === step);
};

// Method to check if approval can be auto-approved
approvalFlowSchema.methods.checkAutoApproval = function(approverId) {
  if (this.rules && this.rules.autoApproveUser) {
    return this.rules.autoApproveUser.toString() === approverId.toString();
  }
  return false;
};

// Method to calculate if percentage threshold is met
approvalFlowSchema.methods.isPercentageThresholdMet = function(approvedCount) {
  const totalApprovers = this.approvers.length;
  const requiredPercentage = this.rules?.percentageRequired || 100;
  const approvedPercentage = (approvedCount / totalApprovers) * 100;
  return approvedPercentage >= requiredPercentage;
};

// Method to check if expense should be auto-approved based on workflow rules
approvalFlowSchema.methods.shouldAutoApprove = function(expense) {
  const approvalHistory = expense.approvalHistory || [];
  const approvedApprovals = approvalHistory.filter(h => h.status === 'Approved');
  
  // Check workflow type
  if (this.approvalType === 'sequential') {
    // Sequential requires all approvers in order
    return false; // Never auto-approve in sequential
  }
  
  if (this.approvalType === 'specific' || this.approvalType === 'hybrid') {
    // Check if specific approver has approved
    if (this.rules && this.rules.autoApproveUser) {
      const specificApproverApproved = approvedApprovals.some(
        h => h.approver.toString() === this.rules.autoApproveUser.toString()
      );
      if (specificApproverApproved) {
        return true;
      }
    }
  }
  
  if (this.approvalType === 'percentage' || this.approvalType === 'hybrid') {
    // Check if percentage threshold is met
    const requiredPercentage = this.rules?.percentageRequired || 100;
    const totalApprovers = this.approvers.length;
    const approvedPercentage = (approvedApprovals.length / totalApprovers) * 100;
    
    if (approvedPercentage >= requiredPercentage) {
      return true;
    }
  }
  
  return false;
};

// Method to get required approvers based on amount thresholds
approvalFlowSchema.methods.getRequiredApproversForAmount = function(amount) {
  if (!this.rules || !this.rules.amountThresholds) {
    return this.approvers.map(a => a.user);
  }
  
  const applicableThreshold = this.rules.amountThresholds.find(threshold => 
    (!threshold.minAmount || amount >= threshold.minAmount) &&
    (!threshold.maxAmount || amount <= threshold.maxAmount)
  );
  
  return applicableThreshold ? applicableThreshold.requiredApprovers : this.approvers.map(a => a.user);
};

// Ensure only one default flow per company
approvalFlowSchema.pre('save', async function(next) {
  if (this.isDefault && this.isModified('isDefault')) {
    await this.constructor.updateMany(
      { company: this.company, _id: { $ne: this._id } },
      { isDefault: false }
    );
  }
  next();
});

module.exports = mongoose.model('ApprovalFlow', approvalFlowSchema);
