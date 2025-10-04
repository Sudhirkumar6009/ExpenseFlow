const express = require('express');
const router = express.Router();
const {
  createExpense,
  getExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
  getExpenseStats,
  getMyExpenses
} = require('../controllers/expenseController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Stats route (must be before /:id route)
router.get('/stats/summary', getExpenseStats);

// My expenses route
router.get('/my/expenses', getMyExpenses);

// Main expense routes
router.route('/')
  .get(getExpenses)           // All authenticated users can view expenses
  .post(createExpense);       // All authenticated users can create expenses

router.route('/:id')
  .get(getExpense)            // Get single expense
  .put(updateExpense)         // Update expense (owner or admin)
  .delete(deleteExpense);     // Delete expense (owner or admin)

module.exports = router;
