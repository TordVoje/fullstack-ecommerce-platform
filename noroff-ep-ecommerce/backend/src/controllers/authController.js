const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Role, Membership } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h';

// Helper: generate JWT
function generateToken(user) {
    return jwt.sign(
        {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.Role ? user.Role.name : undefined,
            membership: user.Membership ? user.Membership.name : undefined,
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
}

// POST /auth/register
const register = async (req, res) => {
    try {
        const {
            firstname,
            lastname,
            username,
            email,
            password,
            address,
            phone,
        } = req.body;

        // Basic validation
        if (!firstname || !lastname || !username || !email || !password || !address || !phone) {
            return res
                .status(400)
                .json(errorResponse('All fields are required', 400));
        }

        // Email format check 
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res
                .status(400)
                .json(errorResponse('Invalid email format', 400));
        }

        // Check if username or email already exists
        const existingUser = await User.findOne({
            where: { username },
        });

        if (existingUser) {
            return res
                .status(400)
                .json(errorResponse('Username already exists', 400));
        }

        const existingEmail = await User.findOne({
            where: { email },
        });

        if (existingEmail) {
            return res
                .status(400)
                .json(errorResponse('Email already exists', 400));
        }

        // Default role: User 
        const userRole = await Role.findOne({ where: { name: 'User' } });
        if (!userRole) {
            return res
                .status(500)
                .json(errorResponse('User role not configured', 500));
        }

        // Default membership: Bronze
        const bronzeMembership = await Membership.findOne({ where: { name: 'Bronze' } });
        if (!bronzeMembership) {
            return res
                .status(500)
                .json(errorResponse('Bronze membership not configured', 500));
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            firstname,
            lastname,
            username,
            email,
            password_hash: passwordHash,
            address,
            phone,
            role_id: userRole.id,
            membership_id: bronzeMembership.id,
            total_items_purchased: 0,
        });

        // Reload with associations for token payload
        const userWithRelations = await User.findByPk(newUser.id, {
            include: [Role, Membership],
        });

        const token = generateToken(userWithRelations);

        return res.status(201).json(
            successResponse('You created an account.', {
                token,
                user: {
                    id: newUser.id,
                    firstname: newUser.firstname,
                    lastname: newUser.lastname,
                    username: newUser.username,
                    email: newUser.email,
                },
            }, 201)
        );
    } catch (error) {
        console.error('Register error:', error);
        return res
            .status(500)
            .json(errorResponse('Registration failed', 500, { error: error.message }));
    }
};

// POST /auth/login
const login = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if ((!username && !email) || !password) {
            return res
                .status(400)
                .json(errorResponse('Username or email and password are required', 400));
        }

        // Find by username or email
        const whereClause = username ? { username } : { email };
        const user = await User.findOne({
            where: whereClause,
            include: [Role, Membership],
        });

        if (!user) {
            return res
                .status(401)
                .json(errorResponse('Invalid credentials', 401));
        }

        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            return res
                .status(401)
                .json(errorResponse('Invalid credentials', 401));
        }

        const token = generateToken(user);

        return res.status(200).json(
            successResponse('Login successful.', {
                token,
                user: {
                    id: user.id,
                    firstname: user.firstname,
                    lastname: user.lastname,
                    username: user.username,
                    email: user.email,
                    role: user.Role.name,
                    membership: user.Membership.name,
                },
            })
        );
    } catch (error) {
        console.error('Login error:', error);
        return res
            .status(500)
            .json(errorResponse('Login failed', 500, { error: error.message }));
    }
};

module.exports = {
    register,
    login,
};
