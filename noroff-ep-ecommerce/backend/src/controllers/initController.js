const axios = require('axios');
const bcrypt = require('bcrypt');
const {
    Role,
    Membership,
    User,
    Brand,
    Category,
    Product,
} = require('../models');

const INIT_SOURCE_URL = 'http://backend.restapi.co.za/items/products';

const initDatabase = async (req, res) => {
    try {
        // Check if products already exist
        const productCount = await Product.count();
        if (productCount > 0) {
            return res.status(400).json({
                status: 'error',
                statuscode: 400,
                data: {
                    result: 'Database already initialized',
                },
            });
        }

        // 1) Roles (id 1 = Admin, id 2 = User)
        await Role.bulkCreate([
            { id: 1, name: 'Admin' },
            { id: 2, name: 'User' },
        ]);

        // 2) Memberships
        await Membership.bulkCreate([
            { name: 'Bronze', min_items: 0, max_items: 15, discount_percent: 0 },
            { name: 'Silver', min_items: 15, max_items: 30, discount_percent: 15 },
            { name: 'Gold', min_items: 30, max_items: null, discount_percent: 30 },
        ]);

        const bronzeMembership = await Membership.findOne({ where: { name: 'Bronze' } });

        // 3) Admin user
        const passwordHash = await bcrypt.hash('P@ssword2023', 10);

        await User.create({
            firstname: 'Admin',
            lastname: 'Support',
            username: 'Admin',
            email: 'admin@noroff.no',
            password_hash: passwordHash,
            address: 'Online',
            phone: '911',
            role_id: 1,
            membership_id: bronzeMembership.id,
            total_items_purchased: 0,
        });

        // 4) Fetch initial data from Noroff API
        const response = await axios.get(INIT_SOURCE_URL);
        const apiData = response.data;
        const products = apiData.data || apiData;
        const brandMap = new Map();
        const categoryMap = new Map();

        for (const item of products) {
            const name = item.name || item.title;
            const description = item.description || '';
            const unitPrice = item.unitprice ?? item.price ?? 0;
            const quantity = item.quantity ?? 0;
            const imgUrl = item.imgurl || item.image || null;
            const brandName = item.brand || item.brand_name || 'Unknown';
            const categoryName = item.category || item.category_name || 'General';

            // Create or reuse Brand
            let brand = brandMap.get(brandName);
            if (!brand) {
                brand = await Brand.create({ name: brandName });
                brandMap.set(brandName, brand);
            }

            // Create or reuse Category
            let category = categoryMap.get(categoryName);
            if (!category) {
                category = await Category.create({ name: categoryName });
                categoryMap.set(categoryName, category);
            }

            // Create Product
            await Product.create({
                name,
                description,
                unit_price: unitPrice,
                date_added: new Date(),
                img_url: imgUrl,
                quantity,
                is_deleted: false,
                brand_id: brand.id,
                category_id: category.id,
            });
        }

        return res.status(200).json({
            status: 'success',
            statuscode: 200,
            data: {
                result: 'Database initialized successfully',
            },
        });
    } catch (error) {
        console.error('Init error:', error);
        return res.status(500).json({
            status: 'error',
            statuscode: 500,
            data: {
                result: 'Initialization failed',
                error: error.message,
            },
        });
    }
};

module.exports = {
    initDatabase,
};
