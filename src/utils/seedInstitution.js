// src/utils/seedInstitution.js
require('dotenv').config();
const mongoose = require('mongoose');
const Institution = require('../models/institution.model');
const User = require('../models/user.model');
const connectDB = require('../config/database');

const createInstitutionAndUser = async () => {
  try {
    // Connect to database
    await connectDB();
    
    console.log('Checking for existing institution...');
    
    // Check if sample institution already exists
    const institutionExists = await Institution.findOne({ name: 'NISH' });
    
    let institutionId;
    
    if (institutionExists) {
      console.log('Institution "NISH" already exists!');
      institutionId = institutionExists._id;
    } else {
      // Create sample institution
      console.log('Creating sample institution "NISH"...');
      
      const institution = await Institution.create({
        name: 'National Institute of Speech and Hearing (NISH)',
        description: 'A premier institute for research and development in assistive technology and accessibility solutions.',
        website: 'https://nish.ac.in',
        phone: '+91-471-2596919',
        email: 'info@nish.ac.in',
        address: 'NISH Road, Sreekaryam PO, Trivandrum - 695017, Kerala, India',
        types: ['Research Institute', 'University']
      });
      
      institutionId = institution._id;
      console.log(`Institution created with ID: ${institutionId}`);
    }
    
    // Check if institution user already exists
    console.log('Checking for existing institution user...');
    const userExists = await User.findOne({ email: 'director@nish.ac.in' });
    
    if (userExists) {
      console.log('Institution user already exists!');
    } else {
      // Create institution admin user
      console.log('Creating institution user...');
      
      const institutionUser = await User.create({
        name: 'Dr. Samuel Johnson',
        email: 'director@nish.ac.in',
        password: 'nish123', // This will be hashed by the pre-save hook
        role: 'institution',
        institution: institutionId
      });
      
      console.log(`Institution user created with ID: ${institutionUser._id}`);
      console.log('Email: director@nish.ac.in');
      console.log('Password: nish123');
    }
    
    // Create a staff user
    console.log('Checking for existing staff user...');
    const staffExists = await User.findOne({ email: 'staff@nish.ac.in' });
    
    if (staffExists) {
      console.log('Staff user already exists!');
    } else {
      console.log('Creating staff user...');
      
      const staffUser = await User.create({
        name: 'Priya Sharma',
        email: 'staff@nish.ac.in',
        password: 'staff123', // This will be hashed by the pre-save hook
        role: 'staff',
        institution: institutionId
      });
      
      console.log(`Staff user created with ID: ${staffUser._id}`);
      console.log('Email: staff@nish.ac.in');
      console.log('Password: staff123');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating institution and users:', error);
    process.exit(1);
  }
};

createInstitutionAndUser();