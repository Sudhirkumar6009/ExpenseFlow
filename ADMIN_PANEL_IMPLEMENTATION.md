# Admin Panel Implementation Guide

## Files Created

### 1. Admin Layout Component
**Location**: `client/src/components/admin/AdminLayout.tsx`

Provides the main layout structure for all admin pages including:
- Sidebar navigation with icons
- Header with user menu
- Responsive design for mobile/desktop
- Logout functionality

### 2. Admin Dashboard (Main Page)
**Location**: `client/src/app/admin/page.tsx`

Features:
- Overview statistics (users, expenses, amounts)
- Expense breakdown by status
- Quick action cards
- Recent expenses table
- Real-time data fetching

### 3. User Management Page
**Location**: `client/src/app/admin/users/page.tsx`

Features:
- User list with search and filtering
- Create new user modal with form validation
- Edit existing users
- Delete users with confirmation
- Manager assignment for employees
- Role management (Admin/Manager/Employee)
- User statistics cards

### 4. Approval Flow Management Page
**Location**: `client/src/app/admin/approval-flows/page.tsx`

Features:
- List all approval flows
- Create sequential approval workflows
- Add multiple approval steps (Step 1 → Manager, Step 2 → Finance, etc.)
- Configure flow conditions:
  - Applicable categories
  - Amount thresholds
  - Approval rules
- Visual approval step display
- Edit and delete flows

### 5. Company Management Page
**Location**: `client/src/app/admin/company/page.tsx`

Features:
- Company information form
- Default currency selection
- Contact information
- Address details
- Company status display

### 6. All Expenses Page
**Location**: `client/src/app/admin/expenses/page.tsx`

Features:
- Complete expense list
- Advanced filtering (status, category, search)
- Statistics dashboard
- Expense detail modal
- Approval history timeline
- Admin override capabilities
- Approve/reject with comments

## Component Structure

```
client/src/
├── app/
│   └── admin/
│       ├── page.tsx                    # Dashboard
│       ├── users/
│       │   └── page.tsx               # User Management
│       ├── approval-flows/
│       │   └── page.tsx               # Approval Flows
│       ├── company/
│       │   └── page.tsx               # Company Settings
│       └── expenses/
│           └── page.tsx               # All Expenses
└── components/
    └── admin/
        └── AdminLayout.tsx            # Shared Layout
```

## Server-Side Integration

The admin panel integrates with existing server routes:

### User Routes (`/api/users`)
- `GET /api/users` - Get all users in company
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Company Routes (`/api/companies`)
- `GET /api/companies/:id` - Get company details
- `PUT /api/companies/:id` - Update company

### Expense Routes (`/api/expenses`)
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses/:id/approve` - Approve expense
- `POST /api/expenses/:id/reject` - Reject expense

### Approval Flow Routes (`/api/approval-flows`)
- `GET /api/approval-flows` - Get all flows
- `POST /api/approval-flows` - Create flow
- `PUT /api/approval-flows/:id` - Update flow
- `DELETE /api/approval-flows/:id` - Delete flow

## Data Flow

### User Management Flow
1. Admin navigates to `/admin/users`
2. Component fetches users via `api.getUsers()`
3. Admin clicks "Create User"
4. Form modal opens with all required fields
5. On submit, `api.createUser()` is called
6. Server validates and creates user
7. List refreshes with new user

### Approval Flow Creation
1. Admin navigates to `/admin/approval-flows`
2. Clicks "Create Approval Flow"
3. Fills in flow details:
   - Name and description
   - Applicable categories
   - Amount thresholds
   - Sequential approvers (Step 1, 2, 3...)
4. On submit, `api.createApprovalFlow()` is called
5. Server creates flow with approvers array
6. Flow appears in list with step visualization

### Admin Override Process
1. Admin views expense in `/admin/expenses`
2. Clicks "View" to see expense details
3. Reviews approval history
4. Enters override comment (required)
5. Clicks "Approve" or "Reject"
6. `api.approveExpense()` or `api.rejectExpense()` is called
7. Server updates expense status
8. Admin action logged in approval history

## Key Features Implementation

### 1. Sequential Approval Steps
```typescript
// Approvers are stored with step numbers
approvers: [
  { user: "userId1", step: 1 },  // Manager
  { user: "userId2", step: 2 },  // Finance
  { user: "userId3", step: 3 }   // Director
]
```

### 2. Manager Relationships
```typescript
// Employee has manager reference
{
  role: "Employee",
  manager: "managerId",  // Reference to Manager/Admin user
  // ... other fields
}
```

### 3. Admin Override
```typescript
// Admin can bypass approval flow
if (selectedExpense.status === 'Pending') {
  // Show override UI
  await api.approveExpense(expenseId, comment);
  // Status changes to 'Approved'
}
```

### 4. Category Filtering
```typescript
// Flows can apply to specific categories
applicableCategories: ['Travel', 'Food', 'Equipment']
// Or apply to all categories
applicableCategories: ['All']
```

## Styling

The admin panel uses Tailwind CSS with a consistent design system:

### Color Scheme
- **Primary**: Blue (`bg-blue-600`, `text-blue-600`)
- **Success**: Green (`bg-green-600`, `text-green-600`)
- **Warning**: Yellow (`bg-yellow-600`, `text-yellow-600`)
- **Danger**: Red (`bg-red-600`, `text-red-600`)
- **Secondary**: Purple (`bg-purple-600`, `text-purple-600`)

### Component Patterns
- **Cards**: White background with border and shadow
- **Buttons**: Rounded with hover effects
- **Tables**: Striped rows with hover state
- **Modals**: Fixed overlay with centered content
- **Forms**: Consistent input styling with focus rings

## State Management

All pages use React hooks for state management:

```typescript
// Data state
const [users, setUsers] = useState<User[]>([]);
const [loading, setLoading] = useState(true);

