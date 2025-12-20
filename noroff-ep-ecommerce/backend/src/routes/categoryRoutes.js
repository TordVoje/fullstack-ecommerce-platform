const express = require('express');
const {
    listCategories,
    getSingleCategory,
    createCategoryHandler,
    updateCategoryHandler,
    deleteCategoryHandler,
} = require('../controllers/categoryController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public: GET /categories
router.get('/', listCategories);

// Public or admin: GET /categories/:id
router.get('/:id', getSingleCategory);

// Admin-only: POST /categories
router.post('/', authenticate, requireAdmin, createCategoryHandler);

// Admin-only: PUT /categories/:id
router.put('/:id', authenticate, requireAdmin, updateCategoryHandler);

// Admin-only: DELETE /categories/:id
router.delete('/:id', authenticate, requireAdmin, deleteCategoryHandler);

module.exports = router;
