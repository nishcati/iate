// server/src/routes/parent.routes.js
const express = require('express');
const { createParent, getAllParents, updateParent, getAParent, deleteParent } = require('../controllers/parent.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

// Create a new parent
router.post('/', authMiddleware, createParent);

// Get all parents
router.get('/', authMiddleware, getAllParents);

// Update a parent
router.patch('/:id', authMiddleware, updateParent);

// Get a single parent
router.get('/:id', authMiddleware, getAParent);

// Update a parent
router.put('/:id', authMiddleware, updateParent);

// Delete a parent
router.delete('/:id', authMiddleware, deleteParent);

module.exports = router;