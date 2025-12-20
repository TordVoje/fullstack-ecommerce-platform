const express = require('express');
const {
    listOrdersForUser,
    getSingleOrder,
    updateOrderStatusHandler,
    listAllOrdersAdmin,
} = require('../controllers/orderController');

const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin must be defined BEFORE "/:id" to avoid path conflicts
router.get('/admin/all', authenticate, requireAdmin, listAllOrdersAdmin);

// User: own orders
router.get('/', authenticate, listOrdersForUser);
router.get('/:id', authenticate, getSingleOrder);

// Admin: update status
router.put('/:id/status', authenticate, requireAdmin, updateOrderStatusHandler);

module.exports = router;
