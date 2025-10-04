# Quick Start Guide - Expense Management System

## 🚀 Complete Setup Steps

### 1. MongoDB Setup (Choose ONE option)

#### **Option A: MongoDB Atlas (Recommended - No Installation Required)**
1. Create free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a new FREE cluster (M0)
3. Click "Connect" → "Connect your application"
4. Copy connection string
5. Update `server/.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-management?retryWrites=true&w=majority
   ```
6. In Atlas: Network Access → Add IP → "Allow from anywhere" (0.0.0.0/0)

#### **Option B: Local MongoDB Installation**
1. Download from: https://www.mongodb.com/try/download/community
2. Install as Windows Service
3. Keep default `server/.env` (already configured for local)

---

### 2. Backend Setup

```powershell
# Navigate to server directory
cd D:\Projects\Expense-Management-Odoo\server

# Install dependencies (already done)
npm install

# Start the server
npm start
```

**Expected Output:**
```
Server running on port 5000
http://localhost:5000
MongoDB connected successfully
```

---

### 3. Frontend Setup (Already Running)

Your frontend is already running on: **http://localhost:3001**

If you need to restart:
```powershell
cd D:\Projects\Expense-Management-Odoo\client
npm run dev
```

---

## 🎯 Testing the Application

### Step 1: Register as Admin
1. Go to: http://localhost:3001/auth/signup
2. Fill in the form:
   - **Email**: admin@example.com
   - **Password**: admin123
   - **First Name**: Admin
   - **Last Name**: User
   - **Company Name**: Test Company
   - **Country**: United States
   - **Phone**: +1234567890

### Step 2: Login
1. Go to: http://localhost:3001/auth/login
2. Use credentials:
   - **Email**: admin@example.com
   - **Password**: admin123

### Step 3: Access Dashboard
- After login, you'll be redirected to: http://localhost:3001/dashboard
- You should see expense management interface

---

## 📝 Configuration Files

### Backend Environment (server/.env) ✅
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expense-management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=30d
```

### Frontend Environment (client/.env.local) ✅
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_NAME=ExpenseFlow
NEXT_PUBLIC_ENABLE_ANIMATIONS=true
```

---

## 🔍 Troubleshooting

### Issue: "MongoDB connection error"
**Solution:** 
- If using Atlas: Check connection string, IP whitelist, password
- If using Local: Install MongoDB or run `net start MongoDB` as admin

### Issue: "CORS error" or "Network error"
**Solution:** 
- Make sure backend is running on port 5000
- Check `NEXT_PUBLIC_API_URL` in `client/.env.local`

### Issue: "Cannot connect to server"
**Solution:**
```powershell
# Check if backend is running
curl http://localhost:5000
# Should return: "Expense Management System API is running"
```

### Issue: Login/Signup not working
**Solution:**
- Open browser console (F12) to see error messages
- Check if backend is connected to MongoDB
- Verify network requests in DevTools

---

## 🎨 Project Structure

```
Expense-Management-Odoo/
├── client/               # Next.js Frontend (Port 3001)
│   ├── src/
│   │   ├── app/         # Pages (login, signup, dashboard, etc.)
│   │   ├── components/  # Reusable components
│   │   ├── hooks/       # Custom hooks (useAuth)
│   │   ├── lib/         # API client
│   │   └── types/       # TypeScript types
│   └── package.json
│
└── server/              # Express Backend (Port 5000)
    ├── controllers/     # Business logic
    ├── models/          # Database schemas
    ├── routes/          # API routes
    ├── middleware/      # Auth middleware
    └── .env            # Environment variables
```

---

## ✅ Current Status

- ✅ Frontend running on http://localhost:3001
- ⏳ Backend needs to be started (run `npm start` in server folder)
- ⏳ MongoDB connection needed (Atlas or Local)

---

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register/admin` - Admin registration (creates company)
- `POST /api/auth/login` - Login (all users)
- `GET /api/auth/me` - Get current user

### Users
- `POST /api/users` - Create Manager/Employee (Admin only)
- `GET /api/users` - Get all users
- `PUT /api/users/:id` - Update user

### Expenses
- `POST /api/expenses` - Create expense
- `GET /api/expenses` - Get expenses
- `PUT /api/expenses/:id` - Update expense
- `POST /api/expenses/:id/approve` - Approve expense
- `POST /api/expenses/:id/reject` - Reject expense

---

## 🔐 User Roles

1. **Admin**: 
   - Can register company
   - Create Manager/Employee accounts
   - Manage all expenses
   - Configure approval flows

2. **Manager**: 
   - Submit expenses
   - Approve employee expenses
   - View team expenses

3. **Employee**: 
   - Submit expenses
   - View own expenses
   - Track approval status

---

## 🚨 Important Notes

1. **First Time Setup**: You MUST register as Admin first to create the company
2. **MongoDB Required**: Application will NOT work without MongoDB connection
3. **JWT Secret**: Change `JWT_SECRET` in production environment
4. **CORS**: Backend allows all origins in development mode

---

## 📞 Need Help?

If backend server fails to start:
1. Check MongoDB connection
2. Verify `.env` file exists in `server` folder
3. Run `npm install` again in server folder
4. Check for port conflicts (port 5000 should be free)

**Next Step**: Run `npm start` in the `server` folder after setting up MongoDB!
