# MongoDB Integration Fix - Employee Expenses

## Problem
The employee expense pages (My Expenses and Expense History) were not fetching data correctly from MongoDB. The issues were:

1. **API Response Format Mismatch**: The server returns responses in format `{ success: true, data: [...] }` but the client was expecting the data directly.

2. **ID Field Mismatch**: MongoDB uses `_id` by default, but the client TypeScript types expect `id`.

3. **Filter Parameter Mismatch**: The client was using `employeeId` filter, but the server expects `submittedBy`.

## Changes Made

### 1. Client-Side API Fixes (`client/src/lib/api.ts`)

Updated all API methods to properly extract data from the server response format:

```typescript
// Before
async getExpenses(filters?: {...}): Promise<Expense[]> {
  const response = await this.client.get(`/api/expenses?${params}`);
  return response.data;  // Wrong - returns entire response object
}

// After
async getExpenses(filters?: {...}): Promise<Expense[]> {
  const response = await this.client.get(`/api/expenses?${params}`);
  if (response.data.success && response.data.data) {
    return response.data.data;  // Extract actual data array
  }
  return response.data.data || response.data;  // Fallback
}
```

**Updated Methods:**
- `getExpenses()` - Added `submittedBy` filter parameter
- `getExpenseById()`
- `createExpense()`
- `updateExpense()`
- `approveExpense()`
- `rejectExpense()`
- `getPendingApprovals()`
- `getApprovalFlows()`
- `createApprovalFlow()`
- `updateApprovalFlow()`
- `getUsers()`
- `createUser()`
- `updateUser()`
- `assignManager()`
- `changeUserRole()`
- `getCompany()`
- `updateCompany()`

### 2. Server-Side Model Fixes

Added JSON transformation to all Mongoose models to map `_id` to `id`:

#### User Model (`server/models/User.js`)
```javascript
{
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
}
```

#### Expense Model (`server/models/Expense.js`)
- Same transformation added

#### Company Model (`server/models/Company.js`)
- Same transformation added

#### ApprovalFlow Model (`server/models/ApprovalFlow.js`)
- Same transformation added

### 3. Employee Pages Fixes

#### My Expenses Page (`client/src/app/employee/expenses/page.tsx`)
```typescript
// Before
const data = await api.getExpenses({ employeeId: userData.id });

// After
const data = await api.getExpenses({ submittedBy: userData.id });
```

#### Expense History Page (`client/src/app/employee/history/page.tsx`)
```typescript
// Before
const data = await api.getExpenses({ employeeId: userData.id });

// After
const data = await api.getExpenses({ submittedBy: userData.id });
```

## How It Works Now

### Data Flow:
1. **Employee logs in** → JWT token stored in localStorage
2. **Page loads** → `fetchExpenses()` called
3. **Get current user** → `api.getCurrentUser()` returns user with `id` field
4. **Fetch expenses** → `api.getExpenses({ submittedBy: userData.id })`
5. **Server query** → MongoDB finds expenses where `submittedBy` matches user ID
6. **Response transformation** → Models transform `_id` to `id` in JSON
7. **Client receives** → Array of expenses with proper `id` fields
8. **Display data** → Tables show live MongoDB data

### API Endpoints Used:
- `GET /api/auth/me` - Get current logged-in user
- `GET /api/expenses?submittedBy={userId}` - Get user's expenses

### Server Response Format:
```json
{
  "success": true,
  "count": 5,
  "total": 5,
  "page": 1,
  "pages": 1,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "title": "Business Lunch",
      "amount": 45.50,
      "currency": "USD",
      "category": "Food",
      "status": "Pending",
      "date": "2025-10-01T00:00:00.000Z",
      "submittedBy": {...},
      "company": {...}
    }
  ]
}
```

## Testing

To verify the fix:

1. **Login as an employee**
2. **Navigate to** `/employee/expenses` (My Expenses)
3. **Check that**:
   - Loading spinner appears briefly
   - Stats cards show correct counts
   - Table displays actual expenses from database
   - Search and filters work correctly

4. **Navigate to** `/employee/history` (Expense History)
5. **Check that**:
   - Approved expenses are listed
   - Rejected expenses are listed with reasons
   - Stats show correct totals

## Notes

- All changes are backward compatible
- The `id` field transformation happens automatically during JSON serialization
- MongoDB still uses `_id` internally for queries
- No database migration required
- Server restart required for model changes to take effect

## Restart Instructions

After making model changes:

```bash
# Stop the server (Ctrl+C in terminal)
cd server
npm start
```

The client dev server will hot-reload automatically.
