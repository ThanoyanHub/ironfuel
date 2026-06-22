const { body, validationResult } = require("express-validator");

// Runs after the validation chains below and returns a clean 400 JSON
// response if any rule failed.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const registerRules = [
  body("name").trim().isLength({ min: 2, max: 60 }).withMessage("Name must be between 2 and 60 characters"),
  body("email").trim().isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("phone").matches(/^[0-9]{10}$/).withMessage("Phone number must be exactly 10 digits"),
];

const loginRules = [
  body("email").trim().isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

const addressRules = [
  body("street").trim().notEmpty().withMessage("Street address is required").isLength({ max: 200 }),
  body("city").trim().notEmpty().withMessage("City is required").isLength({ max: 100 }),
  body("district").trim().notEmpty().withMessage("District is required"),
  body("postalCode").trim().matches(/^[0-9]{5}$/).withMessage("Postal code must be exactly 5 digits"),
];

const productRules = [
  body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Product name must be between 2 and 100 characters"),
  body("description").trim().isLength({ min: 10, max: 2000 }).withMessage("Description must be at least 10 characters"),
  body("category").notEmpty().withMessage("Category is required"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
  body("stock").isInt({ min: 0 }).withMessage("Stock must be a positive whole number"),
];

const requestRules = [
  body("items").isArray({ min: 1 }).withMessage("Cannot submit a request with an empty cart"),
];

module.exports = { validate, registerRules, loginRules, productRules, requestRules, addressRules };
