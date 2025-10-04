const { User, Company } = require('../models');

// @desc    Create new user (Manager/Employee) - Admin only
// @route   POST /api/users
// @access  Private (Admin)
exports.createUser = async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      role,
      managerId,
      department,
      phone
    } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    if (!role || !['Manager', 'Employee'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either Manager or Employee'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Validate manager if provided
    if (managerId) {
      const manager = await User.findById(managerId);
      if (!manager) {
        return res.status(404).json({
          success: false,
          message: 'Manager not found'
        });
      }
      
      // Check if manager belongs to same company
      if (manager.company.toString() !== req.user.company._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Manager must belong to the same company'
        });
      }
    }

    // Create user in Admin's company
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      firstName,
      lastName,
      role,
      company: req.user.company._id,
      manager: managerId || null,
      department,
      phone
    });

    // Return user data without password
    const userData = await User.findById(user._id)
      .select('-password')
      .populate('company', 'name defaultCurrency')
      .populate('manager', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: `${role} created successfully`,
      data: userData
    });

  } catch (error) {
    console.error('Create user error:', error);
    
    // Handle mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during user creation',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all users in company
// @route   GET /api/users
// @access  Private (Admin, Manager)
exports.getUsers = async (req, res) => {
  try {
    const query = { company: req.user.company._id };

    // Add filters if provided
    if (req.query.role) {
      query.role = req.query.role;
    }

    if (req.query.isActive !== undefined) {
      query.isActive = req.query.isActive === 'true';
    }

    const users = await User.find(query)
      .select('-password')
      .populate('company', 'name defaultCurrency')
      .populate('manager', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('company', 'name defaultCurrency')
      .populate('manager', 'firstName lastName email role');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user belongs to same company (unless admin)
    if (req.user.role !== 'Admin' && 
        user.company._id.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this user'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update user (Admin only)
// @route   PUT /api/users/:id
// @access  Private (Admin)
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user belongs to same company
    if (user.company.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user'
      });
    }

    // Fields that can be updated by admin
    const allowedUpdates = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      role: req.body.role,
      manager: req.body.manager,
      department: req.body.department,
      phone: req.body.phone,
      isActive: req.body.isActive
    };

    // Remove undefined fields
    Object.keys(allowedUpdates).forEach(key => 
      allowedUpdates[key] === undefined && delete allowedUpdates[key]
    );

    // Validate manager if provided
    if (allowedUpdates.manager) {
      const manager = await User.findById(allowedUpdates.manager);
      if (!manager || manager.company.toString() !== user.company.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Invalid manager or manager not in same company'
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      allowedUpdates,
      {
        new: true,
        runValidators: true
      }
    ).select('-password')
     .populate('company', 'name defaultCurrency')
     .populate('manager', 'firstName lastName email');

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user belongs to same company
    if (user.company.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this user'
      });
    }

    // Prevent deleting self
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: {}
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get users by manager
// @route   GET /api/users/manager/:managerId
// @access  Private
exports.getUsersByManager = async (req, res) => {
  try {
    const users = await User.find({ 
      manager: req.params.managerId,
      company: req.user.company._id 
    })
    .select('-password')
    .populate('company', 'name defaultCurrency')
    .populate('manager', 'firstName lastName email');

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (error) {
    console.error('Get users by manager error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Assign manager to employee
// @route   POST /api/users/:id/assign-manager
// @access  Private (Admin)
exports.assignManager = async (req, res) => {
  try {
    const { managerId } = req.body;

    if (!managerId) {
      return res.status(400).json({
        success: false,
        message: 'Manager ID is required'
      });
    }

    // Get the employee
    const employee = await User.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Check if employee belongs to same company
    if (employee.company.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user'
      });
    }

    // Get the manager
    const manager = await User.findById(managerId);
    if (!manager) {
      return res.status(404).json({
        success: false,
        message: 'Manager not found'
      });
    }

    // Check if manager belongs to same company
    if (manager.company.toString() !== req.user.company._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Manager must belong to the same company'
      });
    }

    // Check if manager has appropriate role
    if (!['Manager', 'Admin'].includes(manager.role)) {
      return res.status(400).json({
        success: false,
        message: 'Selected user must be a Manager or Admin'
      });
    }

    // Assign manager
    employee.manager = managerId;
    await employee.save();

    const updatedEmployee = await User.findById(employee._id)
      .select('-password')
      .populate('company', 'name defaultCurrency')
      .populate('manager', 'firstName lastName email role');

    res.status(200).json({
      success: true,
      message: 'Manager assigned successfully',
      data: updatedEmployee
    });

  } catch (error) {
    console.error('Assign manager error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Change user role
// @route   POST /api/users/:id/change-role
// @access  Private (Admin)
exports.changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        message: 'Role is required'
      });
    }

    if (!['Employee', 'Manager', 'Admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be Employee, Manager, or Admin'
      });
    }

    // Get the user
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user belongs to same company
    if (user.company.toString() !== req.user.company._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this user'
      });
    }

    // Prevent changing own role
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role'
      });
    }

    // Update role
    user.role = role;
    await user.save();

    const updatedUser = await User.findById(user._id)
      .select('-password')
      .populate('company', 'name defaultCurrency')
      .populate('manager', 'firstName lastName email role');

    res.status(200).json({
      success: true,
      message: `User role changed to ${role} successfully`,
      data: updatedUser
    });

  } catch (error) {
    console.error('Change user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
