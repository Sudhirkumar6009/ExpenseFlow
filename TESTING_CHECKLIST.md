# Testing Checklist - Expense Management System

## Pre-Testing Setup

- [ ] MongoDB is running
- [ ] Server started successfully (`node app.js`)
- [ ] Server running on http://localhost:5000
- [ ] Postman or similar API client installed
- [ ] Test receipt image available for OCR testing

---

## 1️⃣ Authentication & Company Setup

### Test 1.1: Register Admin with Country-Based Currency
**Endpoint:** `POST /api/auth/register`

```json
{
  "email": "admin@testcompany.com",
  "password": "admin123",
  "firstName": "Test",
  "lastName": "Admin",
  "companyName": "Test Company Inc",
  "countryCode": "IN",
  "role": "Admin"
}
```

**Expected Result:**
- [ ] Success response (201)
- [ ] JWT token returned
- [ ] Company created
- [ ] Currency auto-set to INR (India)
- [ ] User role is Admin

**Save:** `admin_token`, `company_id`, `admin_id`

---

### Test 1.2: Login
**Endpoint:** `POST /api/auth/login`

```json
{
  "email": "admin@testcompany.com",
  "password": "admin123"
}
```

**Expected Result:**
- [ ] Success response (200)
- [ ] Token returned
- [ ] User data returned
- [ ] lastLogin updated

---

### Test 1.3: Get Current User
**Endpoint:** `GET /api/auth/me`
**Headers:** `Authorization: Bearer {admin_token}`

**Expected Result:**
- [ ] User data returned
- [ ] Company populated
- [ ] No password in response

---

## 2️⃣ User Management

### Test 2.1: Create Manager
**Endpoint:** `POST /api/users`
**Headers:** `Authorization: Bearer {admin_token}`

```json
{
  "email": "manager@testcompany.com",
  "password": "manager123",
  "firstName": "Test",
  "lastName": "Manager",
  "role": "Manager",
  "companyId": "{company_id}",
  "department": "Finance"
}
```

**Expected Result:**
- [ ] Success (201)
- [ ] User created
- [ ] Role is Manager
- [ ] Same company as admin

**Save:** `manager_id`, `manager_token`

---

### Test 2.2: Create Finance Manager
```json
{
  "email": "finance@testcompany.com",
  "password": "finance123",
  "firstName": "Finance",
  "lastName": "Manager",
  "role": "Manager",
  "companyId": "{company_id}"
}
```

**Save:** `finance_id`, `finance_token`

---

### Test 2.3: Create Employee with Manager
```json
{
  "email": "employee@testcompany.com",
  "password": "emp123",
  "firstName": "Test",
  "lastName": "Employee",
  "role": "Employee",
  "companyId": "{company_id}",
  "managerId": "{manager_id}",
  "department": "Engineering"
}
```

**Expected Result:**
- [ ] Success
- [ ] Manager assigned
- [ ] Role is Employee

**Save:** `employee_id`, `employee_token`

---

### Test 2.4: Get All Users (Admin)
**Endpoint:** `GET /api/users`
**Headers:** `Authorization: Bearer {admin_token}`

**Expected Result:**
- [ ] List of all users in company
- [ ] Manager relationships visible
- [ ] No passwords returned

---

### Test 2.5: Update User Role
**Endpoint:** `PUT /api/users/{employee_id}`
```json
{
  "role": "Manager"
}
```

**Expected Result:**
- [ ] Role updated successfully
- [ ] Can revert back to Employee

---

## 3️⃣ Company & Currency Features

### Test 3.1: Get Countries with Currencies
**Endpoint:** `GET /api/companies/countries/all`

**Expected Result:**
- [ ] List of 150+ countries
- [ ] Each has currencies array
- [ ] Sorted alphabetically
- [ ] Contains India with INR

---

### Test 3.2: Get Currency by Country
**Endpoint:** `GET /api/companies/countries/IN/currency`

**Expected Result:**
- [ ] Returns INR
- [ ] Valid currency code

---

### Test 3.3: Get My Company
**Endpoint:** `GET /api/companies/me`
**Headers:** `Authorization: Bearer {admin_token}`

