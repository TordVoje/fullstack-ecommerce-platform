const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');
const { getDashboardStats } = require('../controllers/statsController');

const router = express.Router();

router.get('/', authenticate, requireAdmin, getDashboardStats);

module.exports = router;
