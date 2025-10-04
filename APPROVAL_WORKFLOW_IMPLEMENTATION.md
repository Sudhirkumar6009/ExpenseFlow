# Comprehensive Approval Workflow Implementation

## Overview
This document describes the implementation of a flexible, multi-stage approval workflow system supporting sequential, percentage-based, specific approver, and hybrid approval rules.

## Features Implemented

### 1. **Server-Side Changes**

#### A. ApprovalFlow Model (`server/models/ApprovalFlow.js`)

**New Fields:**
```javascript
isManagerApprover: Boolean  // If true, manager must approve first (Step 0)
approvalType: String        // 'sequential', 'percentage', 'specific', 'hybrid'
```

**Approval Types:**
- **Sequential**: Step-by-step approval (Step 1 → Step 2 → Step 3)
  - Example: Step 1 (Manager) → Step 2 (Finance) → Step 3 (Director)
  - Expense moves to next step only after current step approves
  
- **Percentage**: Requires X% of approvers to approve
  - Example: 60% of approvers must approve
  - Auto-approves when threshold is met
  
- **Specific**: One specific approver can auto-approve
  - Example: If CFO approves → Expense immediately approved
  - Configured via `rules.autoApproveUser`
  
- **Hybrid**: Combination of percentage AND specific approver
  - Example: (60% of approvers approve) OR (CFO approves)
  - Either condition can trigger approval

**New Methods:**
```javascript
shouldAutoApprove(expense)  // Check if expense meets auto-approval criteria
checkAutoApproval(approverId)  // Check if specific approver can auto-approve
```

#### B. Expense Submission (`server/controllers/expenseController.js`)

**Enhanced Workflow Setup:**
```javascript
// Check if manager approval required from flow or company settings
const flowRequiresManager = approvalFlow.isManagerApprover !== false;

if ((flowRequiresManager || expense.managerApprovalRequired) && user.manager) {
  // Add manager as Step 0
  expense.requiredApprovers.push({
    user: user.manager,
    step: 0,  // Manager is always step 0
    status: 'Pending'
  });
  expense.currentApprovalStep = 0;
}

// Add workflow approvers with adjusted step numbers
for (const approver of approvers) {
  const stepNumber = expense.managerApprovalRequired ? approver.step + 1 : approver.step;
  expense.requiredApprovers.push({
    user: approver.user,
    step: stepNumber,
    status: 'Pending'
  });
}
```

#### C. Approval Logic (`server/controllers/expenseController.js`)

**Enhanced Approval Process:**

1. **CFO Override** (Highest Priority)
   - CFO can approve/reject any expense immediately
   - Bypasses all workflow rules

2. **Specific Approver Rule**
   - Checks if approver is configured as `autoApproveUser`
   - Immediately approves expense if match

3. **Percentage Rule**
   - Calculates: `(approvedCount / totalApprovers) * 100`
   - Approves if >= `rules.percentageRequired`

4. **Sequential Flow**
   - Validates current step
   - Moves to next step after all current step approvers approve
   - Approves when no more steps remain

5. **Hybrid Rule**
   - Checks both specific approver AND percentage
   - Approves if either condition is met

### 2. **Approval Flow Scenarios**

#### Scenario 1: Sequential with Manager Approval
```
Configuration:
- isManagerApprover: true
- approvalType: 'sequential'
- approvers: [
    { step: 1, user: financeManager },
    { step: 2, user: director }
  ]

Flow:
Step 0 → Employee Manager
Step 1 → Finance Manager (after Step 0 approves)
Step 2 → Director (after Step 1 approves)
✅ Approved (after Step 2 approves)
```

#### Scenario 2: Percentage Rule (60%)
```
Configuration:
- isManagerApprover: false
- approvalType: 'percentage'
- rules.percentageRequired: 60
- approvers: [5 managers]

Flow:
- All 5 managers can approve simultaneously
- When 3/5 (60%) approve → ✅ Auto-approved
- Remaining 2 approvals not required
```

#### Scenario 3: Specific Approver (CFO)
```
Configuration:
- isManagerApprover: true
- approvalType: 'specific'
- rules.autoApproveUser: CFO_ID
- approvers: [finance, director, cfo]

Flow:
Step 0 → Manager approves
When CFO approves → ✅ Immediately approved
(Finance and Director approval not needed)
```

#### Scenario 4: Hybrid (60% OR CFO)
```
Configuration:
- isManagerApprover: true
- approvalType: 'hybrid'
- rules.percentageRequired: 60
- rules.autoApproveUser: CFO_ID
- approvers: [5 approvers including CFO]

Flow:
Step 0 → Manager approves
Then EITHER:
  - 3/5 approvers (60%) approve → ✅ Approved
  OR
  - CFO approves → ✅ Immediately approved
```

