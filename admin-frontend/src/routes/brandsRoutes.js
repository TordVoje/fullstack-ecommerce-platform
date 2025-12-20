const express = require('express');
const axios = require('axios');

const router = express.Router();
const API_URL = 'http://localhost:3000';

function requireLogin(req, res, next) {
    if (!req.session.token) return res.redirect('/login');
    next();
}

// GET /brands (list)
router.get('/brands', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;

        const resp = await axios.get(`${API_URL}/brands`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const brands = resp.data?.data?.brands || [];

        return res.render('brands/index', {
            title: 'Brands',
            brands,
        });
    } catch (error) {
        console.error('Brands list error:', error.response?.data || error.message);
        req.flash('error', 'Failed to load brands');
        return res.render('brands/index', { title: 'Brands', brands: [] });
    }
});

// GET /brands/create
router.get('/brands/create', requireLogin, (req, res) => {
    res.render('brands/create', { title: 'Add Brand' });
});

// POST /brands/create
router.post('/brands/create', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const name = (req.body.name || '').trim();

        if (!name) {
            req.flash('error', 'Brand name is required');
            return res.redirect('/brands/create');
        }

        await axios.post(
            `${API_URL}/brands`,
            { name },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        req.flash('success', 'Brand created');
        return res.redirect('/brands');
    } catch (error) {
        console.error('Create brand error:', error.response?.data || error.message);
        req.flash('error', error.response?.data?.data?.result || 'Failed to create brand');
        return res.redirect('/brands/create');
    }
});

// GET /brands/edit
router.get('/brands/:id/edit', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const id = req.params.id;

        // If your backend doesn't have GET /brands/:id, we can grab all and find one
        const resp = await axios.get(`${API_URL}/brands`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const brands = resp.data?.data?.brands || [];
        const brand = brands.find((b) => String(b.id) === String(id));

        if (!brand) {
            req.flash('error', 'Brand not found');
            return res.redirect('/brands');
        }

        return res.render('brands/edit', {
            title: 'Edit Brand',
            brand,
        });
    } catch (error) {
        console.error('Edit brand load error:', error.response?.data || error.message);
        req.flash('error', 'Failed to load brand');
        return res.redirect('/brands');
    }
});

// POST /brands/edit
router.post('/brands/:id/edit', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const id = req.params.id;
        const name = (req.body.name || '').trim();

        if (!name) {
            req.flash('error', 'Brand name is required');
            return res.redirect(`/brands/${id}/edit`);
        }

        await axios.put(
            `${API_URL}/brands/${id}`,
            { name },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        req.flash('success', 'Brand updated');
        return res.redirect('/brands');
    } catch (error) {
        console.error('Update brand error:', error.response?.data || error.message);
        req.flash('error', error.response?.data?.data?.result || 'Failed to update brand');
        return res.redirect(`/brands/${req.params.id}/edit`);
    }
});

// GET /brands/delete
router.get('/brands/:id/delete', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const id = req.params.id;

        await axios.delete(`${API_URL}/brands/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        req.flash('success', 'Brand deleted');
        return res.redirect('/brands');
    } catch (error) {
        console.error('Delete brand error:', error.response?.data || error.message);
        req.flash('error', error.response?.data?.data?.result || 'Failed to delete brand');
        return res.redirect('/brands');
    }
});

module.exports = router;