**Expected Result:**
- [ ] Company details
- [ ] Statistics (employee count, etc.)
- [ ] Default currency = INR

---

### Test 3.4: Update Company Settings
**Endpoint:** `PUT /api/companies/{company_id}`
```json
{
  "settings": {
    "requireManagerApproval": true,
    "autoApproveThreshold": 1000,
    "allowMultipleCurrencies": true
  }
}
```

**Expected Result:**
- [ ] Settings updated
- [ ] requireManagerApproval = true
- [ ] autoApproveThreshold = 1000

---

### Test 3.5: Get All Currencies
**Endpoint:** `GET /api/currencies`

**Expected Result:**
- [ ] List of 150+ currency codes
- [ ] Includes USD, EUR, INR, GBP

---

### Test 3.6: Get Exchange Rates
**Endpoint:** `GET /api/currencies/rates/USD`

**Expected Result:**
- [ ] Base currency USD
- [ ] Rates object with many currencies
- [ ] INR rate present (e.g., ~83)

---

### Test 3.7: Convert Currency
**Endpoint:** `POST /api/currencies/convert`
```json
{
  "amount": 100,
  "fromCurrency": "USD",
  "toCurrency": "INR"
}
```

**Expected Result:**
- [ ] Converted amount (e.g., ~8300)
- [ ] Conversion rate included
- [ ] Both currencies in response

---

## 4️⃣ Approval Flow Setup

### Test 4.1: Create Standard Approval Flow
**Endpoint:** `POST /api/approval-flows`
**Headers:** `Authorization: Bearer {admin_token}`

```json
{
  "name": "Standard Approval Flow",
  "description": "Default 3-level approval",
  "approvers": [
    { "user": "{manager_id}", "step": 1 },
    { "user": "{finance_id}", "step": 2 }
  ],
  "rules": {
    "percentageRequired": 60,
    "requireSequential": true
  },
  "isDefault": true,
  "applicableCategories": ["All"],
  "minAmount": 0
}
```

**Expected Result:**
- [ ] Flow created
- [ ] 2 approvers added
- [ ] 60% rule set
- [ ] Sequential required
- [ ] Marked as default

**Save:** `approval_flow_id`

---

### Test 4.2: Create High-Value Flow
```json
{
  "name": "High Value Flow",
  "description": "For expenses > ₹50000",
  "approvers": [
    { "user": "{manager_id}", "step": 1 },
    { "user": "{finance_id}", "step": 2 },
    { "user": "{admin_id}", "step": 3 }
  ],
  "rules": {
    "requireSequential": true
  },
  "isDefault": false,
  "applicableCategories": ["All"],
  "minAmount": 50000
}
```

**Expected Result:**
- [ ] Flow created
- [ ] 3 approvers
- [ ] Applies to expenses >= ₹50000

---

### Test 4.3: Create Auto-Approve Flow
```json
{
  "name": "CFO Auto-Approve",
  "approvers": [
    { "user": "{admin_id}", "step": 1 }
  ],
  "rules": {
    "autoApproveUser": "{admin_id}",
    "requireSequential": false
  },
  "applicableCategories": ["All"]
}
```

**Expected Result:**
- [ ] Flow created
- [ ] CFO (admin) is auto-approve user
- [ ] If admin approves, auto-approve

---

### Test 4.4: Get All Approval Flows
**Endpoint:** `GET /api/approval-flows`

**Expected Result:**
- [ ] List of 3 flows
- [ ] Default flow first
- [ ] Approvers populated

---

### Test 4.5: Get Matching Flow
**Endpoint:** `POST /api/approval-flows/match`
```json
{
  "amount": 5000,
  "category": "Travel"
}
```

**Expected Result:**
- [ ] Returns "Standard Approval Flow"
- [ ] Correct flow for amount

---

## 5️⃣ OCR Receipt Processing

### Test 5.1: Process Receipt with OCR
**Endpoint:** `POST /api/expenses/ocr/process`
**Headers:** 
- `Authorization: Bearer {employee_token}`
- `Content-Type: multipart/form-data`

**Body:** Upload a receipt image