// Filter state
const [searchTerm, setSearchTerm] = useState('');
const [roleFilter, setRoleFilter] = useState('All');

// Modal state
const [showModal, setShowModal] = useState(false);
const [editingUser, setEditingUser] = useState<User | null>(null);

// Form state
const [formData, setFormData] = useState({...});
```

## Error Handling

All API calls include error handling:

```typescript
try {
  await api.createUser(userData);
  alert('User created successfully');
  fetchUsers(); // Refresh list
} catch (error: any) {
  console.error('Error creating user:', error);
  alert(error.response?.data?.message || 'Failed to create user');
}
```

## Validation

### Client-Side Validation
- Required fields marked with `*`
- Email format validation
- Password minimum length (6 characters)
- Number validation for amounts
- Dropdown selections

### Server-Side Validation
- Schema validation via Mongoose
- Unique constraints (email, employeeId)
- Manager relationship validation
- Role-based permissions

## Responsive Design

All pages are fully responsive:
- **Mobile**: Single column layout, hamburger menu
- **Tablet**: 2-column grids, collapsible sidebar
- **Desktop**: Full sidebar, multi-column layouts

## Icons

Using Lucide React for consistent iconography:
- `Users` - User management
- `GitBranch` - Approval flows
- `Building2` - Company settings
- `Receipt` - Expenses
- `Edit2`, `Trash2`, `Eye` - Actions
- `CheckCircle`, `XCircle`, `AlertCircle` - Status indicators

## Performance Optimizations

1. **Data Fetching**: Parallel API calls using `Promise.all()`
2. **Filtering**: Client-side filtering for instant results
3. **Lazy Loading**: Modals only render when open
4. **Memoization**: Consider using `useMemo` for expensive calculations

## Testing Checklist

- [ ] Create user with all roles (Admin, Manager, Employee)
- [ ] Assign manager to employee
- [ ] Create approval flow with multiple steps
- [ ] Submit expense and verify approval flow
- [ ] Override expense as admin
- [ ] Update company settings
- [ ] Search and filter functionality
- [ ] Delete user with confirmation
- [ ] Mobile responsive layout
- [ ] Error handling for API failures

## Next Steps

1. **Install Dependencies**: Ensure all npm packages are installed
   ```bash
   cd client
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Access Admin Panel**: Navigate to `http://localhost:3000/admin`

4. **Create First Admin User**: Use signup with Admin role

5. **Test Features**: Follow the testing checklist

## Troubleshooting

### Common Issues

1. **TypeScript Errors**: Some type mismatches may exist due to API response structure differences. These can be resolved by:
   - Checking API response format
   - Updating type definitions
   - Using optional chaining (`?.`)

2. **Authentication**: Ensure token is stored in localStorage and sent with requests

3. **API Endpoints**: Verify server routes match the API client calls

4. **Permissions**: Check that user has Admin role to access admin panel

## Support

Refer to:
- `ADMIN_PANEL_DOCUMENTATION.md` for detailed feature descriptions
- Server models in `server/models/` for data structures
- Server controllers in `server/controllers/` for API logic
