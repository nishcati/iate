// src/utils/seedAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/user.model');
const connectDB = require('../config/database');

const createAdminUser = async () => {
  try {
    // Connect to database
    await connectDB();
    
    console.log('Checking for existing admin user...');
    
    // Check if admin user already exists
    const adminExists = await User.findOne({ email: 'admin@iate.org' });
    
    if (adminExists) {
      console.log('Admin user already exists!');
      process.exit(0);
    }
    
    // Admin user does not exist, create one
    console.log('Creating admin user...');
    
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@iate.org',
      password: 'admin123', // This will be hashed by the pre-save hook
      role: 'admin'
    });
    
    console.log(`Admin user created with ID: ${adminUser._id}`);
    console.log('Email: admin@iate.org');
    console.log('Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

createAdminUser();