**Expected Result:**
- [ ] Success response
- [ ] Amount extracted
- [ ] Date extracted
- [ ] Merchant name extracted
- [ ] Category detected
- [ ] Confidence score provided
- [ ] Converted to INR if different currency
- [ ] Line items extracted (if present)

**Test with:**
- [ ] Clear receipt image
- [ ] Blurry image (lower confidence)
- [ ] Different currencies

---

## 6️⃣ Expense Submission & Approval

### Test 6.1: Submit Low-Value Expense (Auto-Approved)
**Login as Employee first**

**Endpoint:** `POST /api/expenses`
**Headers:** `Authorization: Bearer {employee_token}`

```json
{
  "title": "Office Supplies",
  "description": "Pens and notebooks",
  "amount": 500,
  "currency": "INR",
  "category": "Office Supplies",
  "date": "2025-10-04"
}
```

**Expected Result:**
- [ ] Expense created
- [ ] Status = "Approved" (< ₹1000 threshold)
- [ ] Note about auto-approval
- [ ] No approvers required

---

### Test 6.2: Submit Mid-Value Expense
```json
{
  "title": "Client Lunch",
  "description": "Business lunch with client",
  "amount": 5000,
  "currency": "INR",
  "category": "Food",
  "merchantName": "Restaurant ABC",
  "date": "2025-10-04",
  "notes": "Discussed Q4 partnership"
}
```

**Expected Result:**
- [ ] Expense created
- [ ] Status = "Pending"
- [ ] Manager in requiredApprovers (Step 0)
- [ ] Flow approvers added (Steps 1, 2)
- [ ] currentApprovalStep = 0
- [ ] managerApprovalRequired = true

**Save:** `expense_id`

---

### Test 6.3: Submit Multi-Currency Expense
```json
{
  "title": "International Flight",
  "description": "Flight to client site",
  "amount": 500,
  "currency": "USD",
  "category": "Travel",
  "date": "2025-10-04"
}
```

**Expected Result:**
- [ ] Expense created
- [ ] Original: $500 USD
- [ ] Converted to INR (~₹41,500)
- [ ] Conversion rate stored
- [ ] Both amounts visible

**Save:** `multicurrency_expense_id`

---

### Test 6.4: Submit High-Value Expense
```json
{
  "title": "New Laptop",
  "description": "MacBook Pro for development",
  "amount": 120000,
  "currency": "INR",
  "category": "Equipment",
  "date": "2025-10-04"
}
```

**Expected Result:**
- [ ] Uses "High Value Flow"
- [ ] 3 approvers (Manager, Finance, Admin)
- [ ] All steps required

**Save:** `high_value_expense_id`

---

### Test 6.5: Get My Expenses (Employee)
**Endpoint:** `GET /api/expenses/my/expenses`

**Expected Result:**
- [ ] All 4 expenses returned
- [ ] One auto-approved
- [ ] Three pending
- [ ] Sorted by date (newest first)

---

## 7️⃣ Approval Workflow Testing

### Test 7.1: Get Pending Approvals (Manager)
**Login as Manager**

**Endpoint:** `GET /api/expenses/pending/approvals`
**Headers:** `Authorization: Bearer {manager_token}`

**Expected Result:**
- [ ] 3 expenses pending
- [ ] Manager is current required approver
- [ ] Details visible
- [ ] Amounts in INR

---

### Test 7.2: Manager Approves Mid-Value Expense
**Endpoint:** `POST /api/expenses/{expense_id}/approve`
```json
{
  "comments": "Approved - Valid business expense"
}
```

**Expected Result:**
- [ ] Status changed to "In Review"
- [ ] currentApprovalStep = 1
- [ ] Manager's approval in history
- [ ] Next approver is Finance (step 1)
- [ ] Manager removed from pending approvers

---

### Test 7.3: Check Expense Status
**Endpoint:** `GET /api/expenses/{expense_id}`

**Expected Result:**
- [ ] Status = "In Review"
- [ ] Manager approved (step 0)
- [ ] Finance pending (step 1)
- [ ] Approval history shows manager approval

---

### Test 7.4: Get Pending Approvals (Finance)
**Login as Finance**

**Endpoint:** `GET /api/expenses/pending/approvals`
**Headers:** `Authorization: Bearer {finance_token}`

