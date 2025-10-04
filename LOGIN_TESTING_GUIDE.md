# 🔐 Complete Login Testing Guide for All User Roles

## 🎯 Server Status
- **URL:** `http://localhost:5000`
- **Status:** ✅ Running
- **Database:** ✅ MongoDB Atlas Connected

---

## 📝 **STEP-BY-STEP LOGIN TESTING**

### **Phase 1: Create Test Users**

#### **1.1 Register Admin User (Creates Company)**

**Endpoint:** `POST http://localhost:5000/api/auth/register`

**Headers:**
```json
{
  "Content-Type": "application/json"
}
```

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

**✅ Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "67001a1b2c3d4e5f6g7h8i9j",
      "email": "admin@techcorp.com",
      "firstName": "Alice",
      "lastName": "Anderson",
      "role": "Admin",
      "company": {
        "_id": "67001k2l3m4n5o6p7q8r9s0t",
        "name": "TechCorp Inc",
        "defaultCurrency": "USD"
      },
      "manager": null,
      "isActive": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**📌 SAVE THESE:**
- Company ID: `67001k2l3m4n5o6p7q8r9s0t`
- Admin Token: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

---

#### **1.2 Register Manager User**

**Endpoint:** `POST http://localhost:5000/api/auth/register`

**Body:**
```json
{
  "email": "bob.manager@techcorp.com",
  "password": "Manager@123",
  "firstName": "Bob",
  "lastName": "Brown",
  "role": "Manager",
  "companyId": "67001k2l3m4n5o6p7q8r9s0t",
  "phone": "+1-555-0002",
  "department": "Engineering"
}
```

**📌 SAVE:**
- Manager User ID: From response `data.user._id`
- Manager Token: From response `data.token`

---

#### **1.3 Register Employee User**

**Endpoint:** `POST http://localhost:5000/api/auth/register`

**Body:**
```json
{
  "email": "charlie.dev@techcorp.com",
  "password": "Dev@123",
  "firstName": "Charlie",
  "lastName": "Chen",
  "role": "Employee",
  "companyId": "67001k2l3m4n5o6p7q8r9s0t",
  "managerId": "PASTE_MANAGER_USER_ID_HERE",
  "phone": "+1-555-0003",
  "department": "Engineering"
}
```

**📌 SAVE:**
- Employee Token: From response `data.token`

---

## 🔑 **Phase 2: Login Testing for Each Role**

### **2.1 Login as ADMIN**

**Endpoint:** `POST http://localhost:5000/api/auth/login`

**Headers:**
```json
{
  "Content-Type": "application/json"
}
```

**Body:**
```json
{
  "email": "admin@techcorp.com",
  "password": "Admin@123"
}
```

**✅ Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "67001a1b2c3d4e5f6g7h8i9j",
      "email": "admin@techcorp.com",
      "firstName": "Alice",
      "lastName": "Anderson",
      "role": "Admin",
      "company": {
        "_id": "67001k2l3m4n5o6p7q8r9s0t",
        "name": "TechCorp Inc",
        "defaultCurrency": "USD"
      },
      "manager": null,
      "department": "Executive",
      "phone": "+1-555-0001",
      "isActive": true,
      "lastLogin": "2025-10-04T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**🔍 What to Verify:**
- ✅ `role` is "Admin"
- ✅ `token` is returned
- ✅ `lastLogin` timestamp is updated
- ✅ No password in response

---

### **2.2 Login as MANAGER**

**Endpoint:** `POST http://localhost:5000/api/auth/login`

**Body:**
```json
{
  "email": "bob.manager@techcorp.com",
  "password": "Manager@123"
}
```

**✅ Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "67002a1b2c3d4e5f6g7h8i9k",
      "email": "bob.manager@techcorp.com",
      "firstName": "Bob",
      "lastName": "Brown",
      "role": "Manager",
      "company": {
        "_id": "67001k2l3m4n5o6p7q8r9s0t",
        "name": "TechCorp Inc",
        "defaultCurrency": "USD"
      },
      "manager": null,
      "department": "Engineering",
      "isActive": true,
      "lastLogin": "2025-10-04T10:35:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**🔍 What to Verify:**
- ✅ `role` is "Manager"
- ✅ Token is different from Admin's token
- ✅ Same company as Admin

