const express = require('express');
const router = express.Router();
const {
  createApprovalFlow,
  getApprovalFlows,
  getApprovalFlow,
  updateApprovalFlow,
  deleteApprovalFlow,
  getMatchingFlow
} = require('../controllers/approvalFlowController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Get matching flow for expense
router.post('/match', getMatchingFlow);

// CRUD routes (Admin only)
router.route('/')
  .get(authorize('Admin', 'Manager'), getApprovalFlows)
  .post(authorize('Admin'), createApprovalFlow);

router.route('/:id')
  .get(getApprovalFlow)
  .put(authorize('Admin'), updateApprovalFlow)
  .delete(authorize('Admin'), deleteApprovalFlow);

module.exports = router;
