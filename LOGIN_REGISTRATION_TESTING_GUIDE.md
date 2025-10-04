# 🔑 LOGIN & REGISTRATION - COMPLETE TESTING GUIDE

## ✅ ISSUE FIXED

### Problem Identified:
1. **Signup page was NOT calling the API** - It had a fake timeout instead of actual API call
2. **Form fields mismatch** - Frontend was sending `name`, `company` but backend expects `firstName`, `lastName`, `companyName`, `country`
3. **Existing users in database** - Were manually created, so passwords are unknown

### Solution Applied:
✅ Updated signup page to call `api.signupAdmin()` with correct parameters  
✅ Changed form to collect: `firstName`, `lastName`, `companyName`, `country`, `phone`, `email`, `password`  
✅ Added proper validation (6+ characters password, required fields)  
✅ Fixed error handling and success redirect  

---

## 🎯 TESTING INSTRUCTIONS

### Option 1: Register a New Admin (RECOMMENDED)

**URL**: http://localhost:3001/auth/signup

**Test Data**:
```
First Name: John
Last Name: Smith
Email: john@testcompany.com
Company Name: Test Company
Country: United States
Phone: +1234567890 (optional)
Password: test123456
Confirm Password: test123456
```

**What Happens**:
1. Click "Create Admin Account"
2. Backend creates Company in MongoDB
3. Backend creates Admin user with hashed password
4. JWT token generated and saved
5. Auto-redirect to /dashboard ✅

---

### Option 2: Login with Newly Created Account

**URL**: http://localhost:3001/auth/login

**Credentials**:
```
Email: john@testcompany.com
Password: test123456
```

**Expected Result**:
- ✅ Login successful
- ✅ Token saved in localStorage
- ✅ Redirected to /dashboard

---

## 🔍 DEBUG: Check Existing Users

You have 3 users in database but passwords are unknown:
1. admin@acme.com - Password: ??? (manually created)
2. manager@acme.com - Password: ??? (manually created)
3. employee@acme.com - Password: ??? (manually created)

**Solution**: Create a NEW admin account with known password using the signup form.

---

## 📊 Updated Signup Form Fields

### Old Fields (Not Working):
```typescript
{
  name: "",           // ❌ Backend expects firstName + lastName
  company: "",        // ❌ Backend expects companyName
  email: "",
  password: "",
  confirmPassword: "",
  phone: ""
}
```

### New Fields (Working Now):
```typescript
{
  firstName: "",      // ✅ Matches backend
  lastName: "",       // ✅ Matches backend
  companyName: "",    // ✅ Matches backend
  country: "",        // ✅ Required for currency
  email: "",
  password: "",       // ✅ Min 6 characters
  confirmPassword: "",
  phone: ""           // ✅ Optional
}
```

---

## 🔐 API Endpoints Being Called

### Signup (Admin Registration):
```
POST http://localhost:5000/api/auth/register/admin

Body:
{
  "email": "john@testcompany.com",
  "password": "test123456",
  "firstName": "John",
  "lastName": "Smith",
  "companyName": "Test Company",
  "country": "United States",
  "phone": "+1234567890"
}

Response (Success):
{
  "success": true,
  "message": "Admin registered successfully. Company created.",
  "data": {
    "user": { ...user data... },
    "token": "jwt_token_here"
  }
}
```

### Login:
```
POST http://localhost:5000/api/auth/login

Body:
{
  "email": "john@testcompany.com",
  "password": "test123456"
}

Response (Success):
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ...user data... },
    "token": "jwt_token_here"
  }
}
```

---

## 🧪 STEP-BY-STEP TEST PROCESS

### Step 1: Open Signup Page
```
http://localhost:3001/auth/signup
```

### Step 2: Fill the Form
- First Name: **John**
- Last Name: **Smith**
- Email: **john@testcompany.com**
- Company Name: **Test Company**
- Country: **United States**
- Phone: **+1234567890** (optional)
- Password: **test123456**
- Confirm Password: **test123456**

### Step 3: Click "Create Admin Account"
- Watch browser console (F12) for any errors
- Watch Network tab for API request/response
- Should redirect to `/dashboard` on success

### Step 4: Test Login
- Go to: http://localhost:3001/auth/login
- Email: **john@testcompany.com**
- Password: **test123456**
- Click "Sign In"
- Should redirect to `/dashboard`

