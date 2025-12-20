const { Membership } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

// GET /memberships (Admin)
const listMemberships = async (req, res) => {
    try {
        const memberships = await Membership.findAll({
            order: [['min_items', 'ASC']],
        });

        if (!memberships || memberships.length === 0) {
            return res
                .status(404)
                .json(errorResponse('No memberships found', 404, { memberships: [] }));
        }

        return res.status(200).json(
            successResponse('Memberships found', {
                memberships,
            })
        );
    } catch (error) {
        console.error('List memberships error:', error);
        return res.status(500).json(
            errorResponse('Failed to fetch memberships', 500, {
                error: error.message,
            })
        );
    }
};

// GET /memberships (Admin)
const getMembershipById = async (req, res) => {
    try {
        const { id } = req.params;

        const membership = await Membership.findByPk(id);
        if (!membership) {
            return res.status(404).json(errorResponse('Membership not found', 404));
        }

        return res
            .status(200)
            .json(successResponse('Membership found', { membership }));
    } catch (error) {
        console.error('Get membership error:', error);
        return res.status(500).json(
            errorResponse('Failed to fetch membership', 500, {
                error: error.message,
            })
        );
    }
};

// PUT /memberships (Admin)
const updateMembership = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, min_items, max_items, discount_percent } = req.body;

        const membership = await Membership.findByPk(id);
        if (!membership) {
            return res.status(404).json(errorResponse('Membership not found', 404));
        }

        // Basic validation
        const min = min_items !== undefined ? Number(min_items) : membership.min_items;
        const max =
            max_items === '' || max_items === null || max_items === undefined
                ? null
                : Number(max_items);
        const disc =
            discount_percent !== undefined
                ? Number(discount_percent)
                : Number(membership.discount_percent);

        if (Number.isNaN(min) || min < 0) {
            return res.status(400).json(errorResponse('min_items must be a number >= 0', 400));
        }
        if (max !== null && (Number.isNaN(max) || max < min)) {
            return res.status(400).json(errorResponse('max_items must be null or a number >= min_items', 400));
        }
        if (Number.isNaN(disc) || disc < 0 || disc > 100) {
            return res.status(400).json(errorResponse('discount_percent must be between 0 and 100', 400));
        }

        await membership.update({
            name: name ?? membership.name,
            min_items: min,
            max_items: max,
            discount_percent: disc,
        });

        return res
            .status(200)
            .json(successResponse('Membership updated', { membership }));
    } catch (error) {
        console.error('Update membership error:', error);
        return res.status(500).json(
            errorResponse('Failed to update membership', 500, {
                error: error.message,
            })
        );
    }
};

module.exports = {
    listMemberships,
    getMembershipById,
    updateMembership,
};
