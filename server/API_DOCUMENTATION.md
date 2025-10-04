# Expense Management System - Complete API Documentation

## Base URL
```
http://localhost:5000/api
```

## Table of Contents
1. [Authentication](#authentication)
2. [Users](#users)
3. [Companies](#companies)
4. [Currencies](#currencies)
5. [Expenses](#expenses)
6. [Approval Flows](#approval-flows)
7. [OCR Processing](#ocr-processing)

---

## Authentication

### Register User (Sign Up)
**POST** `/auth/register`

Creates a new user and company (for first admin) or joins existing company.

**Body:**
```json
{
  "email": "admin@company.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "companyName": "Acme Corp",  // For new company
  "countryCode": "US",          // Optional: Auto-sets currency based on country
  "role": "Admin"               // Admin, Manager, or Employee
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "token": "jwt_token_here"
  }
}
```

### Login
**POST** `/auth/login`

**Body:**
```json
{
  "email": "admin@company.com",
  "password": "password123"
}
```

### Get Current User
**GET** `/auth/me`

Headers: `Authorization: Bearer {token}`

---

## Users

### Get All Users (Admin/Manager)
**GET** `/users`

Query Parameters:
- `role` - Filter by role (Admin, Manager, Employee)
- `isActive` - Filter by active status (true/false)

### Create Employee/Manager (Admin)
**POST** `/users`

**Body:**
```json
{
  "email": "employee@company.com",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Smith",
  "role": "Employee",
  "managerId": "manager_user_id",  // Optional
  "department": "Engineering"
}
```

### Update User (Admin)
**PUT** `/users/:id`

**Body:**
```json
{
  "role": "Manager",
  "managerId": "new_manager_id",
  "isActive": true
}
```

---

## Companies

### Get Countries with Currencies
**GET** `/companies/countries/all`

Returns list of all countries with their currencies.

### Get Currency by Country
**GET** `/companies/countries/:countryCode/currency`

Example: `/companies/countries/US/currency`

### Get My Company
**GET** `/companies/me`

Returns current user's company details with stats.

### Update Company (Admin)
**PUT** `/companies/:id`

**Body:**
```json
{
  "defaultCurrency": "USD",
  "country": "United States",
  "settings": {
    "requireManagerApproval": true,
    "autoApproveThreshold": 100,
    "allowMultipleCurrencies": true
  }
}
```

---

## Currencies

### Get All Supported Currencies
**GET** `/currencies`

### Get Exchange Rates
**GET** `/currencies/rates/:baseCurrency`

Example: `/currencies/rates/USD`

### Convert Currency
**POST** `/currencies/convert`

**Body:**
```json
{
  "amount": 100,
  "fromCurrency": "EUR",
  "toCurrency": "USD"
}
```

### Get Conversion Rate
**GET** `/currencies/rate/:from/:to`

Example: `/currencies/rate/EUR/USD`

---

## Expenses

### Process Receipt with OCR
**POST** `/expenses/ocr/process`

**Headers:** 
- `Content-Type: multipart/form-data`
- `Authorization: Bearer {token}`

**Body (Form Data):**
- `receipt`: Image file (JPEG, PNG) - Max 5MB

**Response:**
```json
{
  "success": true,
  "message": "Receipt processed successfully",
  "data": {
    "amount": 45.99,
    "currency": "USD",
    "date": "2025-10-04",
    "merchantName": "Restaurant ABC",
    "category": "Food",
    "description": "Lunch meeting",
    "convertedAmount": 45.99,
    "conversionRate": 1,
    "confidence": 85
  }
}
```

### Create Expense
**POST** `/expenses`

**Body:**
```json
{
  "title": "Client Lunch",
  "description": "Lunch with client",
  "amount": 150.50,
  "currency": "USD",
  "category": "Food",
  "date": "2025-10-04",
  "merchantName": "Restaurant ABC",
  "receiptUrls": ["url1", "url2"],
  "notes": "Discussed project requirements",
  "ocrData": {
    "extractedText": "...",
    "confidence": 85,
    "wasAutoFilled": true
  },
  "lineItems": [
    {
      "description": "Main course",
      "amount": 100,
      "category": "Food"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Expense submitted successfully",
  "data": {
    "_id": "expense_id",
    "amount": 150.50,
    "currency": "USD",
    "convertedAmount": 150.50,
    "status": "Pending",
    "requiredApprovers": [
      {
        "user": { ... },
        "step": 0,
        "status": "Pending"
      }
    ],
    ...
  }
}
```

### Get All Expenses
**GET** `/expenses`

Query Parameters:
- `status` - Pending, Approved, Rejected, In Review
- `category` - Travel, Food, etc.
- `submittedBy` - User ID (Admin/Manager only)
- `startDate` - Filter by date (YYYY-MM-DD)
- `endDate` - Filter by date
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

### Get My Expenses
**GET** `/expenses/my/expenses`

Query Parameters:
- `status` - Filter by status

### Get Team Expenses (Manager)
**GET** `/expenses/team/expenses`

Returns expenses submitted by team members reporting to the manager.

### Get Pending Approvals (Manager/Admin)
**GET** `/expenses/pending/approvals`

Returns expenses waiting for current user's approval.

### Approve Expense (Manager/Admin)
**POST** `/expenses/:id/approve`

**Body:**
```json
{
  "comments": "Approved - looks good"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Expense approved successfully",
  "data": {
    "status": "Approved",  // or "In Review" if more approvals needed
    "currentApprovalStep": 1,
    ...
  }
}
```

### Reject Expense (Manager/Admin)
**POST** `/expenses/:id/reject`

**Body:**
```json
{
  "comments": "Receipt is not clear, please resubmit"
}
```

### Override Approve (Admin Only)
**POST** `/expenses/:id/override-approve`

Force approve an expense regardless of approval workflow.

**Body:**
```json
{
  "comments": "Emergency approval - CEO requested"
}
```

### Get Expense Statistics
**GET** `/expenses/stats/summary`

Returns statistics by status, category, and month.

### Update Expense
**PUT** `/expenses/:id`

Can only update rejected expenses. Updates reset status to Pending.

### Delete Expense
**DELETE** `/expenses/:id`

Can only delete pending or rejected expenses.

---

## Approval Flows

### Create Approval Flow (Admin)
**POST** `/approval-flows`

**Body:**
```json
{
  "name": "Standard Approval Flow",
  "description": "Default approval for all expenses",
  "approvers": [
    { "user": "manager_id", "step": 1 },
    { "user": "finance_id", "step": 2 },
    { "user": "director_id", "step": 3 }
  ],
  "rules": {
    "percentageRequired": 60,
    "autoApproveUser": "cfo_user_id",
    "requireSequential": true
  },
  "isDefault": true,
  "applicableCategories": ["All"],
  "minAmount": 0,
  "maxAmount": null
}
```

**Approval Rules Explained:**
- `percentageRequired`: If 60% of approvers approve, auto-approve (e.g., 2 out of 3 = 66%)
- `autoApproveUser`: If this specific user approves, auto-approve immediately
- `requireSequential`: Must follow step order (step 1, then 2, then 3)
- Can combine both rules (60% OR CFO approves)

### Get All Approval Flows
**GET** `/approval-flows`

### Get Matching Flow for Expense
**POST** `/approval-flows/match`

**Body:**
```json
{
  "amount": 500,
  "category": "Travel"
}
```

Returns the approval flow that would apply to an expense with these parameters.

### Update Approval Flow (Admin)
**PUT** `/approval-flows/:id`

### Delete Approval Flow (Admin)
**DELETE** `/approval-flows/:id`

(Soft delete - marks as inactive)

---

## Workflow Examples

### Example 1: Manager Approval + Multi-level
1. Employee submits expense
2. If company.settings.requireManagerApproval = true, manager approves first (step 0)
3. Then follows approval flow steps (1, 2, 3...)
4. Expense moves to next step only after current step approvals complete

### Example 2: Percentage Rule
- Approval flow has 5 approvers
- Rule: 60% required
- After 3 approvers approve (3/5 = 60%), expense auto-approves
- Remaining approvers don't need to review

### Example 3: Auto-Approve User
- CFO is set as auto-approve user
- If CFO approves, expense immediately approves
- Other approvers' actions are bypassed

### Example 4: Combined Rules
- Rule: 60% OR CFO approval
- Either condition triggers approval:
  - 3 out of 5 regular approvers, OR
  - CFO approval alone

### Example 5: Auto-Approve Threshold
- Company setting: autoApproveThreshold = 100
- Expenses < $100 auto-approve
- No approval workflow triggered

---

## Error Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (not logged in)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Server Error

---

## Role Permissions Summary

### Admin
- Full access to all features
- Create/manage users
- Create/manage approval flows
- Update company settings
- Override any approval
- View all expenses

### Manager
- Approve/reject expenses (if in approval flow)
- View team expenses
- View pending approvals
- Cannot manage users or approval flows

### Employee
- Submit expenses
- View own expenses
- Edit rejected expenses
- Cannot approve or view others' expenses

---

## Testing the Complete Flow

### 1. Setup Company & Users
```bash
# Register Admin
POST /api/auth/register
{
  "email": "admin@acme.com",
  "password": "admin123",
  "companyName": "Acme Corp",
  "countryCode": "US",
  "role": "Admin"
}

# Create Manager
POST /api/users
{
  "email": "manager@acme.com",
  "password": "manager123",
  "firstName": "Bob",
  "lastName": "Manager",
  "role": "Manager"
}

# Create Employee
POST /api/users
{
  "email": "employee@acme.com",
  "password": "emp123",
  "firstName": "Alice",
  "lastName": "Employee",
  "role": "Employee",
  "managerId": "manager_id_from_previous_step"
}
```

### 2. Create Approval Flow (as Admin)
```bash
POST /api/approval-flows
{
  "name": "Standard Flow",
  "approvers": [
    { "user": "manager_id", "step": 1 },
    { "user": "finance_id", "step": 2 }
  ],
  "rules": {
    "requireSequential": true
  },
  "isDefault": true
}
```

### 3. Submit Expense (as Employee)
```bash
# Process OCR first (optional)
POST /api/expenses/ocr/process
[Upload receipt image]

# Create expense
POST /api/expenses
{
  "description": "Team lunch",
  "amount": 85.50,
  "category": "Food",
  "date": "2025-10-04"
}
```

### 4. Approve as Manager
```bash
# Get pending approvals
GET /api/expenses/pending/approvals

# Approve
POST /api/expenses/{expense_id}/approve
{
  "comments": "Approved"
}
```

### 5. Check Status
```bash
GET /api/expenses/{expense_id}
# Status should be "Approved" or "In Review" depending on workflow
```

---

## Notes

- All timestamps are in ISO 8601 format
- Currency codes follow ISO 4217 (USD, EUR, GBP, etc.)
- File uploads limited to 5MB
- OCR works best with clear, well-lit receipt images
- Exchange rates cached for 1 hour
- Manager approval (step 0) happens before workflow steps if enabled
- Sequential approval means steps must complete in order
- Percentage/specific user rules can bypass sequential requirement