---

### **2.3 Login as EMPLOYEE**

**Endpoint:** `POST http://localhost:5000/api/auth/login`

**Body:**
```json
{
  "email": "charlie.dev@techcorp.com",
  "password": "Dev@123"
}
```

**✅ Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "67003a1b2c3d4e5f6g7h8i9l",
      "email": "charlie.dev@techcorp.com",
      "firstName": "Charlie",
      "lastName": "Chen",
      "role": "Employee",
      "company": {
        "_id": "67001k2l3m4n5o6p7q8r9s0t",
        "name": "TechCorp Inc",
        "defaultCurrency": "USD"
      },
      "manager": {
        "_id": "67002a1b2c3d4e5f6g7h8i9k",
        "firstName": "Bob",
        "lastName": "Brown",
        "email": "bob.manager@techcorp.com"
      },
      "department": "Engineering",
      "isActive": true,
      "lastLogin": "2025-10-04T10:40:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**🔍 What to Verify:**
- ✅ `role` is "Employee"
- ✅ `manager` object is populated with manager details
- ✅ Token is unique

---

## 🧪 **Phase 3: Test Login Features**

### **3.1 Get Current User Profile (Admin)**

**Endpoint:** `GET http://localhost:5000/api/auth/me`

**Headers:**
```json
{
  "Authorization": "Bearer PASTE_ADMIN_TOKEN_HERE"
}
```

**✅ Expected:** Returns admin user profile

---

### **3.2 Get Current User Profile (Manager)**

**Endpoint:** `GET http://localhost:5000/api/auth/me`

**Headers:**
```json
{
  "Authorization": "Bearer PASTE_MANAGER_TOKEN_HERE"
}
```

**✅ Expected:** Returns manager user profile

---

### **3.3 Get Current User Profile (Employee)**

**Endpoint:** `GET http://localhost:5000/api/auth/me`

**Headers:**
```json
{
  "Authorization": "Bearer PASTE_EMPLOYEE_TOKEN_HERE"
}
```

**✅ Expected:** Returns employee user profile with manager details

---

### **3.4 Logout**

**Endpoint:** `POST http://localhost:5000/api/auth/logout`

**Headers:**
```json
{
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

**✅ Expected:**
```json
{
  "success": true,
  "message": "Logged out successfully. Please remove the token from client side.",
  "data": {}
}
```

---

## ❌ **Phase 4: Test Error Scenarios**

### **4.1 Login with Wrong Password**

**Endpoint:** `POST http://localhost:5000/api/auth/login`

**Body:**
```json
{
  "email": "admin@techcorp.com",
  "password": "WrongPassword"
}
```

