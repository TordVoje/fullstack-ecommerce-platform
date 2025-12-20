const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

/**
 * Get all orders for a specific user (summary list)
 */
async function getUserOrders(userId) {
  const sql = `
    SELECT
      o.id,
      o.order_number,
      o.status,
      o.created_at,
      COALESCE(SUM(oi.quantity), 0) AS total_items,
      COALESCE(SUM(oi.unit_price_snapshot * oi.quantity), 0) AS subtotal
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = :userId
    GROUP BY o.id
    ORDER BY o.id DESC
  `;

  return sequelize.query(sql, {
    replacements: { userId },
    type: QueryTypes.SELECT,
  });
}

/**
 * Get single order
 * - User: only own order
 * - Admin: any order
 */
async function getOrderByIdForUser(orderId, userId, isAdmin = false) {
  const whereClause = isAdmin
    ? 'o.id = :orderId'
    : 'o.id = :orderId AND o.user_id = :userId';

  const orderSql = `
    SELECT
      o.id,
      o.order_number,
      o.status,
      o.created_at,
      u.username,
      u.email
    FROM orders o
    JOIN users u ON u.id = o.user_id
    WHERE ${whereClause}
    LIMIT 1
  `;

  const [order] = await sequelize.query(orderSql, {
    replacements: { orderId, userId },
    type: QueryTypes.SELECT,
  });

  if (!order) return null;

  const itemsSql = `
    SELECT
      oi.product_id,
      oi.product_name_snapshot AS product_name,
      oi.unit_price_snapshot AS unit_price,
      oi.quantity,
      (oi.unit_price_snapshot * oi.quantity) AS line_total
    FROM order_items oi
    WHERE oi.order_id = :orderId
  `;

  const items = await sequelize.query(itemsSql, {
    replacements: { orderId },
    type: QueryTypes.SELECT,
  });

  order.items = items;

  // Optional: attach totals for convenience
  order.total_items = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
  order.subtotal = items.reduce((sum, i) => sum + Number(i.line_total || 0), 0);

  return order;
}

/**
 * Admin: get ALL orders (summary list)
 */
async function getAllOrdersAdmin() {
  const sql = `
    SELECT
      o.id,
      o.order_number,
      o.status,
      o.created_at,
      u.id AS user_id,
      u.username,
      u.email,
      COALESCE(SUM(oi.quantity), 0) AS total_items,
      COALESCE(SUM(oi.unit_price_snapshot * oi.quantity), 0) AS subtotal
    FROM orders o
    JOIN users u ON u.id = o.user_id
    LEFT JOIN order_items oi ON oi.order_id = o.id
    GROUP BY o.id
    ORDER BY o.id DESC
  `;

  return sequelize.query(sql, { type: QueryTypes.SELECT });
}

/**
 * Admin: update order status
 */
async function updateOrderStatus(orderId, status) {
  const allowedStatuses = ['In Progress', 'Ordered', 'Completed'];
  if (!allowedStatuses.includes(status)) return null;

  await sequelize.query(
    `
    UPDATE orders
    SET status = :status, updated_at = NOW()
    WHERE id = :orderId
    `,
    {
      replacements: { orderId, status },
      type: QueryTypes.UPDATE,
    }
  );

  const [order] = await sequelize.query(
    `SELECT * FROM orders WHERE id = :orderId LIMIT 1`,
    { replacements: { orderId }, type: QueryTypes.SELECT }
  );

  return order || null;
}

module.exports = {
  getUserOrders,
  getOrderByIdForUser,
  getAllOrdersAdmin,
  updateOrderStatus,
};
