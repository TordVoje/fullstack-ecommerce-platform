const jwt = require('jsonwebtoken');
const { sequelize, Product } = require('../models');
const { QueryTypes } = require('sequelize');
const { successResponse, errorResponse } = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// Helper: get role from Authorization header
function getRoleFromAuthHeader(req) {
    try {
        const header = req.headers.authorization || '';
        if (!header.startsWith('Bearer ')) return null;

        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        return decoded.role || null;
    } catch {
        return null;
    }
}


const listProducts = async (req, res) => {
    try {
        // Pagination params
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const offset = (page - 1) * limit;

        const role = getRoleFromAuthHeader(req);
        const isAdmin = role === 'Admin';

        // Admin sees all, others only is_deleted = 0
        const whereClause = isAdmin ? '' : 'WHERE p.is_deleted = 0';

        const productsSql = `
      SELECT
        p.id,
        p.name,
        p.description,
        p.unit_price,
        p.date_added,
        p.img_url,
        p.quantity,
        p.is_deleted,
        p.created_at,
        p.updated_at,
        p.brand_id,
        p.category_id,
        b.name AS brand,
        c.name AS category
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      JOIN categories c ON p.category_id = c.id
      ${whereClause}
      ORDER BY p.id ASC
      LIMIT :limit OFFSET :offset
    `;

        const countSql = `
      SELECT COUNT(*) AS total
      FROM products p
      ${whereClause}
    `;

        const products = await sequelize.query(productsSql, {
            replacements: { limit, offset },
            type: QueryTypes.SELECT,
        });

        const [countRow] = await sequelize.query(countSql, {
            type: QueryTypes.SELECT,
        });

        const total = countRow ? countRow.total : 0;
        const totalPages = total > 0 ? Math.ceil(total / limit) : 0;

        if (!products || products.length === 0) {
            return res.status(404).json(
                errorResponse('No products found', 404, {
                    products: [],
                    pagination: { page, limit, total: 0, totalPages: 0 },
                })
            );
        }

        return res.status(200).json(
            successResponse('Products found', {
                products,
                pagination: { page, limit, total, totalPages },
            })
        );
    } catch (error) {
        console.error('List products error:', error);
        return res.status(500).json(
            errorResponse('Failed to fetch products', 500, {
                error: error.message,
            })
        );
    }
};


const getSingleProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const role = getRoleFromAuthHeader(req);
        const isAdmin = role === 'Admin';

        const whereExtra = isAdmin ? '' : 'AND p.is_deleted = 0';

        const sql = `
      SELECT
        p.id,
        p.name,
        p.description,
        p.unit_price,
        p.date_added,
        p.img_url,
        p.quantity,
        p.is_deleted,
        p.created_at,
        p.updated_at,
        p.brand_id,
        p.category_id,
        b.name AS brand,
        c.name AS category
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      JOIN categories c ON p.category_id = c.id
      WHERE p.id = :id
      ${whereExtra}
      LIMIT 1
    `;

        const [product] = await sequelize.query(sql, {
            replacements: { id },
            type: QueryTypes.SELECT,
        });

        if (!product) {
            return res
                .status(404)
                .json(errorResponse('Product not found', 404));
        }

        return res
            .status(200)
            .json(successResponse('Product found', { products: product }));
    } catch (error) {
        console.error('Get product error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to fetch product', 500, { error: error.message }));
    }
};


const createProductHandler = async (req, res) => {
    try {
        const {
            name,
            description,
            unit_price,
            quantity,
            img_url,
            brand_id,
            category_id,
        } = req.body;

        if (!name || !unit_price || !brand_id || !category_id) {
            return res
                .status(400)
                .json(
                    errorResponse(
                        'name, unit_price, brand_id and category_id are required',
                        400
                    )
                );
        }

        const product = await Product.create({
            name,
            description: description || '',
            unit_price,
            quantity: quantity ?? 0,
            img_url: img_url || '',
            brand_id,
            category_id,
            date_added: new Date(),
        });

        return res
            .status(201)
            .json(successResponse('Product created', { product }));
    } catch (error) {
        console.error('Create product error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to create product', 500, { error: error.message }));
    }
};

const updateProductHandler = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            description,
            unit_price,
            quantity,
            img_url,
            brand_id,
            category_id,
        } = req.body;

        const product = await Product.findByPk(id);
        if (!product) {
            return res
                .status(404)
                .json(errorResponse('Product not found', 404));
        }

        await product.update({
            name: name ?? product.name,
            description: description ?? product.description,
            unit_price: unit_price ?? product.unit_price,
            quantity: quantity ?? product.quantity,
            img_url: img_url ?? product.img_url,
            brand_id: brand_id ?? product.brand_id,
            category_id: category_id ?? product.category_id,
        });

        return res
            .status(200)
            .json(successResponse('Product updated', { product }));
    } catch (error) {
        console.error('Update product error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to update product', 500, { error: error.message }));
    }
};


const deleteProductHandler = async (req, res) => {
    try {
        const { id } = req.params;

        const product = await Product.findByPk(id);
        if (!product) {
            return res
                .status(404)
                .json(errorResponse('Product not found', 404));
        }

        await product.update({ is_deleted: 1 });

        return res
            .status(200)
            .json(successResponse('Product deleted (soft)', { product }));
    } catch (error) {
        console.error('Delete product error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to delete product', 500, { error: error.message }));
    }
};


const uploadImageHandler = async (req, res) => {
    try {
        if (!req.file) {
            return res
                .status(400)
                .json(errorResponse('No image file uploaded', 400));
        }

        const fileUrl = `/uploads/${req.file.filename}`;

        return res
            .status(201)
            .json(
                successResponse('Image uploaded', {
                    url: fileUrl,
                })
            );
    } catch (error) {
        console.error('Upload image error:', error);
        return res
            .status(500)
            .json(
                errorResponse('Failed to upload image', 500, {
                    error: error.message,
                })
            );
    }
};

module.exports = {
    listProducts,
    getSingleProduct,
    createProductHandler,
    updateProductHandler,
    deleteProductHandler,
    uploadImageHandler,
};
