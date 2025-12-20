const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

//ROLES
const Role = sequelize.define(
    'Role',
    {
        name: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
    },
    {
        tableName: 'roles',
    }
);

//MEMBERSHIPS
const Membership = sequelize.define(
    'Membership',
    {
        name: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
        },
        min_items: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        max_items: {
            type: DataTypes.INTEGER,
            allowNull: true, // null = no upper bound (e.g. Gold)
        },
        discount_percent: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0.0,
        },
    },
    {
        tableName: 'memberships',
    }
);

//USERS
const User = sequelize.define(
    'User',
    {
        firstname: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        lastname: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        username: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },
        email: {
            type: DataTypes.STRING(150),
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },
        password_hash: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        address: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        phone: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        total_items_purchased: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
    },
    {
        tableName: 'users',
    }
);

//BRANDS 
const Brand = sequelize.define(
    'Brand',
    {
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },
    },
    {
        tableName: 'brands',
    }
);

//CATEGORIES
const Category = sequelize.define(
    'Category',
    {
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },
    },
    {
        tableName: 'categories',
    }
);

//PRODUCTS
const Product = sequelize.define(
    'Product',
    {
        name: {
            type: DataTypes.STRING(150),
            allowNull: false,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        unit_price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        date_added: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        img_url: {
            type: DataTypes.STRING(500),
            allowNull: true,
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        is_deleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    },
    {
        tableName: 'products',
    }
);

//CARTS
const Cart = sequelize.define(
    'Cart',
    {
        status: {
            type: DataTypes.STRING(50),
            allowNull: false,
            defaultValue: 'ACTIVE', // ACTIVE | CHECKED_OUT
        },
    },
    {
        tableName: 'carts',
    }
);

//CART ITEMS
const CartItem = sequelize.define(
    'CartItem',
    {
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
        },
    },
    {
        tableName: 'cart_items',
    }
);

//ORDERS
const Order = sequelize.define(
    'Order',
    {
        order_number: {
            type: DataTypes.STRING(20),
            allowNull: false,
            unique: true, // 8-char-ish identifier
        },
        status: {
            type: DataTypes.STRING(50),
            allowNull: false,
            defaultValue: 'In Progress', // In Progress | Ordered | Completed
        },
        membership_name_snapshot: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        membership_discount_snapshot: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0.0,
        },
        total_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.0,
        },
    },
    {
        tableName: 'orders',
    }
);

//ORDER ITEMS
const OrderItem = sequelize.define(
    'OrderItem',
    {
        product_name_snapshot: {
            type: DataTypes.STRING(150),
            allowNull: false,
        },
        unit_price_snapshot: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
        },
    },
    {
        tableName: 'order_items',
    }
);

//ASSOCIATIONS

// Role 1 - M Users
Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

//Membership 1 - M Users
Membership.hasMany(User, { foreignKey: 'membership_id' });
User.belongsTo(Membership, { foreignKey: 'membership_id' });

// Brand 1 - M Products
Brand.hasMany(Product, { foreignKey: 'brand_id' });
Product.belongsTo(Brand, { foreignKey: 'brand_id' });

// Category 1 - M Products
Category.hasMany(Product, { foreignKey: 'category_id' });
Product.belongsTo(Category, { foreignKey: 'category_id' });

// User 1 - M Carts
User.hasMany(Cart, { foreignKey: 'user_id' });
Cart.belongsTo(User, { foreignKey: 'user_id' });

// Cart 1 - M CartItems
Cart.hasMany(CartItem, { foreignKey: 'cart_id' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id' });

// Product 1 - M CartItems
Product.hasMany(CartItem, { foreignKey: 'product_id' });
CartItem.belongsTo(Product, { foreignKey: 'product_id' });

// User 1 - M Orders
User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

// Order 1 - M OrderItems
Order.hasMany(OrderItem, { foreignKey: 'order_id' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });

// Product 1 - M OrderItems
Product.hasMany(OrderItem, { foreignKey: 'product_id' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id' });

//EXPORT EVERYTHING
module.exports = {
    sequelize,
    Role,
    Membership,
    User,
    Brand,
    Category,
    Product,
    Cart,
    CartItem,
    Order,
    OrderItem,
};
