const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Expense must have a submitter']
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: [true, 'Expense must belong to a company']
  },
  title: {
    type: String,
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Expense amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    default: 'USD'
  },
  convertedAmount: {
    type: Number,
    comment: 'Amount converted to company default currency'
  },
  conversionRate: {
    type: Number,
    comment: 'Exchange rate used for conversion'
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Travel', 'Food', 'Office Supplies', 'Equipment', 'Software', 'Marketing', 'Utilities', 'Other'],
    default: 'Other'
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  merchantName: {
    type: String,
    trim: true,
    comment: 'Name of merchant/restaurant extracted from OCR'
  },
  date: {
    type: Date,
    required: [true, 'Expense date is required'],
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'In Review'],
    default: 'Pending'
  },
  approvalHistory: [{
    approver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['Approved', 'Rejected', 'Pending'],
      required: true
    },
    comments: {
      type: String,
      trim: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    step: {
      type: Number,
      comment: 'Approval step number in workflow'
    }
  }],
  receiptUrl: {
    type: String
  },
  receiptFileName: {
    type: String
  },
  receiptUploadedAt: {
    type: Date
  },
  receiptUrls: [{
    type: String
  }],
  ocrData: {
    extractedText: String,
    confidence: Number,
    processedAt: Date,
    wasAutoFilled: {
      type: Boolean,
      default: false
    }
  },
  lineItems: [{
    description: String,
    amount: Number,
    category: String
  }],
  approvalFlow: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ApprovalFlow'
  },
  currentApprovalStep: {
    type: Number,
    default: 0,
    comment: 'Current step in approval workflow'
  },
  requiredApprovers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    step: Number,
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
    }
  }],
  managerApprovalRequired: {
    type: Boolean,
    default: true
  },
  managerApproved: {
    type: Boolean,
    default: false
  },
  rejectionReason: String,
  notes: String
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
expenseSchema.index({ submittedBy: 1, status: 1 });
expenseSchema.index({ company: 1, status: 1 });
expenseSchema.index({ date: -1 });
expenseSchema.index({ createdAt: -1 });

// Virtual for converted amount (if needed)
expenseSchema.virtual('displayAmount').get(function() {
  return `${this.currency} ${this.amount.toFixed(2)}`;
});

// Method to check if expense can be edited
expenseSchema.methods.canEdit = function() {
  return ['Rejected', 'Pending'].includes(this.status);
};

// Method to add approval record
expenseSchema.methods.addApproval = function(approverId, status, comments = '', step = null) {
  this.approvalHistory.push({
    approver: approverId,
    status: status,
    comments: comments,
    step: step
  });
};

// Method to get next pending approvers
expenseSchema.methods.getNextApprovers = function() {
  return this.requiredApprovers.filter(ra => ra.status === 'Pending' && ra.step === this.currentApprovalStep);
};

module.exports = mongoose.model('Expense', expenseSchema);
