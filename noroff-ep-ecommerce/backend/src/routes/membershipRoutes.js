const express = require('express');
const {
    listMemberships,
    getMembershipById,
    updateMembership,
} = require('../controllers/membershipController');

const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Admin only
router.get('/', authenticate, requireAdmin, listMemberships);
router.get('/:id', authenticate, requireAdmin, getMembershipById);
router.put('/:id', authenticate, requireAdmin, updateMembership);

module.exports = router
