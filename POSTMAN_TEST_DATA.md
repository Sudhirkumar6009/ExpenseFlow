# Expense Management API - Postman Test Data

## Base URL
```
http://localhost:5000
```

---

## 📝 AUTHENTICATION ENDPOINTS

### 1. Register First User (Creates Company + Admin User)

**Endpoint:** `POST /api/auth/register`

**Description:** Register the first admin user and create a new company

**Headers:**
```json
{
  "Content-Type": "application/json"
}
```

**Body (JSON):**
```json
{
  "email": "admin@acme.com",
  "password": "admin123",
  "firstName": "John",
  "lastName": "Admin",
  "role": "Admin",
  "companyName": "Acme Corporation",
  "defaultCurrency": "USD",
  "phone": "+1234567890",
  "department": "Management"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "6543210fedcba9876543210f",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Admin",
      "role": "Admin",
      "company": {
        "_id": "6543210fedcba9876543210e",
        "name": "Acme Corporation",
        "defaultCurrency": "USD"
      },
      "manager": null,
      "department": "Management",
      "phone": "+1234567890",
      "isActive": true,
      "createdAt": "2025-10-04T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 2. Register Manager (Join Existing Company)

**Endpoint:** `POST /api/auth/register`

**Headers:**
```json
{
  "Content-Type": "application/json"
}
```

**Body (JSON):**
```json
{
  "email": "manager@acme.com",
  "password": "manager123",
  "firstName": "Sarah",
  "lastName": "Manager",
  "role": "Manager",
  "companyId": "6543210fedcba9876543210e",
  "phone": "+1234567891",
  "department": "Sales"
}
```

**Note:** Replace `companyId` with the actual company ID from step 1

---

### 3. Register Employee (Join Existing Company with Manager)

**Endpoint:** `POST /api/auth/register`

**Headers:**
```json
{
  "Content-Type": "application/json"
}
```

**Body (JSON):**
```json
{
  "email": "employee@acme.com",
  "password": "employee123",
  "firstName": "Mike",
  "lastName": "Employee",
  "role": "Employee",
  "companyId": "6543210fedcba9876543210e",
  "managerId": "6543210fedcba9876543210f",
  "phone": "+1234567892",
  "department": "Sales"
}
```

**Note:** 
- Replace `companyId` with the actual company ID
- Replace `managerId` with the manager's user ID from step 2

---

### 4. Login User

**Endpoint:** `POST /api/auth/login`

**Headers:**
```json
{
  "Content-Type": "application/json"
}
```

**Body (JSON):**
```json
{
  "email": "admin@acme.com",
  "password": "admin123"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "6543210fedcba9876543210f",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Admin",
      "role": "Admin",
      "company": {
        "_id": "6543210fedcba9876543210e",
        "name": "Acme Corporation",
        "defaultCurrency": "USD"
      },
      "lastLogin": "2025-10-04T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 5. Get Current User Profile

**Endpoint:** `GET /api/auth/me`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Note:** Replace the token with the actual token from login response

**Expected Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "6543210fedcba9876543210f",
    "email": "admin@acme.com",
    "firstName": "John",
    "lastName": "Admin",
    "role": "Admin",
    "company": {
      "_id": "6543210fedcba9876543210e",
      "name": "Acme Corporation",
      "defaultCurrency": "USD"
    },
    "manager": null
  }
}
```

---

### 6. Update Profile

**Endpoint:** `PUT /api/auth/updateprofile`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

**Body (JSON):**
```json
{
  "firstName": "John",
  "lastName": "Administrator",
  "phone": "+1234567899",
  "department": "Executive Management"
}
```

---

### 7. Change Password

**Endpoint:** `PUT /api/auth/changepassword`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

**Body (JSON):**
```json
{
  "currentPassword": "admin123",
  "newPassword": "newadmin123"
}
```

---

## 👥 USER MANAGEMENT ENDPOINTS (Admin Only)

### 8. Get All Users

**Endpoint:** `GET /api/users`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_ADMIN_TOKEN_HERE"
}
```

**Query Parameters (Optional):**
- `role`: Filter by role (Admin, Manager, Employee)
- `isActive`: Filter by active status (true/false)

**Examples:**
```
GET /api/users
GET /api/users?role=Manager
GET /api/users?isActive=true
GET /api/users?role=Employee&isActive=true
```

---

### 9. Get Single User

**Endpoint:** `GET /api/users/:id`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

**Example:**
```
GET /api/users/6543210fedcba9876543210f
```

---

### 10. Update User (Admin Only)