**❌ Expected (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### **4.2 Login with Non-Existent Email**

**Body:**
```json
{
  "email": "notexist@techcorp.com",
  "password": "Admin@123"
}
```

**❌ Expected (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### **4.3 Login Without Email**

**Body:**
```json
{
  "password": "Admin@123"
}
```

**❌ Expected (400):**
```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

---

### **4.4 Login Without Password**

**Body:**
```json
{
  "email": "admin@techcorp.com"
}
```

**❌ Expected (400):**
```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

---

### **4.5 Access Protected Route Without Token**

**Endpoint:** `GET http://localhost:5000/api/auth/me`

**No Authorization Header**

**❌ Expected (401):**
```json
{
  "success": false,
  "message": "Not authorized to access this route. Please login."
}
```

---

### **4.6 Access Protected Route with Invalid Token**

**Headers:**
```json
{
  "Authorization": "Bearer invalid_token_here"
}
```

**❌ Expected (401):**
```json
{
  "success": false,
  "message": "Invalid token. Please login again."
}
```

---

## 🎯 **Phase 5: Role-Based Access Testing**

### **5.1 Admin Accessing User Management**

**Endpoint:** `GET http://localhost:5000/api/users`

**Headers:**
```json
{
  "Authorization": "Bearer ADMIN_TOKEN"
}
```

**✅ Expected:** Success - Returns all users

---

### **5.2 Manager Accessing User Management**

**Endpoint:** `GET http://localhost:5000/api/users`

**Headers:**
```json
{
  "Authorization": "Bearer MANAGER_TOKEN"
}
```

**✅ Expected:** Success - Returns all users in company

---

### **5.3 Employee Accessing User Management**

**Endpoint:** `GET http://localhost:5000/api/users`

**Headers:**
```json
{
  "Authorization": "Bearer EMPLOYEE_TOKEN"
}
```

**❌ Expected (403):**
```json
{
  "success": false,
  "message": "User role 'Employee' is not authorized to access this route"
}
```

---

### **5.4 Employee Trying to Update Another User**

**Endpoint:** `PUT http://localhost:5000/api/users/SOME_USER_ID`

**Headers:**
```json
{
  "Authorization": "Bearer EMPLOYEE_TOKEN"
}
```

**❌ Expected (403):**
```json
{
  "success": false,
  "message": "User role 'Employee' is not authorized to access this route"
}
```

---

### **5.5 Manager Trying to Delete User**

**Endpoint:** `DELETE http://localhost:5000/api/users/SOME_USER_ID`

**Headers:**
```json
{
  "Authorization": "Bearer MANAGER_TOKEN"
}
```

**❌ Expected (403):**
```json
{
  "success": false,
  "message": "User role 'Manager' is not authorized to access this route"
}
```

---

## 📊 **Testing Summary Table**

| Test Case | Endpoint | User Role | Expected Result |
|-----------|----------|-----------|-----------------|
| Login Admin | POST /api/auth/login | Admin | ✅ Success + Token |
| Login Manager | POST /api/auth/login | Manager | ✅ Success + Token |
| Login Employee | POST /api/auth/login | Employee | ✅ Success + Token |
| Wrong Password | POST /api/auth/login | Any | ❌ 401 Invalid credentials |
| Non-existent Email | POST /api/auth/login | Any | ❌ 401 Invalid credentials |
| Get Profile (Admin) | GET /api/auth/me | Admin | ✅ Admin profile |
| Get Profile (Manager) | GET /api/auth/me | Manager | ✅ Manager profile |
| Get Profile (Employee) | GET /api/auth/me | Employee | ✅ Employee profile |
| Access Users (Admin) | GET /api/users | Admin | ✅ All users |
| Access Users (Manager) | GET /api/users | Manager | ✅ All users |
| Access Users (Employee) | GET /api/users | Employee | ❌ 403 Forbidden |
| Update User (Admin) | PUT /api/users/:id | Admin | ✅ Success |
| Update User (Employee) | PUT /api/users/:id | Employee | ❌ 403 Forbidden |
| Delete User (Admin) | DELETE /api/users/:id | Admin | ✅ Success |
| Delete User (Manager) | DELETE /api/users/:id | Manager | ❌ 403 Forbidden |

---

## 🔑 **Quick Copy-Paste Test Credentials**

### **Admin Login**
```json
{
  "email": "admin@techcorp.com",
  "password": "Admin@123"
}
```

### **Manager Login**
```json
{
  "email": "bob.manager@techcorp.com",
  "password": "Manager@123"
}
```

### **Employee Login**
```json
{
  "email": "charlie.dev@techcorp.com",
  "password": "Dev@123"
}
```

---

## ✅ **Testing Checklist**

- [ ] Register Admin user
- [ ] Register Manager user
- [ ] Register Employee user
- [ ] Login as Admin
- [ ] Login as Manager
- [ ] Login as Employee
- [ ] Get profile for each role
- [ ] Test wrong password
- [ ] Test non-existent email
- [ ] Test missing credentials
- [ ] Test without token
- [ ] Test with invalid token
- [ ] Admin can access all routes
- [ ] Manager can access user list
- [ ] Employee cannot access admin routes
- [ ] Logout functionality

---

## 🎉 **All Login Features**

✅ **Registration** - Create users with different roles  
✅ **Login** - Authenticate users and return JWT token  
✅ **Get Profile** - Retrieve current user information  
✅ **Update Profile** - Update user's own profile  
✅ **Change Password** - Secure password updates  
✅ **Logout** - Clear session  
✅ **Role-Based Access** - Different permissions for Admin/Manager/Employee  
✅ **Token Validation** - Secure route protection  
✅ **Password Hashing** - Bcrypt security  
✅ **Last Login Tracking** - Monitor user activity  

---

**Ready to test! 🚀**
