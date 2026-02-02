// server/src/routes/collection.routes.js
const express = require('express');
const { createCollection, getCollections, deleteCollection, getAllCollections } = require('../controllers/collection.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const photoController = require('../controllers/photo.controller');

const router = express.Router();

// Photo routes
router.post('/:id/photos', authMiddleware, photoController.addPhoto);
router.get('/:id/photos', authMiddleware, photoController.getPhotos);
router.put('/:id/photos/reorder', authMiddleware, photoController.reorderPhotos);
router.delete('/:id/photos/:photoId', authMiddleware, photoController.deletePhoto);

// Collection routes
router.delete('/:id', authMiddleware, deleteCollection);
router.post('/', authMiddleware, createCollection);
router.get('/', authMiddleware, getCollections);
router.get('/all', authMiddleware, getAllCollections);

module.exports = router;