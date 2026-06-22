const express = require("express");
const router = express.Router();
const { register, login, getMe, updateProfile, changePassword ,updateAddress } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const { profileUpload } = require("../middleware/upload");
const { validate, registerRules, loginRules, addressRules } = require("../utils/validators");

router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);
router.get("/me", protect, getMe);
router.put("/profile", protect, profileUpload.single("profileImage"), updateProfile);
router.put("/change-password", protect, changePassword);
router.put("/address", protect, addressRules, validate, updateAddress);

module.exports = router;