**Expected Result:**
- [ ] 1 expense pending (the mid-value one)
- [ ] Finance is current approver
- [ ] Step 1 approval

---

### Test 7.5: Finance Approves (Triggers 60% Rule)
**Endpoint:** `POST /api/expenses/{expense_id}/approve`
```json
{
  "comments": "Budget approved"
}
```

**Expected Result:**
- [ ] Status = "Approved" (60% threshold met)
- [ ] Message mentions "60% threshold met"
- [ ] All pending approvers marked approved
- [ ] Expense fully approved

**Why Approved:**
- Manager approved (step 0): 1/1 = 100%
- Workflow: Manager (step 1) + Finance (step 2) = 2/2 = 100% > 60%

---

### Test 7.6: Test Rejection Flow
**Submit new expense**

```json
{
  "title": "Conference Ticket",
  "amount": 3000,
  "currency": "INR",
  "category": "Other",
  "description": "Tech conference"
}
```

**Manager rejects:**
**Endpoint:** `POST /api/expenses/{new_expense_id}/reject`
```json
{
  "comments": "Need more details about conference ROI"
}
```

**Expected Result:**
- [ ] Status = "Rejected"
- [ ] Rejection reason stored
- [ ] Employee can view

---

### Test 7.7: Employee Edits Rejected Expense
**Endpoint:** `PUT /api/expenses/{rejected_expense_id}`
```json
{
  "description": "Tech conference - Expected 50 qualified leads, direct ROI",
  "notes": "Added detailed ROI analysis"
}
```

**Expected Result:**
- [ ] Expense updated
- [ ] Status reset to "Pending"
- [ ] New approval cycle starts
- [ ] Fresh requiredApprovers list

---

### Test 7.8: Auto-Approve User Test
**Create expense**
**Admin (CFO) approves directly**

**Expected Result:**
- [ ] Immediate approval
- [ ] Message about auto-approve user
- [ ] Other approvers bypassed
- [ ] History shows admin approval

---

### Test 7.9: Sequential Approval Test
**For high-value expense (₹120,000)**

**Manager tries to approve:**
- [ ] Success - Step 0 complete

**Finance tries to approve:**
- [ ] Success - Step 1 complete

**Admin tries to approve:**
- [ ] Success - Step 2 complete
- [ ] All approvers complete
- [ ] Status = "Approved"

---

### Test 7.10: Admin Override
**Create expense**
**Admin force-approves:**

**Endpoint:** `POST /api/expenses/{expense_id}/override-approve`
**Headers:** `Authorization: Bearer {admin_token}`
```json
{
  "comments": "CEO urgent request"
}
```

**Expected Result:**
- [ ] Immediate approval
- [ ] All approvers marked approved
- [ ] Note about admin override
- [ ] Special approval history entry

---

## 8️⃣ Team & Statistics

### Test 8.1: Get Team Expenses (Manager)
**Endpoint:** `GET /api/expenses/team/expenses`
**Headers:** `Authorization: Bearer {manager_token}`

**Expected Result:**
- [ ] Only employee's expenses
- [ ] No other team members' expenses
- [ ] Filtered by manager relationship

---

### Test 8.2: Get Expense Statistics
**Endpoint:** `GET /api/expenses/stats/summary`
**Headers:** `Authorization: Bearer {employee_token}`

**Expected Result:**
- [ ] Stats by status (Approved, Pending, Rejected)
- [ ] Stats by category
- [ ] Stats by month
- [ ] Total amounts

---

### Test 8.3: Get Expense Statistics (Admin)
**Headers:** `Authorization: Bearer {admin_token}`

**Expected Result:**
- [ ] Company-wide statistics
- [ ] All users' expenses included
- [ ] Comprehensive data

---

## 9️⃣ Error Handling & Edge Cases

### Test 9.1: Invalid Authentication
**Endpoint:** Any protected route
**Headers:** `Authorization: Bearer invalid_token`

**Expected Result:**
- [ ] 401 Unauthorized
- [ ] Error message about invalid token

---

### Test 9.2: Insufficient Permissions
**Employee tries to create user:**
**Endpoint:** `POST /api/users`
**Headers:** `Authorization: Bearer {employee_token}`

