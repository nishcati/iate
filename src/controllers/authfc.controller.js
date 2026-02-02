// src/controllers/userFc.controller.js
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const UserFC = require('../models/userfc.model');
const Teacher = require('../models/teacher.model');
const Parent = require('../models/parent.model');
const config = require('../config/config');
const AppError = require('../middleware/error.middleware');
const sendEmail = require('../utils/sendEmail');

const jwtSecret = config.jwtSecret;

// Enhanced token generation with user data
const generateToken = async (user, rememberMe = false) => {
  const permissions = await getPermissions(user);

  // Token expiry: 60 days if rememberMe, otherwise 60 days (default)
  const expiryTime = rememberMe ? (60 * 24 * 60 * 60) : (60 * 24 * 60 * 60); // 60 days

  const payload = {
    sub: user._id,
    id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    permissions: permissions,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiryTime,
  };

  return jwt.sign(payload, jwtSecret);
};

const getPermissions = async (user) => {
  switch (user.role) {
    case 'teacher':
      const teacherDetails = await Teacher.findOne({ email: user.email });
      if (teacherDetails) {
        return {
          canUpload: teacherDetails.permissions.canUpload,
          canDownload: teacherDetails.permissions.canDownload,
          canEdit: teacherDetails.permissions.canEdit,
          canDelete: teacherDetails.permissions.canDelete
        };
      }
      return {
        canUpload: false,
        canDownload: true,
        canEdit: false,
        canDelete: false
      };

    case 'parent':
      const parentDetails = await Parent.findOne({ email: user.email });
      if (parentDetails) {
        return {
          canView: parentDetails.permissions.canView,
          canDownload: parentDetails.permissions.canDownload
        };
      }
      return {
        canView: true,
        canDownload: true
      };

    case 'admin':
      return {
        canUpload: true,
        canDownload: true,
        canEdit: true,
        canDelete: true,
        canManageUsers: true
      };

    case 'student':
      return {
        canView: true,
        canDownload: true,
        canSubmit: true
      };

    default:
      return {
        canView: true,
        canDownload: false
      };
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;

    // Check if email and password exist
    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    // Find user & include password field
    const user = await UserFC.findOne({ email }).select('+password');

    // Verify user exists and password is correct
    if (!user || !(await user.matchPassword(password))) {
      return next(new AppError('Incorrect email or password', 401));
    }

    // Generate JWT token with user data (pass rememberMe)
    const token = await generateToken(user, rememberMe);

    // Get role-based permissions
    const permissions = await getPermissions(user);

    // Remove password from output
    user.password = undefined;

    res.status(200).json({
      status: 'success',
      token,
      user: {
        ...user.toObject(),
        permissions
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.createSampleUser = async (req, res, next) => {
  try {
    const user = await UserFC.create({
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
      role: 'teacher'
    });

    const permissions = await getPermissions(user);

    res.status(201).json({
      status: 'success',
      message: 'Sample user created',
      user: {
        email: user.email,
        name: user.name,
        role: user.role,
        permissions
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.sub || req.user.id;
    const user = await UserFC.findById(userId).select('-password');
    console.log(`Fetching user with ID: ${userId}`);
    
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    const permissions = await getPermissions(user);

    res.status(200).json({
      status: 'success',
      data: {
        ...user.toObject(),
        permissions
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    res.status(200).json({
      status: 'success',
      message: 'Successfully logged out'
    });
  } catch (error) {
    next(error);
  }
};

// Generate a random secure password
const generateRandomPassword = () => {
  const length = 12;
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  const cryptoObj = crypto.randomBytes(length);

  for (let i = 0; i < length; i++) {
    password += charset[cryptoObj[i] % charset.length];
  }

  return password;
};

// @desc    Forgot password - Generate new temp password and send via email
// @route   POST /api/userfc/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return next(new AppError('Please provide an email address', 400));
    }

    // Find user by email
    const user = await UserFC.findOne({ email });

    if (!user) {
      return next(new AppError('No user found with that email address', 404));
    }

    // Generate new temporary password
    const temporaryPassword = generateRandomPassword();

    // Update user's password (will be hashed by pre-save hook)
    user.password = temporaryPassword;
    await user.save();

    // Create email message with security warnings
    const message = `
      Hello ${user.name},

      You have requested a password reset for your IATE Flashcard account.

      Your new temporary password is: ${temporaryPassword}

      ⚠️ IMPORTANT SECURITY WARNINGS:

      1. Please log in immediately and change this temporary password to a secure password of your choice.
      2. If you did not request this password reset, please contact our support team immediately as your account may be compromised.
      3. Never share your password with anyone.
      4. Use a strong, unique password that you don't use for other accounts.
      5. Enable two-factor authentication if available for added security.

      ⚠️ MISUSE WARNING:
      Unauthorized access to accounts is a serious violation and may result in:
      - Immediate account suspension
      - Legal action under applicable cyber security laws
      - Reporting to relevant authorities

      This is an automated message. Please do not reply to this email.

      If you continue to experience issues, please contact support at support@iate.org

      Best regards,
      IATE Flashcard Platform Team
    `;

    const htmlMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background-color: #6B46C1; padding: 20px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; text-align: center;">IATE Flashcard Platform</h1>
        </div>

        <div style="background-color: white; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #2D3748; margin-top: 0;">Password Reset Request</h2>

          <p style="color: #4A5568; font-size: 16px;">Hello ${user.name},</p>

          <p style="color: #4A5568; font-size: 16px;">
            You have requested a password reset for your IATE Flashcard account.
          </p>

          <div style="background-color: #EDF2F7; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="color: #2D3748; font-size: 14px; margin: 0 0 10px 0;"><strong>Your new temporary password is:</strong></p>
            <p style="color: #6B46C1; font-size: 20px; font-weight: bold; font-family: monospace; margin: 0; word-break: break-all;">
              ${temporaryPassword}
            </p>
          </div>

          <div style="background-color: #FFF5F5; border-left: 4px solid #E53E3E; padding: 15px; margin: 20px 0;">
            <h3 style="color: #E53E3E; margin-top: 0;">⚠️ IMPORTANT SECURITY WARNINGS</h3>
            <ol style="color: #4A5568; font-size: 14px; line-height: 1.6;">
              <li><strong>Change your password immediately</strong> after logging in with this temporary password.</li>
              <li>If you did not request this reset, <strong>contact support immediately</strong> as your account may be compromised.</li>
              <li><strong>Never share your password</strong> with anyone.</li>
              <li>Use a <strong>strong, unique password</strong> that you don't use for other accounts.</li>
              <li>Enable two-factor authentication if available for added security.</li>
            </ol>
          </div>

          <div style="background-color: #FFFAF0; border-left: 4px solid #D69E2E; padding: 15px; margin: 20px 0;">
            <h3 style="color: #D69E2E; margin-top: 0;">⚠️ MISUSE WARNING</h3>
            <p style="color: #4A5568; font-size: 14px; line-height: 1.6; margin: 0;">
              Unauthorized access to accounts is a serious violation and may result in:
            </p>
            <ul style="color: #4A5568; font-size: 14px; line-height: 1.6;">
              <li>Immediate account suspension</li>
              <li>Legal action under applicable cyber security laws</li>
              <li>Reporting to relevant authorities</li>
            </ul>
          </div>

          <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 30px 0;">

          <p style="color: #718096; font-size: 12px; line-height: 1.5;">
            This is an automated message. Please do not reply to this email.<br>
            If you continue to experience issues, please contact support at
            <a href="mailto:support@iate.org" style="color: #6B46C1;">support@iate.org</a>
          </p>

          <p style="color: #718096; font-size: 12px; margin-top: 20px;">
            Best regards,<br>
            <strong>IATE Flashcard Platform Team</strong>
          </p>
        </div>
      </div>
    `;

    // Send email
    try {
      await sendEmail({
        email: user.email,
        subject: 'IATE Flashcard - Password Reset Request',
        message: message,
        html: htmlMessage
      });

      res.status(200).json({
        status: 'success',
        message: 'A new temporary password has been sent to your email address. Please check your inbox and login with the new password.'
      });
    } catch (emailError) {
      // If email fails, revert password change
      console.error('Email sending failed:', emailError);
      return next(new AppError('Email could not be sent. Please try again later.', 500));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password (change password when logged in)
// @route   PUT /api/userfc/reset-password
// @access  Private
exports.resetPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return next(new AppError('Please provide current password and new password', 400));
    }

    if (newPassword.length < 6) {
      return next(new AppError('New password must be at least 6 characters', 400));
    }

    // Get user with password
    const userId = req.user._id || req.user.sub || req.user.id;
    const user = await UserFC.findById(userId).select('+password');

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // Verify current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return next(new AppError('Current password is incorrect', 401));
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Generate new token
    const token = await generateToken(user);

    res.status(200).json({
      status: 'success',
      message: 'Password updated successfully',
      token
    });
  } catch (error) {
    next(error);
  }
};