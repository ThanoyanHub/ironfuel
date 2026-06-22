const User = require("../models/User");
const Product = require("../models/Product");
const Request = require("../models/Request");

// @route   GET /api/admin/stats  (admin only)
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProducts, pendingRequests, acceptedRequests, rejectedRequests, bannedUsers] =
      await Promise.all([
        User.countDocuments({ role: "user" }),
        Product.countDocuments(),
        Request.countDocuments({ status: "pending" }),
        Request.countDocuments({ status: "accepted" }),
        Request.countDocuments({ status: "rejected" }),
        User.countDocuments({ role: "user", isBanned: true }),
      ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        pendingRequests,
        acceptedRequests,
        rejectedRequests,
        bannedUsers,
        totalRequests: pendingRequests + acceptedRequests + rejectedRequests,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/admin/users  (admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const filter = { role: "user" };
    if (req.query.keyword) {
      filter.$or = [
        { name: { $regex: req.query.keyword, $options: "i" } },
        { email: { $regex: req.query.keyword, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({ success: true, total, page, totalPages: Math.ceil(total / limit) || 1, users });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/admin/users/:id/ban  (admin only)
const toggleBanUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (user.role === "admin") {
      return res.status(400).json({ success: false, message: "Cannot ban an admin account" });
    }

    user.isBanned = !user.isBanned;
    await user.save();

    res.status(200).json({
      success: true,
      message: user.isBanned ? "User has been banned" : "User has been unbanned",
      user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getAllUsers, toggleBanUser };
