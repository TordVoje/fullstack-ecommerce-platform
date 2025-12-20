const { QueryTypes } = require('sequelize');
const { sequelize, Product } = require('../models');

// Get all products with brand & category via RAW SQL
async function getAllProducts(isAdmin = false) {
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
        p.created_at AS createdAt,
        p.brand_id AS BrandId,
        p.category_id AS CategoryId,
        b.name AS brand,
        c.name AS category
      FROM products p
      JOIN brands b ON p.brand_id = b.id
      JOIN categories c ON p.category_id = c.id
      WHERE (:showDeleted = 1 OR p.is_deleted = 0)
      ORDER BY p.id ASC;
    `;

    const products = await sequelize.query(sql, {
        replacements: { showDeleted: isAdmin ? 1 : 0 },
        type: QueryTypes.SELECT,
    });

    return products;
}

// Get single product by id (also via RAW SQL)
async function getProductById(id, isAdmin = false) {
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
      p.created_at AS createdAt,
      p.brand_id AS BrandId,
      p.category_id AS CategoryId,
      b.name AS brand,
      c.name AS category
    FROM products p
    JOIN brands b ON p.brand_id = b.id
    JOIN categories c ON p.category_id = c.id
    WHERE p.id = :id
      AND (:showDeleted = 1 OR p.is_deleted = 0)
    LIMIT 1;
  `;



    const results = await sequelize.query(sql, {
        replacements: { id, showDeleted: isAdmin ? 1 : 0 },
        type: QueryTypes.SELECT,
    });

    return results[0] || null;
}

// Create product (Admin only – controller enforces this)
async function createProduct(data) {
    const product = await Product.create({
        name: data.name,
        description: data.description,
        unit_price: data.unit_price,
        date_added: data.date_added || new Date(),
        img_url: data.img_url,
        quantity: data.quantity,
        is_deleted: false,
        brand_id: data.brand_id,
        category_id: data.category_id,
    });

    return product;
}

// Update product
async function updateProduct(id, data) {
    const product = await Product.findByPk(id);
    if (!product) return null;

    await product.update({
        name: data.name ?? product.name,
        description: data.description ?? product.description,
        unit_price: data.unit_price ?? product.unit_price,
        img_url: data.img_url ?? product.img_url,
        quantity: data.quantity ?? product.quantity,
        brand_id: data.brand_id ?? product.brand_id,
        category_id: data.category_id ?? product.category_id,
    });

    return product;
}

// Soft delete product
async function softDeleteProduct(id) {
    const product = await Product.findByPk(id);
    if (!product) return null;

    await product.update({ is_deleted: true });
    return product;
}



module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    softDeleteProduct,
};
