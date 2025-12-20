const { User, Role, Membership } = require('../models');

async function getAllUsers() {
    return User.findAll({
        attributes: ['id', 'username', 'email'],
        include: [
            {
                model: Role,
                attributes: ['name'],
            },
            {
                model: Membership,
                attributes: ['id', 'name'], 
            },
        ],
        order: [['id', 'ASC']],
    });
}

module.exports = {
    getAllUsers,
};
