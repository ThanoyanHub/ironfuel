const Cart = require("../models/Cart");
const Product = require("../models/Product");

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

// @route   GET /api/cart
const getCart = async (req, res, next) => {
  try {
    const cart = await (await getOrCreateCart(req.user._id)).populate("items.product");
    res.status(200).json({ success: true, cart });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/cart
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: "Product is required" });
    }
    const qty = Number(quantity) || 1;
    if (qty < 1) {
      return res.status(400).json({ success: false, message: "Quantity must be at least 1" });
    }

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    if (product.stock < qty) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} units in stock` });
    }

    const cart = await getOrCreateCart(req.user._id);
    const existingItem = cart.items.find((item) => item.product.toString() === productId);

    if (existingItem) {
      return res.status(400).json({ success: false, message: "This product is already in your cart" });
    }

    cart.items.push({ product: productId, quantity: qty });
    await cart.save();
    await cart.populate("items.product");

    res.status(200).json({ success: true, message: "Added to cart", cart });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/cart/:itemId
const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const qty = Number(quantity);
    if (!qty || qty < 1) {
      return res.status(400).json({ success: false, message: "Quantity must be at least 1" });
    }

    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: "Cart item not found" });
    }

    const product = await Product.findById(item.product);
    if (product && product.stock < qty) {
      return res.status(400).json({ success: false, message: `Only ${product.stock} units in stock` });
    }

    item.quantity = qty;
    await cart.save();
    await cart.populate("items.product");

    res.status(200).json({ success: true, message: "Cart updated", cart });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/cart/:itemId
const removeCartItem = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
    await cart.save();
    await cart.populate("items.product");

    res.status(200).json({ success: true, message: "Item removed from cart", cart });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem };
