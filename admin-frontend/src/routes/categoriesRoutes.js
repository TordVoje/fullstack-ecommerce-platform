const express = require('express');
const axios = require('axios');

const router = express.Router();
const API_URL = 'http://localhost:3000';

function requireLogin(req, res, next) {
    if (!req.session.token) return res.redirect('/login');
    next();
}

// GET /categories
router.get('/categories', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;

        const resp = await axios.get(`${API_URL}/categories`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        const categories = resp.data?.data?.categories || [];

        return res.render('categories/index', {
            title: 'Categories',
            categories,
        });
    } catch (error) {
        console.error('Categories list error:', error.response?.data || error.message);
        req.flash('error', 'Failed to load categories');
        return res.render('categories/index', { title: 'Categories', categories: [] });
    }
});

// GET /categories/create
router.get('/categories/create', requireLogin, (req, res) => {
    res.render('categories/create', { title: 'Add Category' });
});

// POST /categories/create
router.post('/categories/create', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const name = (req.body.name || '').trim();

        if (!name) {
            req.flash('error', 'Category name is required');
            return res.redirect('/categories/create');
        }

        await axios.post(
            `${API_URL}/categories`,
            { name },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        req.flash('success', 'Category created');
        return res.redirect('/categories');
    } catch (error) {
        console.error('Create category error:', error.response?.data || error.message);
        req.flash('error', error.response?.data?.data?.result || 'Failed to create category');
        return res.redirect('/categories/create');
    }
});

// GET /categories/edit
router.get('/categories/:id/edit', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const id = req.params.id;

        const resp = await axios.get(`${API_URL}/categories`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        const categories = resp.data?.data?.categories || [];
        const category = categories.find((c) => String(c.id) === String(id));

        if (!category) {
            req.flash('error', 'Category not found');
            return res.redirect('/categories');
        }

        return res.render('categories/edit', {
            title: 'Edit Category',
            category,
        });
    } catch (error) {
        console.error('Edit category load error:', error.response?.data || error.message);
        req.flash('error', 'Failed to load category');
        return res.redirect('/categories');
    }
});

// POST /categories/edit
router.post('/categories/:id/edit', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const id = req.params.id;
        const name = (req.body.name || '').trim();

        if (!name) {
            req.flash('error', 'Category name is required');
            return res.redirect(`/categories/${id}/edit`);
        }

        await axios.put(
            `${API_URL}/categories/${id}`,
            { name },
            { headers: { Authorization: `Bearer ${token}` } }
        );

        req.flash('success', 'Category updated');
        return res.redirect('/categories');
    } catch (error) {
        console.error('Update category error:', error.response?.data || error.message);
        req.flash('error', error.response?.data?.data?.result || 'Failed to update category');
        return res.redirect(`/categories/${req.params.id}/edit`);
    }
});

// GET /categories/delete
router.get('/categories/:id/delete', requireLogin, async (req, res) => {
    try {
        const token = req.session.token;
        const id = req.params.id;

        await axios.delete(`${API_URL}/categories/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        req.flash('success', 'Category deleted');
        return res.redirect('/categories');
    } catch (error) {
        console.error('Delete category error:', error.response?.data || error.message);
        req.flash('error', error.response?.data?.data?.result || 'Failed to delete category');
        return res.redirect('/categories');
    }
});

module.exports = router;