**Endpoint:** `PUT /api/users/:id`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_ADMIN_TOKEN_HERE"
}
```

**Body (JSON):**
```json
{
  "firstName": "Updated",
  "lastName": "Name",
  "role": "Manager",
  "department": "Operations",
  "isActive": true
}
```

---

### 11. Delete User (Admin Only)

**Endpoint:** `DELETE /api/users/:id`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_ADMIN_TOKEN_HERE"
}
```

**Example:**
```
DELETE /api/users/6543210fedcba9876543210f
```

---

### 12. Get Users by Manager

**Endpoint:** `GET /api/users/manager/:managerId`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

**Example:**
```
GET /api/users/manager/6543210fedcba9876543210f
```

---

## 🧪 COMPLETE TEST SCENARIO

### Step 1: Create Company and Admin User
```json
POST /api/auth/register
{
  "email": "admin@techcorp.com",
  "password": "Admin@123",
  "firstName": "Alice",
  "lastName": "Anderson",
  "role": "Admin",
  "companyName": "TechCorp Inc",
  "defaultCurrency": "USD",
  "phone": "+1-555-0001",
  "department": "Executive"
}
```
**Save the token and company ID from response!**

---

### Step 2: Create Manager User
```json
POST /api/auth/register
{
  "email": "bob.manager@techcorp.com",
  "password": "Manager@123",
  "firstName": "Bob",
  "lastName": "Brown",
  "role": "Manager",
  "companyId": "YOUR_COMPANY_ID_HERE",
  "phone": "+1-555-0002",
  "department": "Engineering"
}
```
**Save the manager's user ID!**

---

### Step 3: Create Employee Users
```json
POST /api/auth/register
{
  "email": "charlie.dev@techcorp.com",
  "password": "Dev@123",
  "firstName": "Charlie",
  "lastName": "Chen",
  "role": "Employee",
  "companyId": "YOUR_COMPANY_ID_HERE",
  "managerId": "YOUR_MANAGER_ID_HERE",
  "phone": "+1-555-0003",
  "department": "Engineering"
}
```

```json
POST /api/auth/register
{
  "email": "diana.dev@techcorp.com",
  "password": "Dev@123",
  "firstName": "Diana",
  "lastName": "Davis",
  "role": "Employee",
  "companyId": "YOUR_COMPANY_ID_HERE",
  "managerId": "YOUR_MANAGER_ID_HERE",
  "phone": "+1-555-0004",
  "department": "Engineering"
}
```

---

### Step 4: Login as Admin
```json
POST /api/auth/login
{
  "email": "admin@techcorp.com",
  "password": "Admin@123"
}
```
**Use the token from this response for admin operations!**

---

### Step 5: Get All Users (as Admin)
```
GET /api/users
Headers: Authorization: Bearer YOUR_ADMIN_TOKEN
```

---

### Step 6: Get Current User Profile
```
GET /api/auth/me
Headers: Authorization: Bearer YOUR_TOKEN
```

---

### Step 7: Update User Profile
```json
PUT /api/auth/updateprofile
Headers: Authorization: Bearer YOUR_TOKEN
{
  "firstName": "Alice",
  "lastName": "Anderson-Smith",
  "phone": "+1-555-0099"
}
```

---

### Step 8: Get Users by Manager
```
GET /api/users/manager/YOUR_MANAGER_ID_HERE
Headers: Authorization: Bearer YOUR_TOKEN
```

---

## ⚠️ ERROR RESPONSES

### 400 Bad Request
```json
{
  "success": false,
  "message": "User with this email already exists"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route. Please login."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "User role 'Employee' is not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Server error during registration"
}
```

---

## 📋 TESTING CHECKLIST

- [ ] Register admin user with new company
- [ ] Register manager with existing company
- [ ] Register employee with manager
- [ ] Login with all three users
- [ ] Get current user profile
- [ ] Update profile
- [ ] Change password
- [ ] Get all users (as admin)
- [ ] Get single user
- [ ] Update user (as admin)
- [ ] Get users by manager
- [ ] Test authorization (employee trying admin routes)
- [ ] Test invalid credentials
- [ ] Test duplicate email registration

---

## 🔑 QUICK REFERENCE

**Default Users for Testing:**

1. **Admin:**
   - Email: `admin@techcorp.com`
   - Password: `Admin@123`
   - Role: Admin

2. **Manager:**
   - Email: `bob.manager@techcorp.com`
   - Password: `Manager@123`
   - Role: Manager

3. **Employee:**
   - Email: `charlie.dev@techcorp.com`
   - Password: `Dev@123`
   - Role: Employee

**Remember:** Always include the `Authorization: Bearer <token>` header for protected routes!
