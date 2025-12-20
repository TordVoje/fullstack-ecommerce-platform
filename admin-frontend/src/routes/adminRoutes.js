const express = require('express');
const axios = require('axios');

const router = express.Router();
const API_URL = 'http://localhost:3000';

// Middleware to require login
function requireLogin(req, res, next) {
    if (!req.session.token) {
        return res.redirect('/login');
    }
    next();
}

// Redirect root -> /login (or /dashboard if logged in)
router.get('/', (req, res) => {
    if (req.session.token) return res.redirect('/dashboard');
    return res.redirect('/login');
});

// GET /login
router.get('/login', (req, res) => {
    res.render('login', { title: 'Login' });
});

// POST /login
router.post('/login', async (req, res) => {
    try {
        const response = await axios.post(`${API_URL}/auth/login`, {
            email: req.body.email,
            password: req.body.password,
        });

        const user = response.data.data.user;

        if (user.role !== 'Admin') {
            req.flash('error', 'Access denied. Admins only.');
            return res.redirect('/login');
        }

        req.session.token = response.data.data.token;
        req.session.user = user;

        return res.redirect('/dashboard');
    } catch (err) {
        console.error('Admin login error:', err.response?.data || err.message);
        req.flash('error', 'Invalid credentials');
        return res.redirect('/login');
    }
});

// DASHBOARD (with stats)
router.get('/dashboard', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;

        const statsRes = await axios.get(`${API_URL}/stats`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        return res.render('dashboard/index', {
            title: 'Dashboard',
            stats: statsRes.data.data, // IMPORTANT: makes <%= stats %> available
        });
    } catch (error) {
        console.error('Dashboard stats error:', error.response?.data || error.message);

        return res.render('dashboard/index', {
            title: 'Dashboard',
            stats: null, // avoids "stats is not defined"
        });
    }
});

module.exports = router;


// GET /logout
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

module.exports = router;
