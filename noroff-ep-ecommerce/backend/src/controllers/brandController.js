const {
    getAllBrands,
    getBrandById,
    createBrand,
    updateBrand,
    deleteBrand,
} = require('../services/brandService');
const { successResponse, errorResponse } = require('../utils/response');

// GET /brands
const listBrands = async (req, res) => {
    try {
        const brands = await getAllBrands();

        if (!brands || brands.length === 0) {
            return res
                .status(404)
                .json(errorResponse('No brands found', 404, { brands: [] }));
        }

        return res
            .status(200)
            .json(successResponse('Brands found', { brands }));
    } catch (error) {
        console.error('List brands error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to fetch brands', 500, { error: error.message }));
    }
};

// GET /brands
const getSingleBrand = async (req, res) => {
    try {
        const { id } = req.params;
        const brand = await getBrandById(id);

        if (!brand) {
            return res
                .status(404)
                .json(errorResponse('Brand not found', 404));
        }

        return res
            .status(200)
            .json(successResponse('Brand found', { brand }));
    } catch (error) {
        console.error('Get brand error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to fetch brand', 500, { error: error.message }));
    }
};

// POST /brands (Admin)
const createBrandHandler = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            return res
                .status(400)
                .json(errorResponse('Brand name is required', 400));
        }

        const brand = await createBrand(name);

        return res
            .status(201)
            .json(successResponse('Brand created', { brand }, 201));
    } catch (error) {
        console.error('Create brand error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to create brand', 500, { error: error.message }));
    }
};

// PUT /brands (Admin)
const updateBrandHandler = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name) {
            return res
                .status(400)
                .json(errorResponse('Brand name is required', 400));
        }

        const brand = await updateBrand(id, name);
        if (!brand) {
            return res
                .status(404)
                .json(errorResponse('Brand not found', 404));
        }

        return res
            .status(200)
            .json(successResponse('Brand updated', { brand }));
    } catch (error) {
        console.error('Update brand error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to update brand', 500, { error: error.message }));
    }
};

// DELETE /brands (Admin)
const deleteBrandHandler = async (req, res) => {
    try {
        const { id } = req.params;

        const brand = await deleteBrand(id);
        if (!brand) {
            return res
                .status(404)
                .json(errorResponse('Brand not found', 404));
        }

        return res
            .status(200)
            .json(successResponse('Brand deleted', { brand }));
    } catch (error) {
        console.error('Delete brand error:', error);
        return res
            .status(500)
            .json(errorResponse('Failed to delete brand', 500, { error: error.message }));
    }
};

module.exports = {
    listBrands,
    getSingleBrand,
    createBrandHandler,
    updateBrandHandler,
    deleteBrandHandler,
};
