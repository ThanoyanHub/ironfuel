const Wishlist = require("../models/Wishlist");
const Product = require("../models/Product");

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
};

// @route   GET /api/wishlist
const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await (await getOrCreateWishlist(req.user._id)).populate("products");
    res.status(200).json({ success: true, wishlist });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/wishlist
const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: "Product is required" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const wishlist = await getOrCreateWishlist(req.user._id);
    if (wishlist.products.some((p) => p.toString() === productId)) {
      return res.status(400).json({ success: false, message: "Product is already in your wishlist" });
    }

    wishlist.products.push(productId);
    await wishlist.save();
    await wishlist.populate("products");

    res.status(200).json({ success: true, message: "Added to wishlist", wishlist });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/wishlist/:productId
const removeFromWishlist = async (req, res, next) => {
  try {
    const wishlist = await getOrCreateWishlist(req.user._id);
    wishlist.products = wishlist.products.filter((p) => p.toString() !== req.params.productId);
    await wishlist.save();
    await wishlist.populate("products");

    res.status(200).json({ success: true, message: "Removed from wishlist", wishlist });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
