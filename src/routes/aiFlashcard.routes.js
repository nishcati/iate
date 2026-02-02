// server/src/routes/aiFlashcard.routes.js
const express = require('express');
const {
  generateFlashcards,
  regenerateImage,
  saveToCollections,
  getAICollections,
  deleteAICollection
} = require('../controllers/aiFlashcard.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Generate AI flashcards
router.post('/generate', generateFlashcards);

// Regenerate a specific image in a collection
router.post('/:id/regenerate/:index', regenerateImage);

// Save AI collection to regular collections
router.post('/:id/save', saveToCollections);

// Get all AI collections for authenticated user
router.get('/', getAICollections);

// Delete an AI collection
router.delete('/:id', deleteAICollection);

module.exports = router;
