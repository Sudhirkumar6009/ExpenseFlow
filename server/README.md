# Expense Management System - Server

A comprehensive expense management system with multi-level approvals, OCR receipt processing, and multi-currency support.

## Features

### 🔐 Authentication & User Management
- Role-based access control (Admin, Manager, Employee)
- Auto-create company on first signup
- Country-based currency auto-selection
- Manager-employee relationship management

### 💰 Expense Management
- Multi-currency support with automatic conversion
- OCR receipt processing for automatic data extraction
- Flexible expense categories
- Line-item support for detailed expense breakdown
- Receipt image upload support

### ✅ Advanced Approval Workflows
- Multi-level sequential approvals
- Manager approval as first step (configurable)
- Conditional approval rules:
  - Percentage-based approval (e.g., 60% of approvers)
  - Specific approver auto-approval (e.g., CFO approval)
  - Hybrid rules (percentage OR specific approver)
- Step-by-step approval tracking
- Admin override capability
- Auto-approve threshold configuration

### 🌍 Multi-Currency Features
- Real-time exchange rate API integration
- Automatic currency conversion to company default
- Support for 150+ currencies
- Country-to-currency mapping
- Cached exchange rates for performance

### 📸 OCR Receipt Processing
- Automatic data extraction from receipts
- Extracts: amount, date, merchant name, category
- AI-powered category detection
- Confidence scoring
- Support for JPEG, PNG images

### 📊 Reporting & Analytics
- Expense statistics by status, category, month
- Team expense tracking for managers
- Personal expense history
- Approval status tracking

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Tesseract.js** - OCR processing
- **Axios** - HTTP client for API calls
- **Multer** - File upload handling
- **bcryptjs** - Password hashing

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Setup

1. **Install Dependencies**
```bash
cd server
npm install
```

2. **Environment Variables**

Create a `.env` file in the server directory:

```env
NODE_ENV=development
PORT=5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/expense-management
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-management

# JWT
JWT_SECRET=your_secret_key_here_make_it_long_and_random
JWT_EXPIRE=30d

# Optional: ImageKit for receipt storage
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_endpoint
```

3. **Start the Server**

Development mode (with nodemon):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API reference.

### Quick Reference

**Authentication**
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

**Expenses**
- `POST /api/expenses/ocr/process` - Process receipt with OCR
- `POST /api/expenses` - Create expense
- `GET /api/expenses` - Get all expenses
- `GET /api/expenses/pending/approvals` - Get pending approvals
- `POST /api/expenses/:id/approve` - Approve expense
- `POST /api/expenses/:id/reject` - Reject expense

**Approval Flows**
- `POST /api/approval-flows` - Create approval flow
- `GET /api/approval-flows` - Get all flows
- `POST /api/approval-flows/match` - Find matching flow

**Companies & Currencies**
- `GET /api/companies/countries/all` - Get all countries
- `GET /api/currencies` - Get all currencies
- `POST /api/currencies/convert` - Convert currency

## Project Structure

```
server/
├── app.js                 # Express app setup
├── package.json
├── .env
│
├── config/
│   └── database.js        # MongoDB connection
│
├── controllers/
│   ├── authController.js          # Authentication logic
│   ├── expenseController.js       # Expense CRUD & approvals
│   ├── userController.js          # User management
│   ├── companyController.js       # Company management
│   ├── currencyController.js      # Currency operations
│   └── approvalFlowController.js  # Approval workflow logic
│
├── models/
│   ├── User.js           # User schema
│   ├── Company.js        # Company schema
│   ├── Expense.js        # Expense schema
│   ├── ApprovalFlow.js   # Approval flow schema
│   └── index.js          # Model exports
│
├── routes/
│   ├── auth.js           # Auth routes
│   ├── users.js          # User routes
│   ├── expenses.js       # Expense routes
│   ├── companies.js      # Company routes
│   ├── currencies.js     # Currency routes
│   └── approvalFlows.js  # Approval flow routes
│
├── middleware/
│   └── auth.js           # Authentication & authorization
│
└── utils/
    ├── currencyService.js # Currency API integration
    └── ocrService.js      # OCR processing logic
```

## Key Features Explained

### Approval Workflow System

The system supports sophisticated approval workflows:

#### 1. Manager Approval First
If enabled in company settings, employee's manager must approve first before the expense enters the approval flow.

```json
{
  "settings": {
    "requireManagerApproval": true
  }
}
```

