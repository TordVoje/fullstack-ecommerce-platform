const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

async function searchProducts({ name, brandId, categoryId }) {
    let sql = `
    SELECT 
      p.id,
      p.name,
      p.description,
      p.unit_price,
      p.date_added,
      p.img_url,
      p.quantity,
      p.is_deleted,
      p.created_at AS createdAt,
      b.name AS brand,
      c.name AS category
    FROM products p
    JOIN brands b ON p.brand_id = b.id
    JOIN categories c ON p.category_id = c.id
    WHERE p.is_deleted = 0
  `;

    const replacements = {};

    // Name search (partial)
    if (name) {
        sql += ` AND p.name LIKE :name`;
        replacements.name = `%${name}%`;
    }

    if (brandId) {
        sql += ` AND p.brand_id = :brandId`;
        replacements.brandId = brandId;
    }

    if (categoryId) {
        sql += ` AND p.category_id = :categoryId`;
        replacements.categoryId = categoryId;
    }

    sql += ` ORDER BY p.id ASC`;

    const results = await sequelize.query(sql, {
        replacements,
        type: QueryTypes.SELECT,
    });

    return results;
}

module.exports = {
    searchProducts,
};
