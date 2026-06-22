const Request = require("../models/Request");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { sendRequestStatusMail } = require("../utils/mailer");

// @route   POST /api/requests
// Builds a request from the user's current cart, then clears the cart.
const createRequest = async (req, res, next) => {
  try {
    const { note } = req.body;
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Your cart is empty. Add products before requesting." });
    }

    if (!req.user.address || !req.user.address.street || !req.user.address.city) {
      return res.status(400).json({
        success: false,
        message: "Please add your delivery address in your profile before submitting a request",
      });
    }

    const items = [];
    let totalAmount = 0;

    for (const item of cart.items) {
      if (!item.product || !item.product.isActive) {
        return res.status(400).json({ success: false, message: "One of the cart items is no longer available" });
      }
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${item.product.stock} units of "${item.product.name}" are in stock`,
        });
      }
      items.push({
        product: item.product._id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
      });
      totalAmount += item.product.price * item.quantity;
    }

    const request = await Request.create({
      user: req.user._id,
      items,
      totalAmount,
      note: note || "",
      deliveryAddress: req.user.address,
    });

    cart.items = [];
    await cart.save();

    res.status(201).json({ success: true, message: "Request submitted to admin successfully", request });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/requests/my
const getMyRequests = async (req, res, next) => {
  try {
    const requests = await Request.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, requests });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/requests  (admin only)
const getAllRequests = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status && ["pending", "accepted", "rejected"].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const [requests, total] = await Promise.all([
      Request.find(filter)
        .populate("user", "name email phone")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Request.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      requests,
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/requests/:id  (admin only) - accept or reject
const updateRequestStatus = async (req, res, next) => {
  try {
    const { status, adminComment } = req.body;
    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be either 'accepted' or 'rejected'" });
    }

    const request = await Request.findById(req.params.id).populate("user", "name email");
    if (!request) {
      return res.status(404).json({ success: false, message: "Request not found" });
    }
    if (request.status !== "pending") {
      return res.status(400).json({ success: false, message: `This request has already been ${request.status}` });
    }

    // Reduce stock only when the admin accepts the request
    if (status === "accepted") {
      for (const item of request.items) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock = Math.max(product.stock - item.quantity, 0);
          await product.save();
        }
      }
    }

    request.status = status;
    request.adminComment = adminComment || "";
    request.respondedAt = new Date();
    await request.save();

    // Best-effort email notification - failure here must never break the API response
    sendRequestStatusMail(request).catch((err) => console.error("Email send failed:", err.message));

    res.status(200).json({ success: true, message: `Request ${status} successfully`, request });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRequest, getMyRequests, getAllRequests, updateRequestStatus };
