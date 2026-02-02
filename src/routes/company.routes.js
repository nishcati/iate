// src/routes/company.routes.js
const express = require('express');
const {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
  deleteCompany,
  getCompanyStaff,
  getCompanyDevices,
  getCompanyOrders,
  getCompanyStats
} = require('../controllers/company.controller');

const router = express.Router();

const { protect, authorize, checkPermission } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Routes
router
  .route('/')
  .get(authorize('admin'), getCompanies)
  .post(authorize('admin'), checkPermission('company', 'create'), createCompany);

router
  .route('/:id')
  .get(authorize('admin', 'company_admin'), getCompany)
  .put(authorize('admin', 'company_admin'), checkPermission('company', 'edit'), updateCompany)
  .delete(authorize('admin'), checkPermission('company', 'delete'), deleteCompany);

router.route('/:id/staff').get(authorize('admin', 'company_admin'), getCompanyStaff);

router.route('/:id/devices').get(authorize('admin', 'company_admin'), getCompanyDevices);

router.route('/:id/orders').get(authorize('admin', 'company_admin'), getCompanyOrders);

router.route('/:id/stats').get(authorize('admin', 'company_admin'), getCompanyStats);

module.exports = router;