#### Scenario 5: Sequential + Percentage per Step
```
Configuration:
- isManagerApprover: true
- approvalType: 'sequential'
- approvers: [
    { step: 1, user: finance1 },
    { step: 1, user: finance2 },  // Multiple approvers in same step
    { step: 2, user: director }
  ]

Flow:
Step 0 → Manager
Step 1 → Both Finance Managers must approve
Step 2 → Director (after Step 1 complete)
✅ Approved
```

### 3. **Database Schema**

#### Expense Document:
```javascript
{
  _id: ObjectId,
  submittedBy: ObjectId (User),
  approvalFlow: ObjectId (ApprovalFlow),
  status: 'Pending' | 'In Review' | 'Approved' | 'Rejected',
  currentApprovalStep: Number,  // Current step in sequential flow
  managerApprovalRequired: Boolean,
  requiredApprovers: [
    {
      user: ObjectId (User),
      step: Number,  // 0 for manager, 1+ for workflow steps
      status: 'Pending' | 'Approved' | 'Rejected'
    }
  ],
  approvalHistory: [
    {
      approver: ObjectId (User),
      status: 'Approved' | 'Rejected',
      comments: String,
      timestamp: Date,
      step: Number
    }
  ]
}
```

#### ApprovalFlow Document:
```javascript
{
  _id: ObjectId,
  name: String,
  company: ObjectId (Company),
  isManagerApprover: Boolean,  // NEW
  approvalType: 'sequential' | 'percentage' | 'specific' | 'hybrid',  // NEW
  approvers: [
    {
      user: ObjectId (User),
      step: Number  // 1, 2, 3, etc. (manager is always step 0)
    }
  ],
  rules: {
    percentageRequired: Number (0-100),  // For percentage/hybrid
    autoApproveUser: ObjectId (User),    // For specific/hybrid
    requireSequential: Boolean           // Enforce step order
  },
  applicableCategories: [String],
  minAmount: Number,
  maxAmount: Number,
  isDefault: Boolean,
  isActive: Boolean
}
```

### 4. **API Endpoints**

#### Create Approval Flow
```
POST /api/approval-flows
Body: {
  name: "Executive Approval",
  isManagerApprover: true,
  approvalType: "hybrid",
  approvers: [
    { user: "userId1", step: 1 },
    { user: "userId2", step: 2 }
  ],
  rules: {
    percentageRequired: 60,
    autoApproveUser: "cfoUserId"
  }
}
```

#### Get Pending Approvals (for Manager/Approver)
```
GET /api/approvals/pending?approverId={userId}
Response: [
  {
    _id: "expenseId",
    amount: 500,
    status: "Pending",
    currentApprovalStep: 1,
    submittedBy: {...},
    requiredApprovers: [...]
  }
]
```

#### Approve Expense
```
POST /api/expenses/:id/approve
Body: {
  comments: "Approved for business purpose"
}
```

### 5. **Status Transitions**

```
Submitted → Pending (Initial state, waiting for Step 0/1)
         ↓
Pending → In Review (Sequential: moved to next step)
         ↓
In Review → Approved (All steps complete OR threshold met)
         ↓
         → Rejected (Any approver rejects OR CFO rejects)
```

### 6. **Implementation Checklist**

✅ Server-Side:
- [x] Update ApprovalFlow model with new fields
- [x] Add approval type handling in expense submission
- [x] Implement sequential approval logic
- [x] Implement percentage-based approval
- [x] Implement specific approver auto-approval
- [x] Implement hybrid approval rules
- [x] Add manager as Step 0 when isManagerApprover=true

⏳ Client-Side:
- [ ] Update Admin approval flow UI
- [ ] Add approval type selection (radio buttons)
- [ ] Add manager approval checkbox
- [ ] Add percentage threshold input
- [ ] Add specific approver dropdown
- [ ] Update Manager approval pages
- [ ] Show current step and progress
- [ ] Display approval history timeline

🧪 Testing:
- [ ] Test sequential flow with manager
- [ ] Test percentage rules (50%, 60%, 100%)
- [ ] Test specific approver auto-approval
- [ ] Test hybrid combinations
- [ ] Test rejection at different steps
- [ ] Test CFO override authority

### 7. **Next Steps**

1. **Update Admin UI** - Add approval flow configuration interface
2. **Update Manager UI** - Show approval progress and current step
3. **Add Notifications** - Email/in-app notifications for pending approvals
4. **Add Escalation** - Auto-escalate if no action after X hours
5. **Add Analytics** - Track approval times, bottlenecks, etc.

### 8. **Testing Commands**

```bash
# Start server
cd server
npm start

# Start client  
cd client
npm run dev

# Test endpoints (using curl or Postman)
POST http://localhost:5000/api/approval-flows
GET http://localhost:5000/api/approvals/pending?approverId=USER_ID
POST http://localhost:5000/api/expenses/EXPENSE_ID/approve
```