### Step 5: Verify Token Storage
- Open DevTools (F12)
- Go to: Application > Local Storage > http://localhost:3001
- Should see: `authToken` with JWT value

---

## 🚨 Common Errors & Solutions

### Error: "Invalid credentials"
**Cause**: Password doesn't match what's in database
**Solution**: Register a new account with known password

### Error: "User with this email already exists"
**Cause**: Email already registered
**Solution**: Use different email or login with existing credentials

### Error: "Company with this name already exists"
**Cause**: Company name taken
**Solution**: Use different company name

### Error: "Please provide email and password"
**Cause**: Empty fields
**Solution**: Fill all required fields

### Error: "Password must be at least 6 characters"
**Cause**: Password too short
**Solution**: Use 6+ character password

---

## 📝 Changes Made to Files

### 1. `client/src/app/auth/signup/page.tsx`
```diff
+ import { api } from "@/lib/api";

+ const [formData, setFormData] = useState({
+   firstName: "",
+   lastName: "",
+   email: "",
+   password: "",
+   confirmPassword: "",
+   companyName: "",
+   country: "",
+   phone: "",
+ });

+ const response = await api.signupAdmin(
+   formData.email,
+   formData.password,
+   formData.firstName,
+   formData.lastName,
+   formData.companyName,
+   formData.country,
+   formData.phone
+ );
```

### 2. Form Fields Updated
- Split "Full Name" → "First Name" + "Last Name"
- Changed "Company" → "Company Name"
- Added "Country" field (required)
- Updated validations

---

## ✅ Verification Checklist

After testing, verify:
- [ ] Signup form accepts all fields
- [ ] Backend creates Company in MongoDB
- [ ] Backend creates Admin user in MongoDB
- [ ] Password is properly hashed (bcrypt)
- [ ] JWT token is generated
- [ ] Token saved in localStorage
- [ ] Redirect to /dashboard works
- [ ] Login with same credentials works
- [ ] No console errors

---

## 🎉 Expected Outcome

### After Successful Registration:
✅ Company created in MongoDB (`companies` collection)  
✅ Admin user created (`users` collection)  
✅ Password hashed with bcrypt  
✅ JWT token generated (30-day expiry)  
✅ Token saved in localStorage  
✅ Redirected to http://localhost:3001/dashboard  

### After Successful Login:
✅ User authenticated  
✅ `lastLogin` timestamp updated  
✅ JWT token generated  
✅ Token saved in localStorage  
✅ Redirected to http://localhost:3001/dashboard  

---

## 🔍 Debugging Tips

### Check Browser Console:
```javascript
// Open console (F12)
// Check localStorage
localStorage.getItem('authToken')

// Check API errors
// Look for red error messages in Console tab
```

### Check Network Tab:
1. Open DevTools (F12)
2. Go to Network tab
3. Fill signup form and submit
4. Look for: `POST http://localhost:5000/api/auth/register/admin`
5. Check Status: Should be 201 (Created)
6. Check Response: Should have `success: true`

### Check Backend Logs:
Look at the terminal where `npm start` is running for:
```
Server running on port 5000
MongoDB connected successfully
```

And any error messages after API calls.

---

## 📞 Still Having Issues?

If login still fails after creating new account:

1. **Clear localStorage**:
   ```javascript
   localStorage.clear()
   ```

2. **Restart servers**:
   ```powershell
   # Stop both servers (Ctrl+C)
   # Restart backend
   cd server && npm start
   # Restart frontend (new terminal)
   cd client && npm run dev
   ```

3. **Check MongoDB connection**:
   - Verify `.env` has correct `MONGODB_URI`
   - Check backend terminal shows "MongoDB connected successfully"

4. **Test backend directly**:
   ```powershell
   $body = @{
     email='john@testcompany.com'
     password='test123456'
   } | ConvertTo-Json
   
   Invoke-RestMethod -Uri 'http://localhost:5000/api/auth/login' -Method POST -Body $body -ContentType 'application/json'
   ```

---

## 🚀 READY TO TEST!

**Go to**: http://localhost:3001/auth/signup  
**Create new admin account with known password**  
**Then login at**: http://localhost:3001/auth/login  

Everything should work now! 🎊
