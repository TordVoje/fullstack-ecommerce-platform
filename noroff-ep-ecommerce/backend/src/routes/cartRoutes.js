const express = require('express');
const {
    addToCartHandler,
    getCartHandler,
    checkoutHandler,
} = require('../controllers/cartController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// Only logged-in users can use the cart
router.post('/cart/add', authenticate, addToCartHandler);
router.get('/cart', authenticate, getCartHandler);
router.post('/cart/checkout/now', authenticate, checkoutHandler);

module.exports = router;
