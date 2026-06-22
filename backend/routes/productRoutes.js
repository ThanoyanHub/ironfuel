const express = require("express");
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
} = require("../controllers/productController");

const { protect, adminOnly } = require("../middleware/auth");
const { productUpload } = require("../middleware/upload");
const { validate, productRules } = require("../utils/validators");

// Public Routes
router.get("/", getProducts);

// Admin Routes (placed before "/:id" to prevent routing conflicts)
router.get("/admin/all", protect, adminOnly, getAdminProducts);
router.post("/", protect, adminOnly, productUpload.array("images", 5), productRules, validate, createProduct);
router.put("/:id", protect, adminOnly, productUpload.array("images", 5), updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

// Public Parameter Route (kept last to prevent generic matching issues)
router.get("/:id", getProductById);

module.exports = router;