const jwt = require('jsonwebtoken');
const {
    getUserOrders,
    getOrderByIdForUser,
    updateOrderStatus,
    getAllOrdersAdmin,
} = require('../services/orderService');
const { successResponse, errorResponse } = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

function getRoleFromAuthHeader(req) {
    try {
        const header = req.headers.authorization || '';
        if (!header.startsWith('Bearer ')) return null;
        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        return decoded.role || null;
    } catch {
        return null;
    }
}

// GET /orders (current user's orders)
const listOrdersForUser = async (req, res) => {
    try {
        const userId = req.user.id;
        const orders = await getUserOrders(userId);

        if (!orders || orders.length === 0) {
            return res
                .status(404)
                .json(errorResponse('No orders found', 404, { orders: [] }));
        }

        return res.status(200).json(successResponse('Orders found', { orders }));
    } catch (error) {
        console.error('List orders error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to fetch orders', 500, { error: error.message }));
    }
};

// GET /orders (only own orders, unless admin)
const getSingleOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const role = getRoleFromAuthHeader(req);
        const isAdmin = role === 'Admin';

        const order = await getOrderByIdForUser(id, userId, isAdmin);

        if (!order) {
            return res.status(404).json(errorResponse('Order not found', 404));
        }

        return res.status(200).json(successResponse('Order found', { order }));
    } catch (error) {
        console.error('Get order error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to fetch order', 500, { error: error.message }));
    }
};

// PUT /orders/status (Admin only)
const updateOrderStatusHandler = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status) {
            return res.status(400).json(errorResponse('Status is required', 400));
        }

        const order = await updateOrderStatus(id, status);
        if (!order) {
            return res.status(400).json(errorResponse('Invalid status or order not found', 400));
        }

        return res.status(200).json(successResponse('Order status updated', { order }));
    } catch (error) {
        console.error('Update order status error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to update order status', 500, { error: error.message }));
    }
};

// GET /orders/admin/all (Admin only)
const listAllOrdersAdmin = async (req, res) => {
    try {
        const orders = await getAllOrdersAdmin();

        if (!orders || orders.length === 0) {
            return res
                .status(404)
                .json(errorResponse('No orders found', 404, { orders: [] }));
        }

        return res.status(200).json(successResponse('Orders found', { orders }));
    } catch (error) {
        console.error('Admin list orders error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to fetch orders', 500, { error: error.message }));
    }
};

module.exports = {
    listOrdersForUser,
    getSingleOrder,
    updateOrderStatusHandler,
    listAllOrdersAdmin,
};
