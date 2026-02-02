// src/config/config.js
const dotenv = require('dotenv');

dotenv.config();

const config = {
  port: process.env.PORT || 5001,
  mongodbUri: process.env.MONGO_URL || 'mongodb+srv://iate_user:N8lIvwrpNY8QGjf1@nishfms.ejsy3.mongodb.net/iate_cp_chair?retryWrites=true&w=majority&appName=nishFMS',
  jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key',
  nodeEnv: process.env.NODE_ENV || 'development',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(','),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};

module.exports = config;