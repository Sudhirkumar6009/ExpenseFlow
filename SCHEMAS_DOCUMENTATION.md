# MERN Expense Management Application - Schemas Documentation

## Project Structure Tree

```
Expense-Management-Odoo/
│
├── package.json                         # Root package.json for concurrently running client & server
├── README.md                            # Project documentation
├── PROJECT_STRUCTURE.md                 # Detailed structure documentation
├── SCHEMAS_DOCUMENTATION.md             # This file - Complete schemas documentation
├── .gitignore                          # Git ignore file
│
├── server/                             # Backend (Node.js + Express + MongoDB)
│   ├── app.js                          # Main application entry point
│   ├── package.json                    # Server dependencies
│   ├── .env.example                    # Environment variables template
│   ├── .env                            # Environment variables (create this file)
│   │
│   ├── config/                         # Configuration files
│   │   ├── database.js                 # MongoDB connection configuration
│   │   └── constants.js                # Application constants
│   │
│   ├── models/                         # Mongoose models (Database Schemas)
│   │   ├── index.js                    # Export all models
│   │   ├── Company.js                  # ✅ Company Schema
│   │   ├── User.js                     # ✅ User Schema (Admin, Manager, Employee)
│   │   ├── Expense.js                  # ✅ Expense Schema with approval history
│   │   └── ApprovalFlow.js             # ✅ Multi-level Approval Flow Schema
│   │
│   ├── controllers/                    # Route controllers (Business logic)
│   │   ├── companyController.js        # Company CRUD operations
│   │   ├── userController.js           # User management & authentication
│   │   ├── expenseController.js        # Expense operations
│   │   └── approvalController.js       # Approval workflow logic
│   │
│   ├── routes/                         # API routes
│   │   ├── companies.js                # Company API routes
│   │   ├── users.js                    # User/Auth API routes
│   │   ├── expenses.js                 # Expense API routes
│   │   └── approvalFlows.js            # Approval flow API routes
│   │
│   ├── middleware/                     # Custom middleware
│   │   ├── auth.js                     # JWT authentication middleware
│   │   ├── authorize.js                # Role-based authorization
│   │   ├── errorHandler.js             # Global error handling
│   │   └── validation.js               # Request validation middleware
│   │
│   └── utils/                          # Utility functions
│       ├── emailService.js             # Email notifications
│       ├── currencyConverter.js        # Currency conversion utilities
│       └── approvalEngine.js           # Approval flow processing engine
│
├── client/                             # Frontend (React)
│   ├── package.json                    # Client dependencies
│   ├── public/                         # Public static assets
│   │   ├── index.html                  # HTML template
│   │   ├── favicon.ico                 # Favicon
│   │   └── manifest.json               # PWA manifest
│   │
│   └── src/                            # React source code
│       ├── App.js                      # Main App component
│       ├── index.js                    # React entry point
│       ├── App.css                     # Global styles
│       │
│       ├── components/                 # Reusable UI components
│       │   ├── common/                 # Common components
│       │   │   ├── Navbar.js           # Navigation bar
│       │   │   ├── Sidebar.js          # Sidebar navigation
│       │   │   ├── LoadingSpinner.js   # Loading indicator
│       │   │   └── ErrorMessage.js     # Error display
│       │   │
│       │   ├── expense/                # Expense-related components
│       │   │   ├── ExpenseCard.js      # Expense display card
│       │   │   ├── ExpenseForm.js      # Create/edit expense form
│       │   │   ├── ExpenseList.js      # Expense list view
│       │   │   └── FileUpload.js       # Receipt upload component
│       │   │
│       │   ├── approval/               # Approval-related components
│       │   │   ├── ApprovalFlow.js     # Approval flow visualization
│       │   │   ├── ApprovalSteps.js    # Step-by-step approval display
│       │   │   └── ApprovalButton.js   # Approve/Reject buttons
│       │   │
│       │   └── user/                   # User-related components
│       │       ├── UserCard.js         # User profile card
│       │       └── UserSelector.js     # User selection dropdown
│       │
│       ├── pages/                      # Page components (Routes)
│       │   ├── Dashboard.js            # Main dashboard
│       │   ├── Login.js                # Login page
│       │   ├── Register.js             # User registration
│       │   ├── ExpenseList.js          # List all expenses
│       │   ├── ExpenseDetails.js       # Expense details view
│       │   ├── CreateExpense.js        # Create new expense
│       │   ├── ApprovalQueue.js        # Pending approvals for managers
│       │   ├── CompanySettings.js      # Company configuration (Admin)
│       │   └── UserManagement.js       # User CRUD for admins
│       │
│       ├── services/                   # API service layer
│       │   ├── api.js                  # Axios instance configuration
│       │   ├── authService.js          # Authentication API calls
│       │   ├── expenseService.js       # Expense API calls
│       │   ├── userService.js          # User API calls
│       │   └── approvalService.js      # Approval API calls
│       │
│       ├── context/                    # React Context API (State Management)
│       │   ├── AuthContext.js          # Authentication state
│       │   ├── ExpenseContext.js       # Expense state management
│       │   └── ThemeContext.js         # Theme/UI state
│       │
│       └── utils/                      # Utility functions
│           ├── formatters.js           # Date, currency formatters
│           ├── validators.js           # Form validation helpers
│           └── constants.js            # Frontend constants
│
└── docs/                               # Additional Documentation
    ├── API.md                          # API endpoints documentation
    ├── MODELS.md                       # Database schema documentation
    ├── DEPLOYMENT.md                   # Deployment guide
    └── CONTRIBUTING.md                 # Contribution guidelines
```

