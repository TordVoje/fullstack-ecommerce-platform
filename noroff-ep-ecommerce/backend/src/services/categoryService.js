const { Category } = require('../models');

async function getAllCategories() {
    return Category.findAll({ order: [['id', 'ASC']] });
}

async function getCategoryById(id) {
    return Category.findByPk(id);
}

async function createCategory(name) {
    return Category.create({ name });
}

async function updateCategory(id, name) {
    const category = await Category.findByPk(id);
    if (!category) return null;

    await category.update({ name });
    return category;
}

async function deleteCategory(id) {
    const category = await Category.findByPk(id);
    if (!category) return null;

    await category.destroy();
    return category;
}

module.exports = {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};
