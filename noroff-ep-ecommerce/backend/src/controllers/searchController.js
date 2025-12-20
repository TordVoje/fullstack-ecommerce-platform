const { sequelize } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

const searchProducts = async (req, res) => {
    try {
        const { name, brand, category } = req.body;

        if (!name && !brand && !category) {
            return res
                .status(400)
                .json(errorResponse('Search term is required', 400));
        }

        let whereClause = '';
        const replacements = {};

        if (name) {
            whereClause = `WHERE p.name LIKE :name`;
            replacements.name = `%${name}%`;
        } else if (brand) {
            whereClause = `WHERE b.name LIKE :brand`;
            replacements.brand = `%${brand}%`;
        } else if (category) {
            whereClause = `WHERE c.name LIKE :category`;
            replacements.category = `%${category}%`;
        }

        const [rows] = await sequelize.query(
            `
      SELECT 
        p.id,
        p.name,
        p.description,
        p.unit_price,
        p.quantity,
        p.date_added,
        p.img_url,
        p.is_deleted,
        b.name AS brand,
        c.name AS category
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      JOIN categories c ON p.category_id = c.id
      ${whereClause}
      `,
            { replacements }
        );

        if (!rows || rows.length === 0) {
            return res
                .status(404)
                .json(errorResponse('No products found', 404, { products: [] }));
        }

        return res
            .status(200)
            .json(
                successResponse('Products found', {
                    products: rows,
                    count: rows.length,
                })
            );
    } catch (error) {
        console.error('Search error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to search products', 500, { error: error.message }));
    }
};

module.exports = { searchProducts };
