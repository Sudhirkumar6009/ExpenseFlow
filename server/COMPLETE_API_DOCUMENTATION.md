# Complete API Documentation - Expense Management System

Base URL: `http://localhost:5000`

## Authentication Routes (`/api/auth`)

### 1. Register Admin
- **POST** `/api/auth/register/admin`
- **Access**: Public
- **Body**:
  ```json
  {
    "email": "admin@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "companyName": "Acme Corp",
    "country": "USA",
    "defaultCurrency": "USD",
    "phone": "+1234567890"
  }
  ```
- **Response**: `{ success: true, data: { user, token } }`

### 2. Login
- **POST** `/api/auth/login`
- **Access**: Public
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response**: `{ success: true, data: { user, token } }`

### 3. Get Current User
- **GET** `/api/auth/me`
- **Access**: Private (requires token)
- **Headers**: `Authorization: Bearer <token>`
- **Response**: `{ success: true, data: user }`

### 4. Update Profile
- **PUT** `/api/auth/updateprofile`
- **Access**: Private
- **Body**: `{ firstName, lastName, phone, department }`
- **Response**: `{ success: true, data: user }`

### 5. Change Password
- **PUT** `/api/auth/changepassword`
- **Access**: Private
- **Body**: `{ currentPassword, newPassword }`
- **Response**: `{ success: true, message }`

### 6. Logout
- **POST** `/api/auth/logout`
- **Access**: Private
- **Response**: `{ success: true, message }`

---

## User Routes (`/api/users`)

### 1. Get All Users
- **GET** `/api/users?companyId=<id>&role=<role>&isActive=<boolean>`
- **Access**: Private (Admin, Manager)
- **Response**: `{ success: true, count, data: [users] }`

### 2. Create User
- **POST** `/api/users`
- **Access**: Private (Admin only)
- **Body**:
  ```json
  {
    "email": "employee@example.com",
    "password": "password123",
    "firstName": "Jane",
    "lastName": "Smith",
    "role": "Employee|Manager",
    "managerId": "optional_manager_id",
    "department": "Sales",
    "phone": "+1234567890"
  }
  ```
- **Response**: `{ success: true, data: user }`

### 3. Get Single User
- **GET** `/api/users/:id`
- **Access**: Private
- **Response**: `{ success: true, data: user }`

### 4. Update User
- **PUT** `/api/users/:id`
- **Access**: Private (Admin only)
- **Body**: `{ firstName, lastName, role, manager, department, phone, isActive }`
- **Response**: `{ success: true, data: user }`

### 5. Delete User
- **DELETE** `/api/users/:id`
- **Access**: Private (Admin only)
- **Response**: `{ success: true, message }`

### 6. Get Users by Manager
- **GET** `/api/users/manager/:managerId`
- **Access**: Private
- **Response**: `{ success: true, count, data: [users] }`

### 7. Assign Manager
- **POST** `/api/users/:id/assign-manager`
- **Access**: Private (Admin only)
- **Body**: `{ managerId }`
- **Response**: `{ success: true, data: user }`

### 8. Change User Role
- **POST** `/api/users/:id/change-role`
- **Access**: Private (Admin only)
- **Body**: `{ role: "Employee|Manager|Admin" }`
- **Response**: `{ success: true, data: user }`

---

## Company Routes (`/api/companies`)

### 1. Get Company
- **GET** `/api/companies/:id`
- **Access**: Private
- **Response**: `{ success: true, data: company }`

### 2. Get My Company
- **GET** `/api/companies/me`
- **Access**: Private
- **Response**: `{ success: true, data: company }`

### 3. Update Company
- **PUT** `/api/companies/:id`
- **Access**: Private (Admin only)
- **Body**:
  ```json
  {
    "name": "Company Name",
    "defaultCurrency": "USD",
    "address": {
      "street": "123 Main St",
      "city": "City",
      "state": "State",
      "country": "Country",
      "zipCode": "12345"
    },
    "contactEmail": "contact@company.com",
    "contactPhone": "+1234567890",
    "settings": {
      "requireManagerApproval": true,
      "autoApproveThreshold": 100,
      "allowMultipleCurrencies": true
    }
  }
  ```
- **Response**: `{ success: true, data: company }`

