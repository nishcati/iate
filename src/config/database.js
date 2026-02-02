// src/config/database.js
const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    // Use MONGO_URL from .env file (note: MONGO_URL not MONGO_URI)
    const mongoUri = process.env.MONGO_URL || 'mongodb+srv://iate_user:N8lIvwrpNY8QGjf1@nishfms.ejsy3.mongodb.net/iate_cp_chair?retryWrites=true&w=majority&appName=nishFMS';
        
    console.log('Connecting to MongoDB with URI:', mongoUri);
        
    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    logger.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;