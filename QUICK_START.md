# 🎉 User Registration Feature - Quick Start Guide

## ✅ What's Been Created

### **1. Authentication System**
- ✅ User Registration (with company creation or joining)
- ✅ User Login with JWT tokens
- ✅ Password hashing with bcrypt
- ✅ Profile management
- ✅ Password change functionality

### **2. User Management**
- ✅ Get all users (Admin/Manager)
- ✅ Get single user
- ✅ Update user (Admin only)
- ✅ Delete user (Admin only)
- ✅ Get users by manager

### **3. Authorization & Security**
- ✅ JWT-based authentication
- ✅ Role-based access control (Admin, Manager, Employee)
- ✅ Protected routes middleware
- ✅ Company-level data isolation

---

## 🚀 Quick Test in Postman

### **Step 1: Register First Admin User (Creates Company)**

**POST** `http://localhost:5000/api/auth/register`

**Body:**
```json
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

**✅ Expected:** 
- Creates new company "TechCorp Inc"
- Creates admin user
- Returns JWT token
- Returns user data

**📝 Save from response:**
- `data.token` → Use for Authorization header
- `data.user.company._id` → Use as companyId for next users

---

### **Step 2: Register Manager**

**POST** `http://localhost:5000/api/auth/register`

**Body:**
```json
{
  "email": "bob.manager@techcorp.com",
  "password": "Manager@123",
  "firstName": "Bob",
  "lastName": "Brown",
  "role": "Manager",
  "companyId": "PASTE_COMPANY_ID_HERE",
  "phone": "+1-555-0002",
  "department": "Engineering"
}
```

**📝 Save from response:**
- `data.user._id` → Use as managerId for employees

---

### **Step 3: Register Employee**

**POST** `http://localhost:5000/api/auth/register`

**Body:**
```json
{
  "email": "charlie.dev@techcorp.com",
  "password": "Dev@123",
  "firstName": "Charlie",
  "lastName": "Chen",
  "role": "Employee",
  "companyId": "PASTE_COMPANY_ID_HERE",
  "managerId": "PASTE_MANAGER_ID_HERE",
  "phone": "+1-555-0003",
  "department": "Engineering"
}
```

---

### **Step 4: Login**

**POST** `http://localhost:5000/api/auth/login`

**Body:**
```json
{
  "email": "admin@techcorp.com",
  "password": "Admin@123"
}
```

**📝 Copy the token from response and use it in Authorization header!**

---

### **Step 5: Get Current User Profile**

**GET** `http://localhost:5000/api/auth/me`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

---

### **Step 6: Get All Users (Admin/Manager only)**

**GET** `http://localhost:5000/api/users`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## 📁 Files Created

```
server/
├── controllers/
│   ├── authController.js      ✅ Authentication logic
│   └── userController.js      ✅ User management logic
├── middleware/
│   └── auth.js                ✅ JWT & authorization middleware
├── routes/
│   ├── auth.js                ✅ Auth routes
│   └── users.js               ✅ User routes
└── app.js                     ✅ Updated with new routes

Root/
├── POSTMAN_TEST_DATA.md           ✅ Complete testing guide
├── Expense-Management-API.postman_collection.json  ✅ Import to Postman
└── QUICK_START.md                 ✅ This file
```

---

## 🔐 API Endpoints Summary

### **Public Routes (No Auth Required)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |

### **Protected Routes (Auth Required)**
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| GET | `/api/auth/me` | Get current user | All |
| PUT | `/api/auth/updateprofile` | Update profile | All |
| PUT | `/api/auth/changepassword` | Change password | All |
| GET | `/api/users` | Get all users | Admin, Manager |
| GET | `/api/users/:id` | Get single user | All |
| PUT | `/api/users/:id` | Update user | Admin |
| DELETE | `/api/users/:id` | Delete user | Admin |
| GET | `/api/users/manager/:managerId` | Get team members | All |

---

## 🎯 Test Scenarios

### ✅ **Scenario 1: Complete Registration Flow**
1. Register admin (creates company)
2. Login as admin
3. Register manager with companyId
4. Register employee with companyId and managerId
5. Get all users as admin

### ✅ **Scenario 2: Authentication & Authorization**
1. Login as employee
2. Try to access `/api/users` (should work for viewing)
3. Try to update another user (should fail - admin only)
4. Update own profile (should work)

### ✅ **Scenario 3: Manager Hierarchy**
1. Login as manager
2. Get users by manager ID
3. View team members
4. Update team member info (admin only, should fail)

---

## 📋 Import Postman Collection

1. Open Postman
2. Click **Import**
3. Select file: `Expense-Management-API.postman_collection.json`
4. Collection will be imported with all endpoints
5. Set variables:
   - `base_url`: `http://localhost:5000`
   - `token`: (will be set after login)
   - `company_id`: (will be set after first registration)

---

## 🔑 Test Credentials

**Admin:**
- Email: `admin@techcorp.com`
- Password: `Admin@123`

**Manager:**
- Email: `bob.manager@techcorp.com`
- Password: `Manager@123`

**Employee:**
- Email: `charlie.dev@techcorp.com`
- Password: `Dev@123`

---

## 🐛 Common Issues & Solutions

### **Issue: "User already exists"**
**Solution:** Email must be unique. Use different email or login with existing user.

### **Issue: "Not authorized"**
**Solution:** 
1. Make sure you're logged in
2. Copy the token from login response
3. Add header: `Authorization: Bearer YOUR_TOKEN`

### **Issue: "Company not found"**
**Solution:** Use correct companyId from first user registration response.

### **Issue: "Manager not found"**
**Solution:** 
1. Register manager first
2. Get manager's user ID from response
3. Use that ID when registering employee

---

## 📊 Server Status

**Server URL:** `http://localhost:5000`
**Status:** ✅ Running with nodemon
**Database:** ✅ MongoDB Atlas Connected

---

## 🎨 Response Format

### **Success Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "token": "eyJhbGc..."
  }
}
```

### **Error Response:**
```json
{
  "success": false,
  "message": "Error description here"
}
```

---

## 🚀 Next Steps

After testing registration:
1. ✅ User registration - **DONE**
2. ⏭️ Implement expense management
3. ⏭️ Implement approval workflows
4. ⏭️ Add file upload for receipts
5. ⏭️ Build React frontend

---

## 📞 Need Help?

Check these files for detailed information:
- **Complete API Docs:** `POSTMAN_TEST_DATA.md`
- **Project Structure:** `PROJECT_STRUCTURE.md`
- **Database Schemas:** `SCHEMAS_DOCUMENTATION.md`

---

**Happy Testing! 🎉**
