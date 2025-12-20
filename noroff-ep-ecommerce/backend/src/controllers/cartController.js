const {
    addToCart,
    getActiveCart,
    checkoutCart,
} = require('../services/cartService');
const { successResponse, errorResponse } = require('../utils/response');

// POST /cart/add
const addToCartHandler = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId } = req.body;

        if (!productId) {
            return res
                .status(400)
                .json(errorResponse('productId is required', 400));
        }

        const { cart, cartItem } = await addToCart(userId, productId);

        return res
            .status(200)
            .json(
                successResponse('Item added to cart', {
                    cartId: cart.id,
                    cartItem,
                })
            );
    } catch (error) {
        console.error('Add to cart error:', error);
        return res.status(400).json(errorResponse(error.message, 400));
    }
};

// GET /cart
const getCartHandler = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await getActiveCart(userId);

        if (!cart) {
            return res
                .status(404)
                .json(errorResponse('No active cart found', 404, { cart: null }));
        }

        return res
            .status(200)
            .json(successResponse('Cart found', { cart }));
    } catch (error) {
        console.error('Get cart error:', error);
        return res
            .status(500)
            .json(
                errorResponse('Failed to fetch cart', 500, { error: error.message })
            );
    }
};

// POST /cart/checkout/now
const checkoutHandler = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await checkoutCart(userId);

        return res
            .status(200)
            .json(
                successResponse('Cart checked out, order created', {
                    order: result.order,
                    totalQuantity: result.totalQuantity,
                    subtotal: result.subtotal,
                    discountPercent: result.discountPercent,
                    totalWithDiscount: result.totalWithDiscount,
                })
            );
    } catch (error) {
        console.error('Checkout error:', error);
        return res.status(400).json(errorResponse(error.message, 400));
    }
};

module.exports = {
    addToCartHandler,
    getCartHandler,
    checkoutHandler,
};
