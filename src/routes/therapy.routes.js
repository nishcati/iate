// server/src/routes/therapy.routes.js
const express = require('express');
const router = express.Router();
const {
  createTherapy,
  getTherapies,
  getTherapyById,
  updateTherapy,
  deleteTherapy,
  addResource,
  removeResource
} = require('../controllers/therapy.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(authMiddleware);

// CRUD routes
router.post('/', createTherapy);
router.get('/', getTherapies);
router.get('/:id', getTherapyById);
router.put('/:id', updateTherapy);
router.delete('/:id', deleteTherapy);

// Resource management
router.post('/:id/resources', addResource);
router.delete('/:id/resources/:resourceId', removeResource);

module.exports = router;
