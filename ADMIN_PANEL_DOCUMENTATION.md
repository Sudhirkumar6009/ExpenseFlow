# Admin Panel Documentation

## Overview

The Admin Panel provides comprehensive management capabilities for the Expense Management System. Administrators can manage users, configure approval workflows, oversee company settings, and monitor all expenses with override capabilities.

## Features

### 1. **Dashboard** (`/admin`)
- **Overview Statistics**
  - Total users (Managers and Employees breakdown)
  - Total expenses with status breakdown
  - Total amount and approved amount
  - Active approval flows count
- **Quick Actions**
  - Create User
  - Create Approval Flow
  - View All Expenses
  - Company Settings
- **Recent Activity**
  - Latest expenses submitted
  - Real-time status updates

### 2. **User Management** (`/admin/users`)
- **Create & Manage Users**
  - Create new employees and managers
  - Assign roles: Admin, Manager, Employee
  - Set manager relationships for employees
  - Configure user details:
    - Email (required)
    - Password (required for new users)
    - First Name & Last Name
    - Role (Admin/Manager/Employee)
    - Department
    - Employee ID
    - Phone number
    - Manager assignment (for employees)

- **User List Features**
  - Search by name, email, or employee ID
  - Filter by role (Admin, Manager, Employee)
  - View user details including manager relationships
  - Edit user information
  - Delete users (with safety checks)
  - View active/inactive status

- **User Statistics**
  - Total users count
  - Managers count
  - Employees count

### 3. **Approval Flow Management** (`/admin/approval-flows`)
- **Sequential Approval Workflows**
  - Define multi-step approval processes
  - Example: Step 1 → Manager, Step 2 → Finance, Step 3 → Director
  - Assign specific approvers to each step
  - Configure sequential approval requirements

- **Flow Configuration**
  - **Basic Information**
    - Flow name (required)
    - Description
    - Set as default flow
    - Active/Inactive status

  - **Applicable Conditions**
    - Categories: Travel, Food, Office Supplies, Equipment, Software, Marketing, Utilities, Other, All
    - Amount thresholds (min and max)
    - Multiple category selection

  - **Approval Steps**
    - Add multiple sequential approvers
    - Assign Manager or Admin users as approvers
    - Define step order (1, 2, 3, etc.)
    - Remove or reorder steps

  - **Approval Rules**
    - Percentage required for approval (0-100%)
    - Require sequential approval toggle

- **Flow Management**
  - View all approval flows
  - Edit existing flows
  - Delete flows
  - See approver sequence visualization
  - Filter and search flows

### 4. **Company Settings** (`/admin/company`)
- **Basic Information**
  - Company name (required)
  - Default currency selection (USD, EUR, GBP, INR, JPY, CAD, AUD, CNY, CHF)

- **Contact Information**
  - Contact email
  - Contact phone

- **Address Information**
  - Street address
  - City
  - State/Province
  - Country
  - ZIP/Postal code

- **Company Status**
  - View active/inactive status
  - Created date

### 5. **All Expenses** (`/admin/expenses`)
- **Comprehensive Expense View**
  - View all company expenses
  - Real-time statistics:
    - Total expenses count
    - Pending expenses count
    - Total amount
    - Approved amount

- **Filtering & Search**
  - Search by title, description, or submitter
  - Filter by status (Pending, Approved, Rejected)
  - Filter by category

- **Expense Details**
  - Title and description
  - Amount and currency
  - Category
  - Date
  - Submitted by (user information)
  - Current status
  - Approval history with timestamps and comments

- **Admin Override Capabilities**
  - Override approval process for pending expenses
  - Directly approve or reject expenses
  - Add admin override comments
  - View complete approval history
  - Track who approved/rejected with timestamps

## Data Models Reference

### User Schema
```javascript
{
  email: String (required, unique),
  password: String (required, min 6 chars),
  role: ['Admin', 'Manager', 'Employee'],
  company: ObjectId (ref: Company),
  manager: ObjectId (ref: User),
  firstName: String,
  lastName: String,
  department: String,
  employeeId: String (unique),
  phone: String,
  isActive: Boolean (default: true)
}
```

