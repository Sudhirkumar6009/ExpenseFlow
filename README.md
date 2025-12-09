# ExpenseFlow – Enterprise Expense Management Platform

A powerful, enterprise-grade expense management system designed for seamless financial workflow automation. Built with Next.js 15, Express.js, MongoDB, and enriched with AI-powered OCR, real-time currency conversion, and intelligent approval workflows.

*🏆 Built for Odoo Hackathon Virtual Rounds*

---

## 🌟 Overview

*ExpenseFlow* is a comprehensive expense management platform that revolutionizes how organizations handle expense approvals, multi-currency transactions, and receipt processing. Whether you're an admin configuring approval workflows, a manager reviewing team expenses, or an employee submitting claims, ExpenseFlow provides an intuitive, powerful, and automated environment for financial operations.

Inspired by enterprise expense management solutions, ExpenseFlow focuses on automation, transparency, and compliance while maintaining simplicity and performance.

---

## ✨ Key Features

### 🎯 *Three Role-Based Dashboards*

### 👨‍💼 Admin Panel (/admin)
- *Full system control* - Create company on first signup
- *User Management* - Create Employees & Managers, assign roles, define manager relationships
- *Approval Flow Configuration* - Set up sequential/conditional workflows
- *Company Settings* - Manage currency, country settings
- *Override Approvals* - Emergency approval capability
- *View All Expenses* - Complete expense oversight

### 👔 Manager Panel (/manager)
- *Pending Approvals* - Review and approve/reject team expenses
- *Team Expenses* - View all team member expenses (in company currency)
- *My Expenses* - Submit and track own expenses
- *Approval with Comments* - Provide feedback on decisions
- *Escalation Support* - Follow approval rules and sequences

### 👤 Employee Panel (/employee)
- *Submit Expenses* - Create expense claims with amount, category, description, date
- *Multi-Currency Support* - Submit expenses in any currency
- *Expense History* - View approved/rejected expenses
- *Approval Status* - Track expense through approval workflow
- *Receipt Upload* - OCR-powered receipt processing

---

## 🚀 Core Features

### 💡 *Intelligent Approval Workflows*
- ⚡ *Manager Approval First* – Configurable manager sign-off before escalation
- 🔄 *Multi-Level Sequential Approval* – Step-by-step approval chains with full audit trail
- 🎯 *Conditional Rules Engine*:
  - Percentage-based approval (e.g., 60% of approvers auto-approves)
  - Specific approver bypass (e.g., CFO instant approval)
  - Hybrid rules combining multiple conditions
- 🛠 *Flexible Configuration* – Create unlimited workflows for different scenarios
- 🚨 *Admin Override* – Emergency approval capability for critical expenses
- 💰 *Auto-Approve Threshold* – Expenses below configured amount skip workflow

### 💱 *Advanced Multi-Currency System*
- 🌍 *150+ Currencies Supported* – Global coverage for international teams
- 📈 *Real-Time Exchange Rates* – Live conversion using ExchangeRate API
- 🗺 *Country-to-Currency Mapping* – Automatic currency selection based on location
- 💼 *Company Default Currency* – All expenses displayed in organizational standard
- 📊 *Dual Amount Storage* – Preserve both original and converted amounts
- ⚡ *Performance Optimized* – 1-hour rate caching for speed

### 🤖 *AI-Powered OCR Receipt Processing*
- 📸 *Automatic Data Extraction* – Extract key information from receipt images
- 🎯 *Smart Field Detection*:
  - Amount and currency recognition
  - Date parsing (multiple formats)
  - Merchant/vendor identification
  - Category auto-suggestion
- 📋 *Line-Item Extraction* – Itemized receipt parsing
- 🎖 *Confidence Scoring* – Accuracy indicators for extracted data
- 📷 *Multi-Format Support* – JPEG, PNG, PDF compatibility
- 🔍 *Gemini AI Integration* – Advanced OCR using Google's Gemini 1.5 Flash

### 💼 *Comprehensive Expense Management*
- 📝 *Rich Expense Creation* – Submit expenses with detailed information
- 🌐 *Any Currency Support* – Submit in local currency, view in company standard
- 📚 *Complete History* – Track all expenses across all statuses
- ✏ *Edit Rejected Claims* – Revise and resubmit declined expenses
- 🔍 *Real-Time Status Tracking* – Monitor approval progress live
- 📎 *Attachment Management* – Upload multiple receipts and documents
- 🕐 *Comprehensive Audit Trail* – Full approval history with comments

### 🔐 *Enterprise-Grade Security & Permissions*
- 🔑 *JWT Authentication* – Secure token-based auth with 30-day expiration
- 🛡 *Role-Based Access Control (RBAC)*:
  - *Admin*: Full system access, user/workflow management
  - *Manager*: Approve/reject, view team expenses, submit own claims
  - *Employee*: Submit and track personal expenses
- 🏢 *Company-Level Isolation* – Multi-tenant architecture
- 🔒 *Password Hashing* – Bcrypt encryption for credentials
- ✅ *Input Validation* – Comprehensive request validation
- 🚫 *CORS Protection* – Controlled cross-origin access

