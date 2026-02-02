# Admin and Sample User Setup Guide

This guide will walk you through setting up administrator and sample users for the IATE platform and logging in.

## Prerequisites

Before proceeding, make sure you have:

1. MongoDB installed and running
2. Node.js and npm installed
3. Both the backend and frontend code set up

## Creating the Admin User

Follow these steps to create an admin user:

1. Open a terminal and navigate to the server directory
2. Run the seed script with the following command:

```bash
npm run seed:admin
```

This script will:
- Check if an admin user already exists
- If not, create a new admin user with the following credentials:
  - Email: admin@iate.org
  - Password: admin123
  - Role: admin

You should see output similar to this:

```
Checking for existing admin user...
Creating admin user...
Admin user created with ID: 60a1b2c3d4e5f6g7h8i9j0k1
Email: admin@iate.org
Password: admin123
```

**Important**: In a production environment, you should immediately change this password after the first login.

## Creating a Sample Institution and Users

To create a sample institution with users, run:

```bash
npm run seed:institution
```

This will create:

1. **Sample Institution**:
   - Name: National Institute of Speech and Hearing (NISH)
   - Location: Kerala, India

2. **Institution Admin User**:
   - Email: director@nish.ac.in
   - Password: nish123
   - Role: institution

3. **Staff User**:
   - Email: staff@nish.ac.in
   - Password: staff123
   - Role: staff

These sample users can be used to test different permission levels and functionality within the system.

## Starting the Application

1. Start the backend server:

```bash
# In the server directory
npm run dev
```

2. Start the frontend application:

```bash
# In the client directory
npm start
```

## Logging in

1. Open your browser and navigate to: `http://localhost:3000/login`
2. Enter the credentials for any of the created users:
   - Admin User: admin@iate.org / admin123
   - Institution Admin: director@nish.ac.in / nish123
   - Staff User: staff@nish.ac.in / staff123
3. Click the "Sign In" button

You should be logged in and redirected to the dashboard based on your role.

## User Role Capabilities

### Admin User
- Full access to all features of the platform
- Can manage all institutions, users, devices, and patients
- Can configure system-wide settings

### Institution User
- Can manage their institution profile
- Can add/manage staff members for their institution
- Can create and manage devices
- Can manage patients

### Staff User
- Can view and manage assigned devices
- Can add and manage patients
- Can take measurements and update patient data

## Creating Additional Users

As an admin or institution user, you can create additional users:

1. Navigate to the Users section in the sidebar
2. Click on "Add User"
3. Fill in the required information, including selecting a role

## Security Notes

For security purposes, please remember to:

1. Change the default passwords immediately after first login
2. Use strong passwords for all accounts
3. Regularly audit user accounts
4. Consider implementing additional security measures for production use