### Company Schema
```javascript
{
  name: String (required, unique),
  defaultCurrency: String (required, default: 'USD'),
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  contactEmail: String,
  contactPhone: String,
  isActive: Boolean (default: true)
}
```

### Approval Flow Schema
```javascript
{
  name: String (required),
  description: String,
  company: ObjectId (ref: Company),
  approvers: [{
    user: ObjectId (ref: User),
    step: Number (min: 1)
  }],
  rules: {
    percentageRequired: Number (0-100, default: 100),
    requireSequential: Boolean (default: true)
  },
  isDefault: Boolean (default: false),
  isActive: Boolean (default: true),
  applicableCategories: [String],
  minAmount: Number,
  maxAmount: Number
}
```

### Expense Schema
```javascript
{
  submittedBy: ObjectId (ref: User),
  company: ObjectId (ref: Company),
  title: String,
  amount: Number (required, min: 0),
  currency: String (required),
  category: String (required),
  description: String (required),
  date: Date (required),
  status: ['Pending', 'Approved', 'Rejected'],
  approvalHistory: [{
    approver: ObjectId (ref: User),
    status: String,
    comments: String,
    timestamp: Date
  }],
  receiptUrl: String,
  approvalFlow: ObjectId (ref: ApprovalFlow),
  currentApprovalLevel: Number
}
```

## Navigation

The admin panel uses a sidebar navigation with the following structure:

- **Dashboard** - Main overview page
- **User Management** - Create and manage users
- **Approval Flows** - Configure approval workflows
- **Company Settings** - Manage company information
- **All Expenses** - View and override expense approvals

## Key Features

### Role-Based Access
- Only users with **Admin** role can access the admin panel
- Admins have full control over:
  - User creation and management
  - Role assignments
  - Manager relationships
  - Approval flow configuration
  - Expense overrides

### Manager Relationships
- Employees can be assigned to managers
- Managers must have Manager or Admin role
- Cannot assign a user as their own manager
- Manager relationships are displayed in user lists

### Sequential Approval Workflows
1. **Step-Based Approval**: Define exact sequence (Step 1, Step 2, Step 3, etc.)
2. **Flexible Configuration**: Set approvers for each step
3. **Category Matching**: Apply flows based on expense categories
4. **Amount Thresholds**: Apply flows based on expense amounts
5. **Override Capability**: Admins can bypass approval flows

### Admin Override
- Admins can override any pending expense
- Must provide a comment for audit trail
- Actions are logged in approval history
- Immediate status change (Pending → Approved/Rejected)

## Technical Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Components**: React functional components with hooks
- **Icons**: Lucide React
- **API**: Axios-based API client
- **State Management**: React useState & useEffect

## API Endpoints Used

- `GET /api/users` - Fetch all users
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/approval-flows` - Fetch approval flows
- `POST /api/approval-flows` - Create approval flow
- `PUT /api/approval-flows/:id` - Update approval flow
- `DELETE /api/approval-flows/:id` - Delete approval flow
- `GET /api/companies/:id` - Fetch company details
- `PUT /api/companies/:id` - Update company
- `GET /api/expenses` - Fetch all expenses
- `POST /api/expenses/:id/approve` - Approve expense
- `POST /api/expenses/:id/reject` - Reject expense

## Best Practices

1. **User Management**
   - Always assign managers to employees
   - Use descriptive employee IDs
   - Keep user information up-to-date

2. **Approval Flows**
   - Create at least one default flow
   - Use sequential approval for better control
   - Set appropriate amount thresholds
   - Assign multiple approvers for high-value expenses

3. **Company Settings**
   - Keep contact information current
   - Choose appropriate default currency
   - Update address information regularly

4. **Expense Overrides**
   - Always provide meaningful comments
   - Use override only when necessary
   - Document reasons for overrides

## Security Notes

- All routes are protected and require authentication
- Only Admin role can access admin panel
- User passwords are hashed before storage
- Cannot delete own admin account
- Manager validation prevents circular references

## Future Enhancements

- Bulk user import/export
- Advanced expense analytics
- Custom approval flow templates
- Email notifications for approvals
- Audit log viewer
- Role permission customization
- Multi-company support
- Advanced reporting dashboard