**Expected Result:**
- [ ] 403 Forbidden
- [ ] Message about insufficient permissions

---

### Test 9.3: Duplicate Email Registration
**Endpoint:** `POST /api/auth/register`
Use existing email

**Expected Result:**
- [ ] 400 Bad Request
- [ ] Message about duplicate email

---

### Test 9.4: Invalid Expense Amount
```json
{
  "amount": -100,
  "category": "Food",
  "description": "Test"
}
```

**Expected Result:**
- [ ] 400 Bad Request
- [ ] Validation error about negative amount

---

### Test 9.5: Missing Required Fields
```json
{
  "category": "Food"
}
```

**Expected Result:**
- [ ] 400 Bad Request
- [ ] Missing field errors

---

### Test 9.6: Approve Already Approved Expense
Try to approve same expense twice

**Expected Result:**
- [ ] Error about already approved
- [ ] Cannot approve

---

### Test 9.7: Non-Approver Tries to Approve
**Random user tries to approve expense they're not assigned to**

**Expected Result:**
- [ ] 403 Forbidden
- [ ] Not in required approvers list

---

### Test 9.8: Approve Out of Sequence
**In sequential flow, Finance tries to approve before Manager**

**Expected Result:**
- [ ] 400 Bad Request
- [ ] Message about waiting for previous step

---

## 🔟 Performance & Caching

### Test 10.1: Exchange Rate Caching
**Make currency conversion request**
**Make same request again within 1 hour**

**Expected Result:**
- [ ] First request: API call
- [ ] Second request: Cached result
- [ ] Faster response time

---

### Test 10.2: Countries Caching
**GET countries twice**

**Expected Result:**
- [ ] Second request uses cache
- [ ] Faster response

---

## Test Summary Checklist

### Authentication (3/3)
- [ ] Register with country-based currency
- [ ] Login
- [ ] Get current user

### User Management (5/5)
- [ ] Create manager
- [ ] Create finance
- [ ] Create employee with manager
- [ ] Get all users
- [ ] Update user

### Company & Currency (7/7)
- [ ] Get countries
- [ ] Get currency by country
- [ ] Get my company
- [ ] Update settings
- [ ] Get currencies
- [ ] Get exchange rates
- [ ] Convert currency

### Approval Flows (5/5)
- [ ] Create standard flow
- [ ] Create high-value flow
- [ ] Create auto-approve flow
- [ ] Get all flows
- [ ] Get matching flow

### OCR (1/1)
- [ ] Process receipt

### Expenses (5/5)
- [ ] Auto-approved expense
- [ ] Standard expense
- [ ] Multi-currency expense
- [ ] High-value expense
- [ ] Get my expenses

### Approval Workflow (10/10)
- [ ] Get pending approvals
- [ ] Manager approval
- [ ] Check status
- [ ] Finance approval
- [ ] 60% rule triggered
- [ ] Rejection
- [ ] Edit rejected
- [ ] Auto-approve user
- [ ] Sequential approval
- [ ] Admin override

### Reports (3/3)
- [ ] Team expenses
- [ ] Employee statistics
- [ ] Admin statistics

### Error Handling (8/8)
- [ ] Invalid token
- [ ] Insufficient permissions
- [ ] Duplicate email
- [ ] Invalid amount
- [ ] Missing fields
- [ ] Double approval
- [ ] Non-approver
- [ ] Out of sequence

### Performance (2/2)
- [ ] Currency caching
- [ ] Countries caching

---

## Final Verification

- [ ] All core features working
- [ ] All approval scenarios tested
- [ ] Multi-currency working
- [ ] OCR working
- [ ] Error handling proper
- [ ] Security working (roles, permissions)
- [ ] Database relationships correct
- [ ] API responses consistent

---

## 🎉 Testing Complete!

Total Tests: **59**
Required Pass Rate: **100%**

If all tests pass, the system is **production-ready!** ✅

---

## Notes
- Use actual receipt images for OCR tests
- Test with different file formats (JPEG, PNG)
- Test with different currencies
- Test concurrent approval scenarios
- Test with large data sets
- Monitor server logs for errors
- Check database for data integrity