### 4. Get Countries
- **GET** `/api/companies/countries/all`
- **Access**: Public
- **Response**: Array of countries with currencies

### 5. Get Currency by Country
- **GET** `/api/companies/countries/:countryCode/currency`
- **Access**: Public
- **Response**: Currency information

---

## Expense Routes (`/api/expenses`)

### 1. Get All Expenses
- **GET** `/api/expenses?employeeId=<id>&status=<status>&startDate=<date>&endDate=<date>`
- **Access**: Private
- **Response**: `{ success: true, count, data: [expenses] }`

### 2. Create Expense
- **POST** `/api/expenses`
- **Access**: Private
- **Body**:
  ```json
  {
    "title": "Business Lunch",
    "amount": 150.50,
    "currency": "USD",
    "category": "Food",
    "description": "Client meeting lunch",
    "merchantName": "Restaurant Name",
    "date": "2025-10-04"
  }
  ```
- **Response**: `{ success: true, data: expense }`

### 3. Get Single Expense
- **GET** `/api/expenses/:id`
- **Access**: Private
- **Response**: `{ success: true, data: expense }`

### 4. Update Expense
- **PUT** `/api/expenses/:id`
- **Access**: Private (Owner or Admin)
- **Body**: Same as create expense
- **Response**: `{ success: true, data: expense }`

### 5. Delete Expense
- **DELETE** `/api/expenses/:id`
- **Access**: Private (Owner or Admin)
- **Response**: `{ success: true, message }`

### 6. Get Expense Stats
- **GET** `/api/expenses/stats/summary`
- **Access**: Private
- **Response**: `{ success: true, data: stats }`

### 7. Get My Expenses
- **GET** `/api/expenses/my/expenses`
- **Access**: Private
- **Response**: `{ success: true, count, data: [expenses] }`

### 8. Get Team Expenses
- **GET** `/api/expenses/team/expenses`
- **Access**: Private (Manager, Admin)
- **Response**: `{ success: true, count, data: [expenses] }`

### 9. Get Pending Approvals
- **GET** `/api/expenses/pending/approvals`
- **Access**: Private (Manager, Admin)
- **Response**: `{ success: true, count, data: [expenses] }`

### 10. Approve Expense
- **POST** `/api/expenses/:id/approve`
- **Access**: Private (Manager, Admin)
- **Body**: `{ comment: "optional comment" }`
- **Response**: `{ success: true, data: expense }`

### 11. Reject Expense
- **POST** `/api/expenses/:id/reject`
- **Access**: Private (Manager, Admin)
- **Body**: `{ comment: "rejection reason" }`
- **Response**: `{ success: true, data: expense }`

### 12. Override Approve (Admin)
- **POST** `/api/expenses/:id/override-approve`
- **Access**: Private (Admin only)
- **Body**: `{ comments: "optional" }`
- **Response**: `{ success: true, data: expense }`

### 13. Upload Receipt
- **POST** `/api/expenses/:id/receipt`
- **Access**: Private (Owner or Admin)
- **Content-Type**: `multipart/form-data`
- **Body**: Form data with `receipt` file field
- **Response**: `{ success: true, data: { url, fileName, ocrData } }`

### 14. Process Receipt OCR
- **POST** `/api/expenses/ocr/process`
- **Access**: Private
- **Content-Type**: `multipart/form-data`
- **Body**: Form data with `receipt` file field
- **Response**: `{ success: true, data: { amount, currency, merchantName, extractedText, confidence } }`

---

## Approval Flow Routes (`/api/approval-flows`)

### 1. Get All Approval Flows
- **GET** `/api/approval-flows?companyId=<id>`
- **Access**: Private (Admin, Manager)
- **Response**: `{ success: true, count, data: [flows] }`

### 2. Create Approval Flow
- **POST** `/api/approval-flows`
- **Access**: Private (Admin only)
- **Body**:
  ```json
  {
    "name": "Travel Expenses",
    "description": "Approval flow for travel expenses",
    "isDefault": false,
    "isActive": true,
    "applicableCategories": ["Travel"],
    "minAmount": 0,
    "maxAmount": 5000,
    "approvers": [
      { "user": "managerId1", "step": 1 },
      { "user": "managerId2", "step": 2 }
    ],
    "rules": {
      "requireAllApprovals": true,
      "allowParallelApprovals": false
    }
  }
  ```
