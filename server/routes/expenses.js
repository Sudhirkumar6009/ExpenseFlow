const express = require('express');
const router = express.Router();
const {
  createExpense,
  getExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
  getExpenseStats,
  getMyExpenses,
  getPendingApprovals,
  approveExpense,
  rejectExpense,
  getTeamExpenses,
  overrideApprove,
  processReceiptOCR,
  uploadReceipt
} = require('../controllers/expenseController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// OCR route
router.post('/ocr/process', processReceiptOCR);

// Stats route (must be before /:id route)
router.get('/stats/summary', getExpenseStats);

// My expenses route
router.get('/my/expenses', getMyExpenses);

// Team expenses route (for managers)
router.get('/team/expenses', authorize('Manager', 'Admin'), getTeamExpenses);

// Pending approvals route
router.get('/pending/approvals', authorize('Manager', 'Admin'), getPendingApprovals);

// Main expense routes
router.route('/')
  .get(getExpenses)           // All authenticated users can view expenses
  .post(createExpense);       // All authenticated users can create expenses

// Approval routes (must be before /:id route)
router.post('/:id/approve', authorize('Manager', 'Admin'), approveExpense);
router.post('/:id/reject', authorize('Manager', 'Admin'), rejectExpense);
router.post('/:id/override-approve', authorize('Admin'), overrideApprove);

// Receipt upload route (must be before /:id route)
router.post('/:id/receipt', uploadReceipt);

router.route('/:id')
  .get(getExpense)            // Get single expense
  .put(updateExpense)         // Update expense (owner or admin)
  .delete(deleteExpense);     // Delete expense (owner or admin)

module.exports = router;
