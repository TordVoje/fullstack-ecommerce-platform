const express = require('express');
const axios = require('axios');

const router = express.Router();
const API_URL = process.env.API_URL || 'http://localhost:3000';

function requireLogin(req, res, next) {
    if (!req.session || !req.session.token) return res.redirect('/login');
    next();
}

// GET /memberships
router.get('/memberships', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;

        const response = await axios.get(`${API_URL}/memberships`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const memberships = response.data?.data?.memberships || [];

        return res.render('memberships/index', {
            title: 'Memberships',
            memberships,
            flashMessage: req.flash('error')[0] || '',
        });
    } catch (error) {
        console.error('Memberships page error:', error.response?.data || error.message);
        req.flash('error', 'Failed to load memberships');
        return res.redirect('/dashboard');
    }
});

// GET /memberships/edit
router.get('/memberships/:id/edit', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const { id } = req.params;

        const response = await axios.get(`${API_URL}/memberships/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const membership = response.data?.data?.membership;

        return res.render('memberships/edit', {
            title: 'Edit Membership',
            membership,
            flashMessage: req.flash('error')[0] || '',
        });
    } catch (error) {
        console.error('Membership edit load error:', error.response?.data || error.message);
        req.flash('error', 'Failed to load membership');
        return res.redirect('/memberships');
    }
});

// POST /memberships/edit
router.post('/memberships/:id/edit', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const { id } = req.params;

        await axios.put(
            `${API_URL}/memberships/${id}`,
            {
                name: req.body.name,
                min_items: req.body.min_items,
                max_items: req.body.max_items === '' ? null : req.body.max_items,
                discount_percent: req.body.discount_percent,
            },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        return res.redirect('/memberships');
    } catch (error) {
        console.error('Membership update error:', error.response?.data || error.message);
        req.flash('error', 'Failed to update membership');
        return res.redirect(`/memberships/${id}/edit`);
    }
});

module.exports = router;