---

## Mongoose Schemas

### 1. Company Schema (`server/models/Company.js`)

```javascript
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
    enum: ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'],
    default: 'USD'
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
  }
}, {
  timestamps: true
});

// Indexes
companySchema.index({ name: 1 });

module.exports = mongoose.model('Company', companySchema);
```

**Key Features:**
- `name`: Unique company identifier
- `defaultCurrency`: Default currency set upon company creation
- `address`: Optional company address information
- `timestamps`: Automatic createdAt and updatedAt fields

---

### 2. User Schema (`server/models/User.js`)

```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['Admin', 'Manager', 'Employee'],
    default: 'Employee',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: [true, 'User must belong to a company']
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  firstName: {
    type: String,
    trim: true
  },
  lastName: {
    type: String,
    trim: true
  },
  department: {
    type: String,
    trim: true
  },
  employeeId: {
    type: String,
    unique: true,
    sparse: true
  },
  phone: String,
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date
}, {
  timestamps: true
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ company: 1, role: 1 });
userSchema.index({ manager: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Ensure a user cannot be their own manager
userSchema.pre('save', function(next) {
  if (this.manager && this.manager.toString() === this._id.toString()) {
    return next(new Error('A user cannot be their own manager'));
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
```

**Key Features:**
- `email`: Unique login credential with validation
- `password`: Hashed password (auto-hashed on save)
- `role`: Enum with 'Admin', 'Manager', 'Employee'
- `company`: Reference to Company model (required)
- `manager`: Reference to another User (direct manager)
- Password comparison method for authentication
- Validation to prevent self-management

---

### 3. Expense Schema (`server/models/Expense.js`)

```javascript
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
```

**Key Features:**
- `submittedBy`: Reference to User who submitted the expense
- `company`: Reference to Company (required)
- `amount`: Numerical expense value
- `currency`: Can differ from company's default currency
- `category`: Predefined expense categories
- `description`: Text description of the expense
- `date`: Date the expense was incurred
- `status`: 'Pending', 'Approved', or 'Rejected'
- `approvalHistory`: Array tracking all approval actions with approver ID, status, and comments
- Helper methods for editing and adding approvals

---

### 4. ApprovalFlow Schema (`server/models/ApprovalFlow.js`)

```javascript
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
  timestamps: true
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
```

