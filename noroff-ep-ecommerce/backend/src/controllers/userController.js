const { User, Role, Membership } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

const listUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'firstname', 'lastname', 'username', 'email', 'phone', 'address'],
            include: [
                { model: Role, attributes: ['id', 'name'] },
                { model: Membership, attributes: ['id', 'name'] },
            ],
            order: [['id', 'ASC']],
        });

        return res.status(200).json(
            successResponse('Users found', {
                users,
            })
        );
    } catch (error) {
        console.error('List users error:', error);
        return res.status(500).json(
            errorResponse('Failed to fetch users', 500, {
                error: error.message,
            })
        );
    }
};


const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { roleName } = req.body;

        if (!roleName || !['Admin', 'User'].includes(roleName)) {
            return res.status(400).json(errorResponse('roleName must be Admin or User', 400));
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json(errorResponse('User not found', 404));
        }

        const role = await Role.findOne({ where: { name: roleName } });
        if (!role) {
            return res.status(404).json(errorResponse('Role not found', 404));
        }

        await user.update({ role_id: role.id });

        // Return updated record (optional)
        const updated = await User.findByPk(id, {
            attributes: ['id', 'firstname', 'lastname', 'username', 'email', 'phone', 'address'],
            include: [
                { model: Role, attributes: ['id', 'name'] },
                { model: Membership, attributes: ['id', 'name'] },
            ],
        });

        return res.status(200).json(
            successResponse('User role updated', {
                user: updated,
            })
        );
    } catch (error) {
        console.error('Update user role error:', error);
        return res.status(500).json(
            errorResponse('Failed to update user role', 500, {
                error: error.message,
            })
        );
    }
};

module.exports = {
    listUsers,
    updateUserRole,
};
