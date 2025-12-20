const { Membership, User } = require('../models');

// Get all membership definitions (admin only)
async function getAllMemberships() {
    return Membership.findAll({
        order: [['min_items', 'ASC']], // use correct column
    });
}

// Update membership definition (admin only)
async function updateMembership(id, updates) {
    const membership = await Membership.findByPk(id);
    if (!membership) return null;

    await membership.update(updates);
    return membership;
}

// Determine membership by total items purchased
async function determineMembership(totalItems) {
    const memberships = await Membership.findAll();

    let chosen = null;

    for (const m of memberships) {
        const min = m.min_items;
        const max = m.max_items; // can be null

        if (totalItems >= min && (max === null || totalItems < max)) {
            chosen = m;
        }
    }

    // Fallback: lowest tier if nothing matched
    if (!chosen && memberships.length > 0) {
        chosen = memberships[0];
    }

    return chosen;
}

// Update a user's membership based on new total items purchased
async function updateUserMembership(userId, newTotalItems) {
    const level = await determineMembership(newTotalItems);
    if (!level) return null;

    await User.update(
        { membership_id: level.id },
        { where: { id: userId } }
    );

    return level;
}

module.exports = {
    getAllMemberships,
    updateMembership,
    determineMembership,
    updateUserMembership,
};
