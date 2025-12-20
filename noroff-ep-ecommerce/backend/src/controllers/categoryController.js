const {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
} = require('../services/categoryService');
const { successResponse, errorResponse } = require('../utils/response');

// GET /categories
const listCategories = async (req, res) => {
    try {
        const categories = await getAllCategories();

        if (!categories || categories.length === 0) {
            return res
                .status(404)
                .json(errorResponse('No categories found', 404, { categories: [] }));
        }

        return res
            .status(200)
            .json(successResponse('Categories found', { categories }));
    } catch (error) {
        console.error('List categories error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to fetch categories', 500, { error: error.message }));
    }
};

// GET /categories
const getSingleCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await getCategoryById(id);

        if (!category) {
            return res
                .status(404)
                .json(errorResponse('Category not found', 404));
        }

        return res
            .status(200)
            .json(successResponse('Category found', { category }));
    } catch (error) {
        console.error('Get category error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to fetch category', 500, { error: error.message }));
    }
};

// POST /categories  (Admin)
const createCategoryHandler = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res
                .status(400)
                .json(errorResponse('Category name is required', 400));
        }

        const category = await createCategory(name);

        return res
            .status(201)
            .json(successResponse('Category created', { category }, 201));
    } catch (error) {
        console.error('Create category error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to create category', 500, { error: error.message }));
    }
};

// PUT /categories  (Admin)
const updateCategoryHandler = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name) {
            return res
                .status(400)
                .json(errorResponse('Category name is required', 400));
        }

        const category = await updateCategory(id, name);
        if (!category) {
            return res
                .status(404)
                .json(errorResponse('Category not found', 404));
        }

        return res
            .status(200)
            .json(successResponse('Category updated', { category }));
    } catch (error) {
        console.error('Update category error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to update category', 500, { error: error.message }));
    }
};

// DELETE /categories (Admin)
const deleteCategoryHandler = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await deleteCategory(id);
        if (!category) {
            return res
                .status(404)
                .json(errorResponse('Category not found', 404));
        }

        return res
            .status(200)
            .json(successResponse('Category deleted', { category }));
    } catch (error) {
        console.error('Delete category error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to delete category', 500, { error: error.message }));
    }
};

module.exports = {
    listCategories,
    getSingleCategory,
    createCategoryHandler,
    updateCategoryHandler,
    deleteCategoryHandler,
};
