const express = require('express');
const axios = require('axios');

const router = express.Router();
const API_URL = 'http://localhost:3000';

// Same helper as in adminRoutes
function requireLogin(req, res, next) {
  if (!req.session || !req.session.token) {
    return res.redirect('/login');
  }
  next();
}

// GET /products
router.get('/products', requireLogin, async (req, res) => {
  try {
    const token = req.session.token;
    let { q, type, page } = req.query;

    q = q ? q.trim() : '';
    type = type || 'name';
    page = parseInt(page, 10) || 1;

    let products = [];
    let pagination = {
      page,
      limit: 10,
      total: 0,
      totalPages: 0,
    };

    const shouldSearch = q.length > 0;

    if (shouldSearch) {

      // Build search payload
      let payload = {};
      if (type === 'brand') payload.brand = q;
      else if (type === 'category') payload.category = q;
      else payload.name = q; // default search by name

      const searchRes = await axios.post(
        `${API_URL}/search`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      products = searchRes.data.data.products || [];

      pagination = {
        page: 1,
        limit: products.length || 10,
        total: products.length || 0,
        totalPages: 1,
      };
    } else {

      // Normal product list with pagination
      const response = await axios.get(`${API_URL}/products`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page,
          limit: 10,
        },
      });

      products = response.data.data.products || [];
      pagination = response.data.data.pagination || pagination;
    }

    return res.render('products/index', {
      title: 'Products',
      products,
      q,
      type,
      pagination,
      flashMessage: req.flash('error')[0] || '',
    });
  } catch (error) {
    console.error(
      'Products fetch/search error:',
      error.response?.data || error.message
    );

    return res.render('products/index', {
      title: 'Products',
      products: [],
      q: '',
      type: 'name',
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
      flashMessage: req.flash('error')[0] || '',
    });
  }
});

// GET /products/create 
router.get('/products/create', requireLogin, async (req, res) => {
  try {
    const token = req.session.token;

    const [brandsRes, categoriesRes] = await Promise.all([
      axios.get(`${API_URL}/brands`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      axios.get(`${API_URL}/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    const brands = brandsRes.data.data.brands || [];
    const categories = categoriesRes.data.data.categories || [];

    res.render('products/create', {
      title: 'Add Product',
      brands,
      categories,
      token, // used for image upload
      flashMessage: req.flash('error')[0] || '',
    });
  } catch (error) {
    console.error(
      'Load create product form error:',
      error.response?.data || error.message
    );
    req.flash('error', 'Failed to load brands/categories');
    res.redirect('/products');
  }
});

// POST /products/create
router.post('/products/create', requireLogin, async (req, res) => {
  try {
    const token = req.session.token;

    await axios.post(
      `${API_URL}/products`,
      {
        name: req.body.name,
        description: req.body.description,
        unit_price: req.body.price,
        quantity: req.body.stock,
        img_url: req.body.image,
        brand_id: req.body.brandId,
        category_id: req.body.categoryId,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    return res.redirect('/products');
  } catch (error) {
    console.error(
      'Create product error:',
      error.response?.data || error.message
    );
    req.flash('error', 'Failed to create product');
    return res.redirect('/products/create');
  }
});

// GET /products/edit
router.get('/products/:id/edit', requireLogin, async (req, res) => {
  try {
    const token = req.session.token;
    const id = req.params.id;

    const [productRes, brandsRes, categoriesRes] = await Promise.all([
      axios.get(`${API_URL}/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      axios.get(`${API_URL}/brands`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      axios.get(`${API_URL}/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    const product = productRes.data.data.products;
    const brands = brandsRes.data.data.brands;
    const categories = categoriesRes.data.data.categories;

    res.render('products/edit', {
      title: 'Edit Product',
      product,
      brands,
      categories,
      token,
      flashMessage: req.flash('error')[0] || '',
    });
  } catch (error) {
    console.error(
      'Load edit page error:',
      error.response?.data || error.message
    );
    req.flash('error', 'Failed to load edit page');
    res.redirect('/products');
  }
});

// POST /products/edit
router.post('/products/:id/edit', requireLogin, async (req, res) => {
  try {
    const token = req.session.token;
    const id = req.params.id;

    await axios.put(
      `${API_URL}/products/${id}`,
      {
        name: req.body.name,
        description: req.body.description,
        unit_price: req.body.price,
        quantity: req.body.stock,
        img_url: req.body.image,
        brand_id: req.body.brandId,
        category_id: req.body.categoryId,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    res.redirect('/products');
  } catch (error) {
    console.error(
      'Edit product error:',
      error.response?.data || error.message
    );
    req.flash('error', 'Failed to update product');
    res.redirect(`/products/${req.params.id}/edit`);
  }
});

// GET /products/delete
router.get('/products/:id/delete', requireLogin, async (req, res) => {
  try {
    const token = req.session.token;
    const id = req.params.id;

    await axios.delete(`${API_URL}/products/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    res.redirect('/products');
  } catch (error) {
    console.error(
      'Delete product error:',
      error.response?.data || error.message
    );
    req.flash('error', 'Failed to delete product');
    res.redirect('/products');
  }
});

module.exports = router;
