const express = require('express');
const axios = require('axios');

const router = express.Router();
const API_URL = 'http://localhost:3000';

function requireLogin(req, res, next) {
    if (!req.session.token) {
        return res.redirect('/login');
    }
    next();
}

//GET /orders — admin list
router.get('/orders', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;

        const response = await axios.get(
            `${API_URL}/orders/admin/all`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        const orders = response.data.data.orders || [];

        res.render('orders/index', {
            title: 'Orders',
            orders
        });

    } catch (error) {
        console.error('Admin orders fetch error:', error.response?.data || error.message);
        res.render('orders/index', {
            title: 'Orders',
            orders: []
        });
    }
});

//GET /orders
router.get('/orders/:id', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const id = req.params.id;

        const response = await axios.get(
            `${API_URL}/orders/${id}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        const order = response.data.data.order;

        res.render('orders/show', {
            title: `Order ${order.order_number}`,
            order
        });

    } catch (error) {
        console.error('Order details error:', error.response?.data || error.message);
        res.redirect('/orders');
    }
});


//POST /orders
router.post('/orders/:id/status', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const id = req.params.id;
        const { status } = req.body;

        await axios.put(
            `${API_URL}/orders/${id}/status`,
            { status },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        res.redirect(`/orders/${id}`);

    } catch (error) {
        console.error('Update order status error:', error.response?.data || error.message);
        res.redirect(`/orders/${req.params.id}`);
    }
});

module.exports = router;
