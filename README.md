# Assistive Device Platform - Backend API

Backend REST API for the Assistive Device Platform application built with Node.js, Express, and MongoDB.

## Features

- RESTful API endpoints for institutions, users, projects, and patients
- JWT-based authentication with role-based authorization
- Secure password handling with bcrypt
- Input validation and error handling
- Measurement calculation engine for assistive devices
- File uploads for institution logos
- Email notifications for password resets

## Tech Stack

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **Winston** - Logging
- **Math.js** - Calculation engine
- **Nodemailer** - Email service

## Requirements

- Node.js 14+
- MongoDB 4.4+

## Installation

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/assistive-device-platform.git
   cd assistive-device-platform/backend
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Create environment variables file
   ```bash
   cp .env.template .env
   ```

4. Update the `.env` file with your configuration values

5. Create required directories
   ```bash
   mkdir -p public/uploads logs
   ```

## Running the Application

### Development mode
```bash
npm run dev
```

### Production mode
```bash
npm start
```

## API Documentation

### Authentication Routes

- `POST /api/auth/register` - Register a new institution and admin user
- `POST /api/auth/login` - Authenticate user and get token
- `POST /api/auth/forgot-password` - Send password reset email
- `PUT /api/auth/reset-password/:resettoken` - Reset password with token
- `GET /api/auth/me` - Get current user info
- `PUT /api/auth/update-password` - Update password for logged in user
- `GET /api/auth/verify` - Verify JWT token is valid

### Institution Routes

- `GET /api/institutions/profile` - Get current institution profile
- `PUT /api/institutions/profile` - Update institution profile (admin)
- `PUT /api/institutions/upload-logo` - Upload institution logo (admin)
- `GET /api/institutions/statistics` - Get institution statistics
- `GET /api/institutions/users` - Get all users in institution (admin)
- `POST /api/institutions/users` - Create new user in institution (admin)
- `GET /api/institutions/users/:id` - Get specific user details (admin)
- `PUT /api/institutions/users/:id` - Update user (admin)
- `DELETE /api/institutions/users/:id` - Delete user (admin)

### Device Routes

- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new device (admin)
- `GET /api/projects/:id` - Get specific device
- `PUT /api/projects/:id` - Update device (admin)
- `DELETE /api/projects/:id` - Delete device (admin)
- `POST /api/projects/:id/inputs` - Define input measurements (admin)
- `POST /api/projects/:id/outputs` - Define output measurements (admin)
- `POST /api/projects/:id/formulas` - Define formulas (admin)
- `POST /api/projects/:id/test-calculation` - Test calculation with sample inputs
- `GET /api/projects/:id/patients` - Get patients assigned to device

### Patient Routes

- `GET /api/patients` - Get all patients
- `POST /api/patients` - Create new patient
- `GET /api/patients/:id` - Get specific patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient
- `POST /api/patients/:id/projects` - Assign patient to device
- `DELETE /api/patients/:id/projects/:projectId` - Remove patient from device
- `GET /api/patients/:id/projects/:projectId/measurements` - Get measurement history
- `POST /api/patients/:id/projects/:projectId/measurements` - Submit measurements

### User Routes

- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update current user profile
- `PUT /api/users/change-password` - Change current user password
- `GET /api/users` - Get all users (admin)
- `POST /api/users` - Create new user (admin)
- `GET /api/users/:id` - Get specific user (admin)
- `PUT /api/users/:id` - Update user (admin)
- `DELETE /api/users/:id` - Delete user (admin)
- `PUT /api/users/:id/status` - Activate/deactivate user (admin)
- `PUT /api/users/:id/reset-password` - Reset user password (admin)

## License

MIT