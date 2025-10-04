# 🚀 LOGIN API - QUICK REFERENCE

## 📍 Base URL
```
http://localhost:5000
```

---

## 1️⃣ **LOGIN (All User Types)**

### **Endpoint**
```
POST /api/auth/login
```

### **Request Body**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### **Response (Success - 200)**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "Admin|Manager|Employee",
      "company": {
        "_id": "company_id",
        "name": "Company Name",
        "defaultCurrency": "USD"
      },
      "manager": { /* if employee */ },
      "lastLogin": "2025-10-04T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 🎯 **TEST USERS - COPY & PASTE**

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

## 2️⃣ **GET CURRENT USER PROFILE**

### **Endpoint**
```
GET /api/auth/me
```

### **Headers**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

### **Response (Success - 200)**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "Admin",
    "company": { ... },
    "manager": { ... }
  }
}
```

---

## 3️⃣ **LOGOUT**

### **Endpoint**
```
POST /api/auth/logout
```

### **Headers**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

### **Response (Success - 200)**
```json
{
  "success": true,
  "message": "Logged out successfully. Please remove the token from client side.",
  "data": {}
}
```

---

## 4️⃣ **UPDATE PROFILE**

### **Endpoint**
```
PUT /api/auth/updateprofile
```

### **Headers**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

### **Request Body**
```json
{
  "firstName": "Updated",
  "lastName": "Name",
  "phone": "+1234567890",
  "department": "New Department"
}
```

---

## 5️⃣ **CHANGE PASSWORD**

### **Endpoint**
```
PUT /api/auth/changepassword
```

### **Headers**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

### **Request Body**
```json
{
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword123"
}
```

---

## ❌ **ERROR RESPONSES**

### **Invalid Credentials (401)**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### **Missing Fields (400)**
```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

### **Not Authorized (401)**
```json
{
  "success": false,
  "message": "Not authorized to access this route. Please login."
}
```

### **Account Deactivated (401)**
```json
{
  "success": false,
  "message": "Your account has been deactivated. Please contact administrator."
}
```

### **Invalid Token (401)**
```json
{
  "success": false,
  "message": "Invalid token. Please login again."
}
```

### **Token Expired (401)**
```json
{
  "success": false,
  "message": "Token expired. Please login again."
}
```

---

## 📊 **ROLE-BASED FEATURES**

| Feature | Admin | Manager | Employee |
|---------|-------|---------|----------|
| Login | ✅ | ✅ | ✅ |
| Get Profile | ✅ | ✅ | ✅ |
| Update Own Profile | ✅ | ✅ | ✅ |
| Change Password | ✅ | ✅ | ✅ |
| Logout | ✅ | ✅ | ✅ |
| View All Users | ✅ | ✅ | ❌ |
| Update Any User | ✅ | ❌ | ❌ |
| Delete User | ✅ | ❌ | ❌ |

---

## 🔐 **TOKEN USAGE**

After login, use the token in all protected routes:

### **Header Format**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### **Token Expiration**
- Default: 30 days
- Configure in `.env`: `JWT_EXPIRE=30d`

---

## ✅ **QUICK TEST WORKFLOW**

### **1. Login as Admin**
```bash
POST /api/auth/login
{
  "email": "admin@techcorp.com",
  "password": "Admin@123"
}
```
**→ Copy the token from response**

### **2. Get Profile**
```bash
GET /api/auth/me
Header: Authorization: Bearer YOUR_TOKEN
```

### **3. Get All Users**
```bash
GET /api/users
Header: Authorization: Bearer YOUR_TOKEN
```

### **4. Update Profile**
```bash
PUT /api/auth/updateprofile
Header: Authorization: Bearer YOUR_TOKEN
{
  "firstName": "Updated",
  "phone": "+9999999999"
}
```

### **5. Logout**
```bash
POST /api/auth/logout
Header: Authorization: Bearer YOUR_TOKEN
```

---

## 🎯 **WHAT'S IMPLEMENTED**

✅ Login for Admin, Manager, Employee  
✅ JWT token generation  
✅ Token-based authentication  
✅ Role-based authorization  
✅ Password verification  
✅ Last login tracking  
✅ Get current user profile  
✅ Update profile  
✅ Change password  
✅ Logout functionality  
✅ Account status check  
✅ Password hashing (bcrypt)  
✅ Secure error messages  

---

## 📱 **Postman Collection**

Import this file for pre-configured requests:
```
Expense-Management-API.postman_collection.json
```

---

## 🔗 **Related Endpoints**

- **Registration:** `POST /api/auth/register`
- **Get Users:** `GET /api/users`
- **Update User:** `PUT /api/users/:id`
- **Delete User:** `DELETE /api/users/:id`

---

**Server Status:** ✅ Running on `http://localhost:5000`

**All user types can login successfully! 🎉**
