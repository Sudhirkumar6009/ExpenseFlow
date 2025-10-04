const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    unique: true
  },
  defaultCurrency: {
    type: String,
    required: [true, 'Default currency is required'],
    default: 'USD'
  },
  country: {
    type: String,
    trim: true
  },
  countryCode: {
    type: String,
    trim: true,
    uppercase: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  contactEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  contactPhone: String,
  isActive: {
    type: Boolean,
    default: true
  },
  settings: {
    requireManagerApproval: {
      type: Boolean,
      default: true,
      comment: 'If true, manager must approve before other approvers'
    },
    autoApproveThreshold: {
      type: Number,
      default: 0,
      comment: 'Auto-approve expenses below this amount'
    },
    allowMultipleCurrencies: {
      type: Boolean,
      default: true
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
companySchema.index({ name: 1 });

module.exports = mongoose.model('Company', companySchema);
