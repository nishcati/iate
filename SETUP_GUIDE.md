# IATE Platform Setup Guide

This guide will walk you through setting up the IATE (Inclusive Assistive Technology Ecosystem) platform for development or testing.

## Prerequisites

Before getting started, make sure you have the following installed:

- Node.js (v14+)
- npm or yarn
- MongoDB (local installation or MongoDB Atlas account)
- Git

## Setting Up the Backend

1. Clone the repository or navigate to the server directory
2. Install dependencies:

```bash
cd server
npm install
```

3. Create a `.env` file in the server directory with the following content:

```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/iate
JWT_SECRET=your_super_secret_jwt_key_replace_in_production
JWT_EXPIRE=30d
```

Adjust the `MONGO_URI` if you're using MongoDB Atlas or a different port.

4. Seed the database with initial data:

```bash
# Create admin user
npm run seed:admin

# Create sample institution and users
npm run seed:institution
```

5. Start the backend server:

```bash
npm run dev
```

The server should start on port 5000 (or the port you specified in .env).

## Setting Up the Frontend

1. Navigate to the client directory
2. Install dependencies:

```bash
cd client
npm install
```

3. Create a `.env` file in the client directory with:

```
REACT_APP_API_URL=https://iate.ncahtnish.in
```

4. Start the frontend application:

```bash
npm start
```

The React application should open in your browser at http://localhost:3000.

## Available User Accounts

After running the seed scripts, you'll have the following users available:

1. **Admin User**
   - Email: admin@iate.org
   - Password: admin123
   - Role: admin

2. **Institution Admin**
   - Email: director@nish.ac.in
   - Password: nish123
   - Role: institution

3. **Staff User**
   - Email: staff@nish.ac.in
   - Password: staff123
   - Role: staff

## Basic Workflow Testing

Here's a basic workflow you can test with the created users:

1. **As Admin User**:
   - Create a new institution
   - Add staff members to the institution
   - Create a device for the institution

2. **As Institution Admin**:
   - Update institution profile
   - Add/manage staff members
   - Create and configure devices

3. **As Staff User**:
   - View assigned devices
   - Add patients
   - Take measurements for patients
   - Configure assistive devices based on measurements

## Troubleshooting

### Backend Issues

- If MongoDB connection fails, ensure MongoDB is running locally or check your connection string
- Check server logs for specific error messages
- Ensure all required environment variables are set in the .env file

### Frontend Issues

- If API calls fail, check that the backend server is running
- Verify the REACT_APP_API_URL points to the right backend server
- Check browser console for error messages

## Next Steps

Once you've set up the application, you can:

1. Explore the codebase to understand the structure
2. Create new components or features
3. Modify existing components to suit your needs
4. Add additional device types and measurement systems

For more detailed information, refer to the device documentation or the README files in each directory.