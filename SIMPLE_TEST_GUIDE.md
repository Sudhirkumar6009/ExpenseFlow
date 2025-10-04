# 🎯 Simple Postman Test - Copy & Paste Ready

## ⚡ Quick Start (3 Steps)

### **1️⃣ Register Admin (Creates Company)**

**URL:** `POST http://localhost:5000/api/auth/register`

**Copy this JSON:**
```json
{
  "email": "admin@acme.com",
  "password": "admin123",
  "firstName": "John",
  "lastName": "Admin",
  "role": "Admin",
  "companyName": "Acme Corporation",
  "defaultCurrency": "USD"
}
```

**✅ After sending, you'll get:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "67001234abcd...",
      "company": {
        "_id": "67005678efgh...",
        "name": "Acme Corporation"
      }
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5..."
  }
}
```

**📝 IMPORTANT: Copy these from response:**
- `data.token` → Save this!
- `data.user.company._id` → Save this!

---

### **2️⃣ Login**

**URL:** `POST http://localhost:5000/api/auth/login`

**Copy this JSON:**
```json
{
  "email": "admin@acme.com",
  "password": "admin123"
}
```

**✅ You'll get a token - copy it!**

---

### **3️⃣ Get Your Profile**

**URL:** `GET http://localhost:5000/api/auth/me`

**Add Header:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```
(Replace YOUR_TOKEN_HERE with the token from step 2)

---

## 📝 More Test Users

### **Manager User**

**URL:** `POST http://localhost:5000/api/auth/register`

**Copy this (replace COMPANY_ID):**
```json
{
  "email": "manager@acme.com",
  "password": "manager123",
  "firstName": "Sarah",
  "lastName": "Manager",
  "role": "Manager",
  "companyId": "PASTE_COMPANY_ID_HERE",
  "department": "Sales"
}
```

---

### **Employee User**

**URL:** `POST http://localhost:5000/api/auth/register`

**Copy this (replace IDs):**
```json
{
  "email": "employee@acme.com",
  "password": "employee123",
  "firstName": "Mike",
  "lastName": "Employee",
  "role": "Employee",
  "companyId": "PASTE_COMPANY_ID_HERE",
  "managerId": "PASTE_MANAGER_ID_HERE",
  "department": "Sales"
}
```

---

## 🔍 Test Admin Features

### **Get All Users**

**URL:** `GET http://localhost:5000/api/users`

**Header:**
```
Authorization: Bearer YOUR_ADMIN_TOKEN
```

---

### **Update User Profile**

**URL:** `PUT http://localhost:5000/api/auth/updateprofile`

**Header:**
```
Authorization: Bearer YOUR_TOKEN
```

**Body:**
```json
{
  "firstName": "John",
  "lastName": "Administrator",
  "phone": "+1234567890"
}
```

---

### **Change Password**

**URL:** `PUT http://localhost:5000/api/auth/changepassword`

**Header:**
```
Authorization: Bearer YOUR_TOKEN
```

**Body:**
```json
{
  "currentPassword": "admin123",
  "newPassword": "newadmin123"
}
```

---

## ❌ Common Errors & Fixes

### Error: "User already exists"
**Fix:** Email is already registered. Use different email or login.

### Error: "Not authorized"
**Fix:** Add Authorization header with Bearer token

### Error: "Company not found"
**Fix:** Use the company ID from the first admin registration

---

## 📲 Postman Collection

**Import this file into Postman:**
`Expense-Management-API.postman_collection.json`

**Steps:**
1. Open Postman
2. Click "Import" button
3. Select the JSON file
4. All endpoints will be ready!

---

## ✅ Server Running

- **URL:** http://localhost:5000
- **Status:** ✅ Active
- **Database:** ✅ Connected to MongoDB Atlas

---

## 🎯 Quick Test Checklist

- [ ] Register admin user
- [ ] Login with admin
- [ ] Get profile (GET /api/auth/me)
- [ ] Register manager
- [ ] Register employee
- [ ] Get all users
- [ ] Update profile
- [ ] Test with wrong password (should fail)
- [ ] Test employee accessing admin routes (should fail)

---

**That's it! You're ready to test! 🚀**
