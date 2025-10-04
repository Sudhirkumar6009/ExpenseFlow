const mongoose = require('mongoose');
const { User } = require('./models');
require('dotenv').config();

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB Connected');
    
    const users = await User.find({}).select('+password');
    
    console.log('\n📊 Total Users:', users.length);
    console.log('\n👥 User Details:\n');
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. Email: ${user.email}`);
      console.log(`   Name: ${user.firstName} ${user.lastName}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Active: ${user.isActive}`);
      console.log(`   Password Hash: ${user.password ? user.password.substring(0, 20) + '...' : 'N/A'}`);
      console.log(`   Created: ${user.createdAt}`);
      console.log('');
    });
    
    if (users.length === 0) {
      console.log('⚠️  No users found in database!');
      console.log('👉 Please register first at: http://localhost:3001/auth/signup\n');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkUsers();
