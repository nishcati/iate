// server/src/routes/teacher.routes.js
const express = require('express');
const { createTeacher, getAllTeachers, updateTeacher, getATeacher, deleteTeacher } = require('../controllers/teacher.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

// Create a new teacher
router.post('/', authMiddleware, createTeacher);

// Get all teachers
router.get('/', authMiddleware, getAllTeachers);

// Update a teacher
router.patch('/:id', authMiddleware, updateTeacher);

// Get a single teacher
router.get('/:id', authMiddleware, getATeacher);

// Update a teacher
router.put('/:id', authMiddleware, updateTeacher);

// Delete a teacher
router.delete('/:id', authMiddleware, deleteTeacher);

module.exports = router;