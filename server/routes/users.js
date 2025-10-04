const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getUsersByManager
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Get all users (Admin and Manager can see all users)
router.get('/', authorize('Admin', 'Manager'), getUsers);

// Create new user (Manager/Employee) - Admin only
router.post('/', authorize('Admin'), createUser);

// Get users by manager
router.get('/manager/:managerId', getUsersByManager);

// Get, update, delete specific user
router.route('/:id')
  .get(getUser)
  .put(authorize('Admin'), updateUser)
  .delete(authorize('Admin'), deleteUser);

module.exports = router;
