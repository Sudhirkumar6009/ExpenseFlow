# 🔐 Authentication Flow Documentation

## Overview
This document explains the **complete authentication and user management system** for your Expense Management Application.

---

## 🎯 Authentication Requirements (As Per Your Specifications)

### **Who Can Register?**
✅ **Admin ONLY** can self-register (sign up)
❌ **Manager & Employee CANNOT** self-register

### **How Are Users Created?**
1. **Admin** signs up → Creates **Company** + **Admin User**
2. **Admin** creates **Manager** accounts with credentials
3. **Admin** creates **Employee** accounts with credentials
4. **Manager & Employee** login with **Admin-generated credentials**

---

## 🔄 Complete Flow

### **Step 1: Admin Registration** (First Time Only)
```
Route: POST /api/auth/register/admin
Access: Public

Admin fills form with:
├── First Name & Last Name
├── Email
├── Password
├── Company Name (Required)
├── Country (Sets company's default currency)
└── Phone (Optional)

Result:
✅ New Company created
✅ Admin user created with role: "Admin"
✅ JWT token returned
✅ Auto-login to dashboard
```

### **Step 2: Admin Creates Manager/Employee**
```
Route: POST /api/users
Access: Private (Admin Only)

Admin fills form with:
├── First Name & Last Name
├── Email
├── Password (Admin generates this)
├── Role (Manager or Employee)
├── Manager ID (For employees - assign their manager)
├── Department (Optional)
└── Phone (Optional)

Result:
✅ New user created in Admin's company
✅ Credentials shared with user (email + password)
```

### **Step 3: Manager/Employee Login**
```
Route: POST /api/auth/login
Access: Public

User logs in with:
├── Email (Given by Admin)
└── Password (Given by Admin)

Result:
✅ JWT token returned
✅ Access to dashboard based on role
```

---

## 📋 API Endpoints

### **1. Admin Registration**
```http
POST /api/auth/register/admin
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "admin@company.com",
  "password": "securepass123",
  "companyName": "Acme Corporation",
  "country": "United States",
  "phone": "+1234567890"
}

Response (201):
{
  "success": true,
  "message": "Admin registered successfully. Company created.",
  "data": {
    "user": {
      "_id": "...",
      "email": "admin@company.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "Admin",
      "company": {
        "_id": "...",
        "name": "Acme Corporation",
        "defaultCurrency": "USD"
      }
    },
    "token": "jwt_token_here"
  }
}
```

### **2. Create Manager/Employee (Admin Only)**
```http
POST /api/users
Authorization: Bearer {admin_jwt_token}
Content-Type: application/json

{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@company.com",
  "password": "temppass123",
  "role": "Manager",
  "department": "Finance",
  "phone": "+1234567891"
}

Response (201):
{
  "success": true,
  "message": "Manager created successfully",
  "data": {
    "_id": "...",
    "email": "jane@company.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "role": "Manager",
    "company": { ... }
  }
}
```

### **3. Login (All Roles)**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "jane@company.com",
  "password": "temppass123"
}

Response (200):
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "...",
      "email": "jane@company.com",
      "role": "Manager",
      "company": { ... }
    },
    "token": "jwt_token_here"
  }
}
```

---

## 🎨 Frontend Pages

### **Current Structure**
```
/auth/signup       → Should be ADMIN-ONLY registration
/auth/login        → Used by ALL roles (Admin, Manager, Employee)
/dashboard         → Role-based dashboard

Admin Dashboard:
├── Create Users (Manager/Employee)
├── Manage Approval Flows
├── View All Expenses
└── Override Approvals
```

---

## 🔧 What Needs to Be Updated

### **Backend** ✅ ALREADY UPDATED
- ✅ Changed `/api/auth/register` → `/api/auth/register/admin`
- ✅ Added `registerAdmin()` function (creates Company + Admin)
- ✅ Added `POST /api/users` route (Admin creates Manager/Employee)
- ✅ Added `createUser()` function in userController

### **Frontend** ⏳ NEEDS UPDATING

#### **1. Signup Page** (`client/src/app/auth/signup/page.tsx`)
Update to:
- Change title to "Admin Registration"
- Add **Company Name** field (required)
- Add **Country** field (required - for currency)
- Add **First Name & Last Name** fields (instead of single name field)
- Remove social signup buttons (or keep for future)
- Update API call to `/api/auth/register/admin`

#### **2. API Client** (`client/src/lib/api.ts`)
Update:
```typescript
// Change this:
async signup(name, email, password, country, faceData) {
  const response = await this.client.post('/auth/register', {
    name, email, password, country, faceData
  });
  // ...
}