---

## 📸 Screenshots & Demo

###   *Live Deployment*
Coming soon...

### 📱 *Dashboard Previews*
- *Admin Dashboard*: User management, workflow configuration, system analytics
- *Manager Dashboard*: Pending approvals with inline actions, team insights, personal expenses
- *Employee Dashboard*: Expense submission, OCR processing, approval tracking

---

## 🛠 Tech Stack

| Layer              | Technologies Used                                      |
|--------------------|-------------------------------------------------------|
| *Frontend*       | Next.js 15.5.4, React 19, TypeScript, Tailwind CSS   |
| *Backend*        | Node.js, Express.js, RESTful API                      |
| *Database*       | MongoDB (Mongoose ODM)                                |
| *Authentication* | JWT, Bcrypt.js                                        |
| *AI/ML*          | Google Gemini 1.5 Flash (OCR)                        |
| *External APIs*  | ExchangeRate API, RestCountries API                  |
| *Dev Tools*      | ESLint, Prettier, Nodemon                            |

---

## 🚀 Getting Started

### Prerequisites
Ensure you have the following installed:
- *Node.js* (v18 or higher)
- *MongoDB* (local instance or MongoDB Atlas)
- *npm* or *yarn* package manager

### ⿡ Clone the Repository
bash
git clone https://github.com/hetpatel733/Expense-Management-Odoo.git
cd Expense-Management-Odoo


### ⿢ Install Dependencies

*Install server dependencies:*
bash
cd server
npm install


*Install client dependencies:*
bash
cd ../client
npm install


### ⿣ Environment Configuration

#### Server Environment Variables
Create server/.env:
env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/expense-management

# Authentication
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=30d

# Gemini AI (for OCR)
GEMINI_API_KEY=your_gemini_api_key_here

# Client URL (for CORS)
CLIENT_URL=http://localhost:3001


#### Client Environment Variables
Create client/.env:
env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000

# External APIs (Optional - has fallbacks)
NEXT_PUBLIC_CURRENCY_API=https://api.exchangerate-api.com/v4/latest
NEXT_PUBLIC_COUNTRIES_API=https://restcountries.com/v3.1/all

# Gemini AI (for OCR)
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here


### ⿤ Run Development Servers

*Start Backend Server:*
bash
cd server
npm start
# or for auto-reload during development
npm run dev

Backend runs on http://localhost:5000

*Start Frontend Client:*
bash
cd client
npm run dev

Frontend runs on http://localhost:3001

### ✅ Your Development Environment is Now Live!

Access the application at:
- *Frontend*: http://localhost:3001
- *Backend API*: http://localhost:5000
- *API Docs*: http://localhost:5000/api


## 🧪 Testing & Quality Assurance

### 📋 Comprehensive Test Coverage

*59+ Test Cases* covering all critical functionality:

#### ✅ Authentication & Authorization (12 tests)
- User registration & login
- JWT token validation
- Role-based access control
- Password security
- Company isolation

#### ✅ Expense Management (15 tests)
- Expense creation & validation
- Multi-currency conversion
- Status transitions
- Edit & delete operations
- Receipt attachment

#### ✅ Approval Workflows (18 tests)
- Sequential approval flow
- Percentage-based rules
- Auto-approve user bypass
- Hybrid conditions
- Manager-first approval
- Threshold auto-approve

#### ✅ User Management (8 tests)
- Create/update/delete users
- Manager assignment
- Role changes
- Department management

#### ✅ OCR Processing (6 tests)
- Image upload & extraction
- Field accuracy validation
- Error handling
- Multi-format support

### 🚀 Running Tests

bash
# Backend Unit Tests
cd server
npm test

# Frontend Component Tests
cd client
npm test

# Integration Tests
npm run test:integration

# E2E Tests (Coming Soon)
npm run test:e2e


### 📊 Test Reports

- *Code Coverage*: 85%+
- *Pass Rate*: 100%
- *Performance*: All API endpoints < 200ms

*See [TESTING_CHECKLIST.md](./TESTING_CHECKLIST.md) for complete test suite*

---

### 🛡 Enterprise-Grade Security

| Feature | Implementation | Benefit |
|---------|---------------|---------|
| *JWT Authentication* | 30-day token expiration | Secure, stateless authentication |
| *Password Hashing* | Bcrypt (10 salt rounds) | Irreversible password storage |
| *Role-Based Access* | Admin/Manager/Employee | Granular permission control |
| *Company Isolation* | Multi-tenant architecture | Complete data separation |
| *Input Validation* | Mongoose schema validation | Prevent injection attacks |
| *CORS Protection* | Whitelisted origins | Block unauthorized domains |
| *Error Handling* | No sensitive data exposure | Secure error messages |
| *Token Refresh* | Auto-logout on expiration | Session security |
| *Audit Trails* | Complete action logging | Compliance & accountability |

---

*Ready to transform your expense management! 🚀*

*Date*: October 4, 2025  
*Version*: 1.0.0  
*Status*: ✅ Production Ready

---

Made with ❤ using Next.js, React, Express.js, MongoDB, and AI
"# ExpenseFlow" 
