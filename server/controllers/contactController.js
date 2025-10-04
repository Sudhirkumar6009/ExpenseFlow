const { ContactForm } = require('../models/Newsletter');

// @desc    Submit contact form
// @route   POST /api/contact/submit
// @access  Public
exports.submitContactForm = async (req, res) => {
  try {
    const { name, email, subject, message, phone, company } = req.body;

    // Validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, subject, and message'
      });
    }

    // Create contact form submission
    const contactSubmission = await ContactForm.create({
      name,
      email: email.toLowerCase(),
      subject,
      message,
      phone,
      company
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for contacting us! We will get back to you soon.',
      data: contactSubmission
    });

  } catch (error) {
    console.error('Contact form submission error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during contact form submission',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get all contact form submissions (Admin only)
// @route   GET /api/contact/submissions
// @access  Private (Admin)
exports.getContactSubmissions = async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = {};
    if (status) {
      query.status = status;
    }

    const submissions = await ContactForm.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions
    });

  } catch (error) {
    console.error('Get contact submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update contact form submission status (Admin only)
// @route   PUT /api/contact/submissions/:id
// @access  Private (Admin)
exports.updateContactSubmission = async (req, res) => {
  try {
    const { status } = req.body;

    const submission = await ContactForm.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Contact submission not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact submission updated successfully',
      data: submission
    });

  } catch (error) {
    console.error('Update contact submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