- **Response**: `{ success: true, data: flow }`

### 3. Get Single Approval Flow
- **GET** `/api/approval-flows/:id`
- **Access**: Private
- **Response**: `{ success: true, data: flow }`

### 4. Update Approval Flow
- **PUT** `/api/approval-flows/:id`
- **Access**: Private (Admin only)
- **Body**: Same as create
- **Response**: `{ success: true, data: flow }`

### 5. Delete Approval Flow
- **DELETE** `/api/approval-flows/:id`
- **Access**: Private (Admin only)
- **Response**: `{ success: true, message }`

### 6. Get Matching Flow
- **POST** `/api/approval-flows/match`
- **Access**: Private
- **Body**: `{ expense: { category, amount } }`
- **Response**: `{ success: true, data: flow }`

---

## Approval Routes (`/api/approvals`)

### 1. Get Pending Approvals
- **GET** `/api/approvals/pending?approverId=<id>`
- **Access**: Private (Manager, Admin)
- **Response**: `{ success: true, count, data: [expenses] }`

---

## Dashboard Routes (`/api/dashboard`)

### 1. Get Dashboard Stats
- **GET** `/api/dashboard/stats?userId=<id>&role=<role>`
- **Access**: Private
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "totalExpenses": 120,
      "pendingExpenses": 15,
      "approvedExpenses": 95,
      "rejectedExpenses": 10,
      "totalAmount": 50000,
      "pendingAmount": 5000,
      "approvedAmount": 42000,
      "rejectedAmount": 3000,
      "recentExpenses": [],
      "pendingApprovals": [],
      "teamStats": {},
      "companyStats": {}
    }
  }
  ```

---

## Newsletter Routes (`/api/newsletter`)

### 1. Subscribe to Newsletter
- **POST** `/api/newsletter/subscribe`
- **Access**: Public
- **Body**: `{ email }`
- **Response**: `{ success: true, message }`

### 2. Unsubscribe from Newsletter
- **POST** `/api/newsletter/unsubscribe`
- **Access**: Public
- **Body**: `{ email }`
- **Response**: `{ success: true, message }`

### 3. Get Subscribers
- **GET** `/api/newsletter/subscribers?isActive=<boolean>`
- **Access**: Private (Admin only)
- **Response**: `{ success: true, count, data: [subscribers] }`

---

## Contact Routes (`/api/contact`)

### 1. Submit Contact Form
- **POST** `/api/contact/submit`
- **Access**: Public
- **Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "subject": "Question about pricing",
    "message": "I have a question...",
    "phone": "+1234567890",
    "company": "Company Name"
  }
  ```
- **Response**: `{ success: true, message, data: submission }`

### 2. Get Contact Submissions
- **GET** `/api/contact/submissions?status=<status>`
- **Access**: Private (Admin only)
- **Response**: `{ success: true, count, data: [submissions] }`

### 3. Update Contact Submission Status
- **PUT** `/api/contact/submissions/:id`
- **Access**: Private (Admin only)
- **Body**: `{ status: "New|In Progress|Resolved|Closed" }`
- **Response**: `{ success: true, data: submission }`

---

## Pages Routes (`/api/pages`)

### 1. Validate Page
- **GET** `/api/pages/validate-page?path=<path>`
- **Access**: Public
- **Response**: `{ success: true, data: { valid: true/false, redirect: "/" } }`

### 2. Get All Valid Pages
- **GET** `/api/pages`
- **Access**: Public
- **Response**: `{ success: true, data: { pages: [] } }`

---

## Currency Routes (`/api/currencies`)

All currency-related routes as per existing implementation.

---

## Error Responses

All endpoints follow consistent error response format:

```json
{
  "success": false,
  "message": "Error message description",
  "error": "Detailed error (only in development mode)"
}
```

## Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Authentication

Most routes require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## File Upload

For file upload endpoints (receipt upload, OCR processing):
- Use `multipart/form-data` content type
- Field name: `receipt`
- Supported formats: JPEG, JPG, PNG, PDF
- Maximum file size: 5MB