// To this:
async signupAdmin(firstName, lastName, email, password, companyName, country, phone) {
  const response = await this.client.post('/auth/register/admin', {
    firstName,
    lastName,
    email,
    password,
    companyName,
    country,
    phone
  });
  // ...
}

// Add new method:
async createUser(userData) {
  const response = await this.client.post('/users', userData);
  return response.data;
}
```

#### **3. Dashboard - Add User Management** (Admin Only)
Create new component: `client/src/components/admin/CreateUserForm.tsx`
- Form to create Manager/Employee
- Fields: firstName, lastName, email, password, role, managerId, department, phone
- Only visible to Admin role

---

## 🚀 Quick Fix Commands

### **Update Git to Exclude node_modules** (Your Current Issue)
```powershell
# Cancel current push (if still running): Ctrl+C

# Remove node_modules from Git tracking
cd D:\Projects\Expense-Management-Odoo
git rm -rf --cached client/node_modules
git rm -rf --cached client/.next

# Commit the removal
git add .
git commit -m "Remove node_modules and build files from tracking"

# Force push (rewrites history)
git push origin main --force
```

---

## 📝 Next Steps

1. ✅ **Git Issue Fixed** - Remove `node_modules` from tracking
2. ⏳ **Update Frontend Signup** - Make it Admin-only registration
3. ⏳ **Add User Management UI** - Admin dashboard to create Manager/Employee
4. ⏳ **Connect APIs** - Update `api.ts` with new endpoints
5. ⏳ **Test Flow** - Register Admin → Create Manager → Manager Login

---

## 🎯 Complete User Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    FIRST TIME SETUP                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Admin Signs Up  │
                    │  (/auth/signup) │
                    └────────┬────────┘
                             │
                             ▼
              ┌──────────────────────────┐
              │  Company + Admin Created │
              │ Company Currency Set     │
              └──────────┬───────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │ Admin Logs In        │
              │ (Auto after signup)  │
              └──────────┬───────────┘
                         │
                         ▼
┌────────────────────────────────────────────────────────────┐
│                   ADMIN DASHBOARD                           │
│                                                             │
│  [Create Manager] [Create Employee] [View Expenses]        │
└──────────────────────┬─────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
┌───────────────┐           ┌──────────────────┐
│ Create Manager│           │ Create Employee  │
│  - Email      │           │  - Email         │
│  - Password   │           │  - Password      │
│  - Name       │           │  - Name          │
│  - Department │           │  - Manager       │
└───────┬───────┘           │  - Department    │
        │                   └────────┬─────────┘
        │                            │
        │  Share credentials         │
        └──────────┬─────────────────┘
                   │
                   ▼
         ┌─────────────────────┐
         │  Manager/Employee   │
         │  Logs In with       │
         │  Admin credentials  │
         │   (/auth/login)     │
         └─────────┬───────────┘
                   │
                   ▼
         ┌─────────────────────┐
         │  Role-Based         │
         │  Dashboard Access   │
         └─────────────────────┘
```

---

## 💡 Key Points

1. **Only Admin can self-register** - Creates company on first signup
2. **Admin creates all other users** - With credentials
3. **Manager & Employee cannot self-register** - Must be created by Admin
4. **Company currency is set based on country** - During admin signup
5. **One company per admin signup** - Company name must be unique

---

## 🔒 Security Notes

- All passwords are hashed with bcrypt before storage
- JWT tokens expire after 30 days (configurable)
- Protected routes require valid JWT token
- Role-based access control (RBAC) implemented
- Admin can deactivate users (isActive flag)

---

## 📞 Support

For issues or questions:
- Check backend logs: `server/logs/`
- Verify environment variables: `server/.env`
- Test API endpoints with Postman/Thunder Client
- Review validation errors in API responses

---

**Last Updated:** October 4, 2025
**Version:** 1.0
**Author:** GitHub Copilot
