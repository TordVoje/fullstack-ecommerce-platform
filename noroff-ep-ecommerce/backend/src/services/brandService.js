const { Brand } = require('../models');

async function getAllBrands() {
    return Brand.findAll({ order: [['id', 'ASC']] });
}

async function getBrandById(id) {
    return Brand.findByPk(id);
}

async function createBrand(name) {
    return Brand.create({ name });
}

async function updateBrand(id, name) {
    const brand = await Brand.findByPk(id);
    if (!brand) return null;

    await brand.update({ name });
    return brand;
}

async function deleteBrand(id) {
    const brand = await Brand.findByPk(id);
    if (!brand) return null;

    await brand.destroy();
    return brand;
}

module.exports = {
    getAllBrands,
    getBrandById,
    createBrand,
    updateBrand,
    deleteBrand,
};
