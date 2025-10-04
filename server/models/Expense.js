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
    enum: ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD', 'CNY', 'CHF'],
    default: 'USD'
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
  date: {
    type: Date,
    required: [true, 'Expense date is required'],
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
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
    }
  }],
  receiptUrl: {
    type: String
  },
  receiptUrls: [{
    type: String
  }],
  approvalFlow: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ApprovalFlow'
  },
  currentApprovalLevel: {
    type: Number,
    default: 0
  },
  rejectionReason: String,
  notes: String
}, {
  timestamps: true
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
  return ['Rejected'].includes(this.status);
};

// Method to add approval record
expenseSchema.methods.addApproval = function(approverId, status, comments = '') {
  this.approvalHistory.push({
    approver: approverId,
    status: status,
    comments: comments
  });
  
  if (status === 'Approved' || status === 'Rejected') {
    this.status = status;
  }
};

module.exports = mongoose.model('Expense', expenseSchema);
