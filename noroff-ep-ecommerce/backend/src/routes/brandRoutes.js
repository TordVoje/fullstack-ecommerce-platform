const express = require('express');
const {
  listBrands,
  getSingleBrand,
  createBrandHandler,
  updateBrandHandler,
  deleteBrandHandler,
} = require('../controllers/brandController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public: GET /brands
router.get('/', listBrands);

// Public or admin: GET /brands/:id
router.get('/:id', getSingleBrand);

// Admin-only: POST /brands
router.post('/', authenticate, requireAdmin, createBrandHandler);

// Admin-only: PUT /brands/:id
router.put('/:id', authenticate, requireAdmin, updateBrandHandler);

// Admin-only: DELETE /brands/:id
router.delete('/:id', authenticate, requireAdmin, deleteBrandHandler);

module.exports = router;
