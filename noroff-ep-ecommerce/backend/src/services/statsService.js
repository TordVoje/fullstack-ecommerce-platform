const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

async function getStatsData() {
    // TOTAL USERS
    const [{ totalUsers }] = await sequelize.query(
        `SELECT COUNT(*) AS totalUsers FROM users`,
        { type: QueryTypes.SELECT }
    );

    // TOTAL ADMINS
    const [{ totalAdmins }] = await sequelize.query(
        `SELECT COUNT(*) AS totalAdmins FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE r.name = 'Admin'`,
        { type: QueryTypes.SELECT }
    );

    // PRODUCTS
    const [{ totalProducts }] = await sequelize.query(
        `SELECT COUNT(*) AS totalProducts FROM products`,
        { type: QueryTypes.SELECT }
    );

    const [{ activeProducts }] = await sequelize.query(
        `SELECT COUNT(*) AS activeProducts
     FROM products
     WHERE is_deleted = 0`,
        { type: QueryTypes.SELECT }
    );

    const [{ lowStockProducts }] = await sequelize.query(
        `SELECT COUNT(*) AS lowStockProducts
     FROM products
     WHERE quantity < 5 AND is_deleted = 0`,
        { type: QueryTypes.SELECT }
    );

    // ORDERS
    const [{ totalOrders }] = await sequelize.query(
        `SELECT COUNT(*) AS totalOrders FROM orders`,
        { type: QueryTypes.SELECT }
    );

    // REVENUE
    const [{ revenue }] = await sequelize.query(
        `SELECT COALESCE(SUM(unit_price_snapshot * quantity), 0) AS revenue
     FROM order_items`,
        { type: QueryTypes.SELECT }
    );

    // RECENT ORDERS
    const recentOrders = await sequelize.query(
        `SELECT
        o.id,
        o.order_number,
        o.status,
        o.created_at,
        u.username,
        u.email,
        COALESCE(SUM(oi.quantity), 0) AS total_items,
        COALESCE(SUM(oi.unit_price_snapshot * oi.quantity), 0) AS subtotal
     FROM orders o
     JOIN users u ON u.id = o.user_id
     LEFT JOIN order_items oi ON oi.order_id = o.id
     GROUP BY o.id
     ORDER BY o.created_at DESC
     LIMIT 5`,
        { type: QueryTypes.SELECT }
    );

    return {
        totals: {
            users: Number(totalUsers),
            admins: Number(totalAdmins),
            products: Number(totalProducts),
            activeProducts: Number(activeProducts),
            lowStockProducts: Number(lowStockProducts),
            orders: Number(totalOrders),
            revenue: Number(revenue),
        },
        recentOrders,
    };
}

module.exports = {
    getStatsData,
};
