const express = require('express');
const axios = require('axios');

const router = express.Router();
const API_URL = process.env.API_URL || 'http://localhost:3000';

function requireLogin(req, res, next) {
    if (!req.session || !req.session.token) {
        return res.redirect('/login');
    }
    next();
}

// GET /users (admin list)
router.get('/users', requireLogin, async (req, res) => {
    const token = req.session.token;

    try {
        const response = await axios.get(`${API_URL}/users`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const users = response.data?.data?.users || [];

        return res.render('users/index', {
            title: 'Users',
            users,
            flashMessage: req.flash('error')[0] || '',
            debugError: null,
        });
    } catch (error) {
        const status = error.response?.status;
        const data = error.response?.data;

        console.error('GET /users failed:', status, data || error.message);

        //Stay on /users and show what went wrong
        return res.render('users/index', {
            title: 'Users',
            users: [],
            flashMessage: 'Failed to load users',
            debugError: data ? JSON.stringify(data, null, 2) : error.message,
        });
    }
});

// POST /users/role (update user role)
router.post('/users/:id/role', requireLogin, async (req, res) => {
    const token = req.session.token;

    try {
        const id = req.params.id;
        const { roleName } = req.body;

        await axios.put(
            `${API_URL}/users/${id}/role`,
            { roleName },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        return res.redirect('/users');
    } catch (error) {
        console.error('Update user role failed:', error.response?.data || error.message);
        req.flash('error', 'Failed to update user role');
        return res.redirect('/users');
    }
});

module.exports = router;
