# Expense Management System - Project Structure

## Complete Directory Tree

```
Expense-Management-Odoo/
│
├── package.json                         # Root package.json
├── README.md                            # Project documentation
├── .gitignore                          # Git ignore file
│
├── server/                             # Backend (Node.js + Express + MongoDB)
│   ├── app.js                          # Main application entry point
│   ├── package.json                    # Server dependencies
│   ├── .env.example                    # Environment variables template
│   │
│   ├── config/                         # Configuration files
│   │   ├── database.js                 # Database connection config
│   │   └── constants.js                # Application constants
│   │
│   ├── models/                         # Mongoose models
│   │   ├── index.js                    # Export all models
│   │   ├── Company.js                  # Company model
│   │   ├── User.js                     # User model (Admin, Manager, Employee)
│   │   ├── Expense.js                  # Expense model
│   │   └── ApprovalFlow.js             # Multi-level approval flow model
│   │
│   ├── controllers/                    # Route controllers
│   │   ├── companyController.js        # Company CRUD operations
│   │   ├── userController.js           # User management & authentication
│   │   ├── expenseController.js        # Expense operations
│   │   └── approvalController.js       # Approval workflow logic
│   │
│   ├── routes/                         # API routes
│   │   ├── companies.js                # Company routes
│   │   ├── users.js                    # User routes
│   │   ├── expenses.js                 # Expense routes
│   │   └── approvalFlows.js            # Approval flow routes
│   │
│   ├── middleware/                     # Custom middleware
│   │   ├── auth.js                     # Authentication middleware
│   │   ├── authorize.js                # Role-based authorization
│   │   ├── errorHandler.js             # Error handling middleware
│   │   └── validation.js               # Request validation middleware
│   │
│   └── utils/                          # Utility functions
│       ├── emailService.js             # Email notifications
│       ├── currencyConverter.js        # Currency conversion utilities
│       └── approvalEngine.js           # Approval flow processing engine
│
├── client/                             # Frontend (React)
│   ├── package.json                    # Client dependencies
│   ├── public/                         # Public assets
│   │   ├── index.html
│   │   └── favicon.ico
│   │
│   └── src/                            # React source code
│       ├── App.js                      # Main App component
│       ├── index.js                    # React entry point
│       ├── App.css                     # Global styles
│       │
│       ├── components/                 # Reusable components
│       │   ├── Navbar.js               # Navigation bar
│       │   ├── Sidebar.js              # Sidebar navigation
│       │   ├── ExpenseCard.js          # Expense display card
│       │   ├── ExpenseForm.js          # Create/edit expense form
│       │   ├── ApprovalFlow.js         # Approval flow visualization
│       │   ├── FileUpload.js           # Receipt upload component
│       │   └── UserSelector.js         # User selection dropdown
│       │
│       ├── pages/                      # Page components
│       │   ├── Dashboard.js            # Main dashboard
│       │   ├── Login.js                # Login page
│       │   ├── Register.js             # User registration
│       │   ├── ExpenseList.js          # List all expenses
│       │   ├── ExpenseDetails.js       # Expense details view
│       │   ├── CreateExpense.js        # Create new expense
│       │   ├── ApprovalQueue.js        # Pending approvals for managers
│       │   ├── CompanySettings.js      # Company configuration
│       │   └── UserManagement.js       # User CRUD for admins
│       │
│       ├── services/                   # API service layer
│       │   ├── api.js                  # Axios instance configuration
│       │   ├── authService.js          # Authentication API calls
│       │   ├── expenseService.js       # Expense API calls
│       │   ├── userService.js          # User API calls
│       │   └── approvalService.js      # Approval API calls
│       │
│       ├── context/                    # React Context API
│       │   ├── AuthContext.js          # Authentication state
│       │   └── ExpenseContext.js       # Expense state management
│       │
│       └── utils/                      # Utility functions
│           ├── formatters.js           # Date, currency formatters
│           ├── validators.js           # Form validation helpers
│           └── constants.js            # Frontend constants
│
└── docs/                               # Documentation
    ├── API.md                          # API documentation
    ├── MODELS.md                       # Database schema documentation
    └── DEPLOYMENT.md                   # Deployment guide
```

## Key Features Implementation

### 1. Multi-Level Approval Flow
- Sequential approval levels
- Conditional approvals based on:
  - Amount thresholds
  - Percentage of budget
  - Category-based rules
  - Role-based routing

### 2. Role-Based Access Control
- **Admin**: Full system access
- **Manager**: Approve expenses, manage team
- **Employee**: Submit and track expenses

### 3. Expense Management
- Submit expenses with receipts
- Track approval status
- Multi-currency support
- Real-time notifications

### 4. Company Management
- Multi-company support
- Default currency settings
- Company-specific approval flows

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express-validator

### Frontend
- **Library**: React.js
- **State Management**: Context API / Redux
- **HTTP Client**: Axios
- **Routing**: React Router
- **UI Framework**: Material-UI / Tailwind CSS

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. Install server dependencies:
```bash
cd server
npm install
```

2. Install client dependencies:
```bash
cd client
npm install
```

3. Configure environment variables:
```bash
cd server
cp .env.example .env
# Edit .env with your configuration
```

4. Start development servers:
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start
```

## API Endpoints (Planned)

### Authentication
- POST `/api/users/register` - Register new user
- POST `/api/users/login` - Login user
- GET `/api/users/me` - Get current user

### Expenses
- GET `/api/expenses` - Get all expenses
- POST `/api/expenses` - Create expense
- GET `/api/expenses/:id` - Get expense by ID
- PUT `/api/expenses/:id` - Update expense
- DELETE `/api/expenses/:id` - Delete expense
- POST `/api/expenses/:id/submit` - Submit for approval

### Approvals
- GET `/api/approvals/pending` - Get pending approvals
- POST `/api/approvals/:id/approve` - Approve expense
- POST `/api/approvals/:id/reject` - Reject expense

### Companies
- GET `/api/companies` - Get all companies
- POST `/api/companies` - Create company
- PUT `/api/companies/:id` - Update company

### Approval Flows
- GET `/api/approval-flows` - Get all flows
- POST `/api/approval-flows` - Create flow
- PUT `/api/approval-flows/:id` - Update flow