**Key Features:**
- `name`: Name identifier for the approval flow (e.g., "Standard Expense Flow")
- `company`: Reference to Company this flow belongs to
- `approvers`: Ordered array of objects with `user` (ObjectId) and `step` (sequence number) for multi-level approvals
- `rules`: Comprehensive conditional logic object containing:
  - `percentageRequired`: Percentage of approvers needed (0-100)
  - `autoApproveUser`: Specific user who can auto-approve
  - `requireSequential`: Whether approvals must follow step order
  - `amountThresholds`: Different approvers based on expense amount
- Helper methods for:
  - Getting next approver in sequence
  - Checking auto-approval conditions
  - Percentage threshold calculations
  - Amount-based approver selection

---

## Model Relationships

```
Company (1) ─────┬─── (Many) Users
                 └─── (Many) Expenses
                 └─── (Many) ApprovalFlows

User (1) ────────┬─── (Many) Submitted Expenses
                 ├─── (Many) Managed Users (as manager)
                 └─── (Many) Approval History Records

Expense (1) ─────┬─── (1) ApprovalFlow
                 ├─── (1) Submitter (User)
                 └─── (Many) Approval History Records

ApprovalFlow (1) ── (Many) Expenses
```

---

## Database Indexes

### User Model
- `email` (unique)
- `company + role` (compound)
- `manager`

### Expense Model
- `submittedBy + status` (compound)
- `company + status` (compound)
- `date` (descending)
- `createdAt` (descending)

### ApprovalFlow Model
- `company + isActive` (compound)
- `company + isDefault` (compound)

### Company Model
- `name` (unique)

---

## Usage Examples

### Creating a Company
```javascript
const company = await Company.create({
  name: 'Acme Corporation',
  defaultCurrency: 'USD',
  contactEmail: 'admin@acme.com'
});
```

### Creating a User
```javascript
const user = await User.create({
  email: 'john.doe@acme.com',
  password: 'securePassword123',
  role: 'Employee',
  company: companyId,
  manager: managerId,
  firstName: 'John',
  lastName: 'Doe'
});
```

### Creating an Expense
```javascript
const expense = await Expense.create({
  submittedBy: userId,
  company: companyId,
  amount: 250.50,
  currency: 'USD',
  category: 'Travel',
  description: 'Flight to NYC for client meeting',
  date: new Date('2025-10-01')
});
```

### Creating an Approval Flow
```javascript
const approvalFlow = await ApprovalFlow.create({
  name: 'Standard Travel Approval',
  company: companyId,
  approvers: [
    { user: managerId, step: 1 },
    { user: financeManagerId, step: 2 },
    { user: cfoId, step: 3 }
  ],
  rules: {
    percentageRequired: 100,
    requireSequential: true,
    autoApproveUser: cfoId,
    amountThresholds: [
      {
        minAmount: 0,
        maxAmount: 500,
        requiredApprovers: [managerId]
      },
      {
        minAmount: 500,
        maxAmount: 5000,
        requiredApprovers: [managerId, financeManagerId]
      }
    ]
  },
  applicableCategories: ['Travel']
});
```

---

## Environment Setup

### Required Environment Variables (`.env`)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expense-management
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
```

### Required NPM Packages
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.5.0",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "express-validator": "^7.0.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

---

## Getting Started

### 1. Install Server Dependencies
```bash
cd server
npm install
```

### 2. Set up Environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI
```

### 3. Start MongoDB
```bash
# Make sure MongoDB is running
mongod
```

### 4. Start Server
```bash
npm run dev
```

### 5. Install Client Dependencies (when ready)
```bash
cd client
npm install
npm start
```

---

## Next Steps for Implementation

1. **Authentication Routes**: Implement JWT-based authentication
2. **Expense Routes**: CRUD operations for expenses
3. **Approval Logic**: Implement the approval workflow engine
4. **Email Notifications**: Set up email service for approvals
5. **File Upload**: Implement receipt upload functionality
6. **Currency Conversion**: Add currency conversion utilities
7. **Frontend Components**: Build React components for UI
8. **Testing**: Write unit and integration tests

---

## License
ISC

## Author
Het Patel
