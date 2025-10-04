const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-management')
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/expenses', require('./routes/expenses'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/approval-flows', require('./routes/approvalFlows'));
app.use('/api/approvals', require('./routes/approvals'));
app.use('/api/currencies', require('./routes/currencies'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/newsletter', require('./routes/newsletter'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/pages', require('./routes/pages'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});


const PORT = process.env.PORT || 5000;

// Test currency service on startup
const currencyService = require('./utils/currencyService');

app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
    
    // Test currency service
    try {
        console.log('🔄 Testing currency service...');
        const rates = await currencyService.getExchangeRates('USD');
        console.log('✅ Currency service initialized successfully');
        console.log(`📊 Available currencies: ${Object.keys(rates.rates).length} currencies`);
    } catch (error) {
        console.warn('⚠️  Currency service using fallback rates:', error.message);
    }
});

app.get('/', (req, res) => {
  res.send('Expense Management System API is running');
});

module.exports = app;