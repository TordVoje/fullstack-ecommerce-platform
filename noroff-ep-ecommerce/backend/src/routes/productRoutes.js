const express = require('express');
const {
    listProducts,
    getSingleProduct,
    createProductHandler,
    updateProductHandler,
    deleteProductHandler,
    uploadImageHandler,
} = require('../controllers/productController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// Public
router.get('/', listProducts);
router.get('/:id', getSingleProduct);

// Admin only (JSON body)
router.post('/', authenticate, requireAdmin, createProductHandler);
router.put('/:id', authenticate, requireAdmin, updateProductHandler);
router.delete('/:id', authenticate, requireAdmin, deleteProductHandler);

// Admin only (file upload - multipart/form-data)
router.post(
    '/upload-image',
    authenticate,
    requireAdmin,
    upload.single('image'),
    uploadImageHandler
);

module.exports = router;
