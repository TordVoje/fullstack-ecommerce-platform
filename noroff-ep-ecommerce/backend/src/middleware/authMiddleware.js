const jwt = require('jsonwebtoken');
const { User, Role, Membership } = require('../models');
const { errorResponse } = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// Verify JWT & attach user to request
const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || '';

        if (!authHeader.startsWith('Bearer ')) {
            return res
                .status(401)
                .json(errorResponse('No token provided', 401));
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, JWT_SECRET);

        const user = await User.findByPk(decoded.id, {
            include: [Role, Membership],
        });

        if (!user) {
            return res
                .status(401)
                .json(errorResponse('User not found', 401));
        }

        req.user = {
            id: user.id,
            username: user.username,
            role: user.Role.name,
            membership: user.Membership.name,
        };

        next();
    } catch (error) {
        console.error('Auth error:', error);
        return res
            .status(401)
            .json(errorResponse('Invalid or expired token', 401));
    }
};

// Only allow Admin role
const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'Admin') {
        return res
            .status(403)
            .json(errorResponse('Admin access required', 403));
    }
    next();
};

module.exports = {
    authenticate,
    requireAdmin,
};
