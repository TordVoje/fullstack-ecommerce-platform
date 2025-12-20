const {
    Cart,
    CartItem,
    Product,
    Order,
    OrderItem,
    User,
    Membership,
} = require('../models');

// Find or create ACTIVE cart for user
async function getOrCreateActiveCart(userId) {
    let cart = await Cart.findOne({
        where: { user_id: userId, status: 'ACTIVE' },
    });

    if (!cart) {
        cart = await Cart.create({
            user_id: userId,
            status: 'ACTIVE',
        });
    }

    return cart;
}

// Add 1 unit of a product to cart
async function addToCart(userId, productId) {
    const product = await Product.findByPk(productId);

    if (!product) {
        throw new Error('Product does not exist');
    }

    if (product.quantity <= 0) {
        throw new Error('Product is out of stock');
    }

    const cart = await getOrCreateActiveCart(userId);

    let cartItem = await CartItem.findOne({
        where: {
            cart_id: cart.id,
            product_id: productId,
        },
    });

    if (cartItem) {
        // Check stock before increasing
        if (product.quantity < cartItem.quantity + 1) {
            throw new Error('Not enough stock for this product');
        }

        cartItem.quantity += 1;
        await cartItem.save();
    } else {
        // First time this product is added to this cart
        cartItem = await CartItem.create({
            cart_id: cart.id,
            product_id: productId,
            quantity: 1,
        });
    }

    return { cart, cartItem };
}

// Get active cart with items and product info
async function getActiveCart(userId) {
    const cart = await Cart.findOne({
        where: { user_id: userId, status: 'ACTIVE' },
        include: [
            {
                model: CartItem,
                include: [Product],
            },
        ],
    });

    return cart;
}

// Helper: generate 8-char order number
function generateOrderNumber() {
    const chars =
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let out = '';
    for (let i = 0; i < 8; i++) {
        out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
}

// Helper: determine membership based on total_items_purchased
async function getMembershipForTotalItems(totalItems) {
    const memberships = await Membership.findAll();

    let chosen = null;

    for (const m of memberships) {
        const min = m.min_items;
        const max = m.max_items; // can be null

        if (totalItems >= min && (max === null || totalItems < max)) {
            chosen = m;
        }
    }

    if (!chosen && memberships.length > 0) {
        chosen = memberships[0];
    }

    return chosen;
}

// Checkout cart -> create order, order items, deduct stock, update membership
async function checkoutCart(userId) {
    const cart = await Cart.findOne({
        where: { user_id: userId, status: 'ACTIVE' },
        include: [
            {
                model: CartItem,
                include: [Product],
            },
        ],
    });

    if (!cart) {
        throw new Error('No active cart found');
    }

    if (!cart.CartItems || cart.CartItems.length === 0) {
        throw new Error('Cart is empty');
    }

    let totalQuantity = 0;
    let subtotal = 0;

    for (const item of cart.CartItems) {
        const product = item.Product;
        if (!product) {
            throw new Error('Product not found for a cart item');
        }

        if (product.quantity < item.quantity) {
            throw new Error(
                `Not enough stock for product ${product.name}. In stock: ${product.quantity}, in cart: ${item.quantity}`
            );
        }

        totalQuantity += item.quantity;
        subtotal += item.quantity * parseFloat(product.unit_price);
    }

    const user = await User.findByPk(userId);
    if (!user) {
        throw new Error('User not found');
    }

    const currentTotalItems = user.total_items_purchased || 0;
    const totalAfterThisOrder = currentTotalItems + totalQuantity;

    const currentMembership = await getMembershipForTotalItems(currentTotalItems);
    const discountPercent = currentMembership
        ? parseFloat(currentMembership.discount_percent)
        : 0;

    const discountAmount = (subtotal * discountPercent) / 100;
    const totalWithDiscount = subtotal - discountAmount;

    const order = await Order.create({
        user_id: userId,
        order_number: generateOrderNumber(),
        status: 'In Progress',
        membership_name_snapshot: currentMembership ? currentMembership.name : 'None',
        membership_discount_snapshot: discountPercent,
        total_amount: totalWithDiscount,
    });

    for (const item of cart.CartItems) {
        const product = item.Product;

        await OrderItem.create({
            order_id: order.id,
            product_id: product.id,
            product_name_snapshot: product.name,
            unit_price_snapshot: product.unit_price,
            quantity: item.quantity,
        });

        product.quantity = product.quantity - item.quantity;
        await product.save();
    }

    cart.status = 'CHECKED_OUT';
    await cart.save();

    user.total_items_purchased = totalAfterThisOrder;
    const newMembership = await getMembershipForTotalItems(totalAfterThisOrder);
    if (newMembership) {
        user.membership_id = newMembership.id;
    }
    await user.save();

    return {
        order,
        totalQuantity,
        subtotal,
        discountPercent,
        totalWithDiscount,
    };
}

module.exports = {
    getOrCreateActiveCart,
    addToCart,
    getActiveCart,
    checkoutCart,
};