#### 2. Multi-Level Sequential Approval
```json
{
  "approvers": [
    { "user": "manager_id", "step": 1 },
    { "user": "finance_id", "step": 2 },
    { "user": "director_id", "step": 3 }
  ]
}
```

#### 3. Percentage-Based Approval
```json
{
  "rules": {
    "percentageRequired": 60  // 60% of approvers must approve
  }
}
```

#### 4. Specific Approver Auto-Approval
```json
{
  "rules": {
    "autoApproveUser": "cfo_user_id"  // CFO approval auto-approves
  }
}
```

#### 5. Hybrid Rules
Combine percentage and specific approver:
```json
{
  "rules": {
    "percentageRequired": 60,
    "autoApproveUser": "cfo_user_id"
    // Either 60% OR CFO approval will approve the expense
  }
}
```

### OCR Receipt Processing

Upload a receipt image and the system automatically extracts:
- Amount
- Date
- Merchant/Restaurant name
- Category (Travel, Food, etc.)
- Currency
- Line items

The OCR service uses Tesseract.js for text recognition and smart parsing algorithms to identify relevant data.

### Currency Conversion

Expenses can be submitted in any currency. The system:
1. Accepts the original amount and currency
2. Converts to company's default currency using live exchange rates
3. Stores both original and converted amounts
4. Displays amounts in company currency for approvers
5. Caches exchange rates for 1 hour for performance

### Auto-Approval Threshold

Set a threshold below which expenses are auto-approved:

```json
{
  "settings": {
    "autoApproveThreshold": 100
  }
}
```

Expenses under $100 (in company currency) will be auto-approved.

## External API Integration

### Currency Exchange Rates
- **API**: https://api.exchangerate-api.com/v4/latest/{currency}
- **Caching**: 1 hour
- **Fallback**: Manual rates or defaults

### Country Data
- **API**: https://restcountries.com/v3.1/all
- **Purpose**: Country-to-currency mapping
- **Caching**: 1 hour

## Testing

### Manual Testing with Postman

1. Import the Postman collection (if available)
2. Follow the workflow in API_DOCUMENTATION.md
3. Test scenarios:
   - Complete approval flow
   - OCR processing
   - Currency conversion
   - Percentage approval
   - Auto-approval

### Test Scenarios

#### Scenario 1: Standard Workflow
1. Employee submits expense
2. Manager approves (step 0)
3. Finance approves (step 1)
4. Expense approved

#### Scenario 2: Percentage Rule
1. Employee submits expense
2. 3 out of 5 approvers approve (60%)
3. Expense auto-approves

#### Scenario 3: Auto-Approve User
1. Employee submits expense
2. CFO (auto-approve user) approves
3. Expense immediately approved

#### Scenario 4: Multi-Currency
1. Employee submits EUR expense
2. System converts to company USD
3. Approvers see USD amount
4. Original EUR amount preserved

## Role-Based Access

### Admin
- Full system access
- Create/manage users and approval flows
- Override any approval
- Update company settings
- View all expenses

### Manager
- Approve/reject expenses in their workflow
- View team expenses
- View pending approvals
- Cannot manage users or flows

### Employee
- Submit expenses
- View own expenses
- Edit rejected expenses
- Cannot approve or view others' expenses

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based authorization
- Company-level data isolation
- Token expiration
- Input validation
- XSS protection
- CORS enabled

## Performance Optimizations

- Exchange rate caching (1 hour)
- Country data caching
- Database indexing on:
  - User email and company
  - Expense status and company
  - Approval flow matching
- Pagination for expense lists
- Selective field population

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongod --version

# For MongoDB Atlas, verify connection string and network access
```

### OCR Not Working
```bash
# Tesseract might need additional setup on some systems
# Install Tesseract OCR:
# - Windows: Download from GitHub releases
# - Mac: brew install tesseract
# - Linux: sudo apt-get install tesseract-ocr
```

### Exchange Rate API Fails
- API has rate limits
- Cached rates are used when API is unavailable
- Manual rates can be configured as fallback

## Future Enhancements

- [ ] Email notifications for approvals
- [ ] Slack/Teams integration
- [ ] Advanced OCR with cloud services (AWS Textract, Google Vision)
- [ ] Expense policy violations detection
- [ ] Recurring expenses
- [ ] Mileage tracking
- [ ] Expense reports (PDF generation)
- [ ] Audit logs
- [ ] Bulk expense upload
- [ ] Mobile app support

## License

ISC

## Support

For issues or questions, please create an issue in the repository.
