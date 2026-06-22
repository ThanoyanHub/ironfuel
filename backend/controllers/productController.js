const Product = require("../models/Product");
const { deleteFromS3, deleteManyFromS3 } = require("../utils/s3Helpers");

// @route   GET /api/products
// Supports pagination, keyword search and category/price filtering
const getProducts = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 8, 50);
    const skip = (page - 1) * limit;

    const filter = { isActive: true };

    if (req.query.keyword) {
      filter.$text = { $search: req.query.keyword };
    }
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    }

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/products  (admin only)
const createProduct = async (req, res, next) => {
  try {
    const images = (req.files || []).map((file) => ({ url: file.location, key: file.key }));
    const coverIndex = parseInt(req.body.coverIndex) || 0;
    const product = await Product.create({ ...req.body, images, coverIndex });
    res.status(201).json({ success: true, message: "Product created successfully", product });
  } catch (error) {
    // Clean up orphaned S3 files if the database save failed (e.g. validation error)
    if (req.files?.length) await deleteManyFromS3(req.files.map((f) => f.key));
    next(error);
  }
};

// @route   PUT /api/products/:id  (admin only)
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // New images selected -> delete the old ones from S3 and replace them entirely
    if (req.files && req.files.length > 0) {
      await deleteManyFromS3(product.images.map((img) => img.key));
      product.images = req.files.map((file) => ({ url: file.location, key: file.key }));
    }

    const { name, description, category, price, stock, flavor, weight, isActive } = req.body;
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;
    if (flavor !== undefined) product.flavor = flavor;
    if (weight !== undefined) product.weight = weight;
    if (isActive !== undefined) product.isActive = isActive;
    if (req.body.coverIndex !== undefined) {
      product.coverIndex = Math.min(parseInt(req.body.coverIndex) || 0, product.images.length - 1);
    }

    await product.save();
    res.status(200).json({ success: true, message: "Product updated successfully", product });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/products/:id  (admin only)
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Remove the product's images from S3 before removing the database record
    await deleteManyFromS3(product.images.map((img) => img.key));
    await product.deleteOne();

    res.status(200).json({ success: true, message: "Product and its images deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/products/admin/all  (admin only - includes inactive, paginated)
const getAdminProducts = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.keyword) filter.$text = { $search: req.query.keyword };

    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      products,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
};
