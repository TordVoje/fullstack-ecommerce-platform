const express = require('express');
const { initDatabase } = require('../controllers/initController');

const router = express.Router();

// POST /init
router.post('/init', initDatabase);

module.exports = router;
