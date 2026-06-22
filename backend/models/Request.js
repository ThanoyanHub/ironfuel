const mongoose = require("mongoose");

// A "request" is created when a user asks the admin to approve / fulfil
// an order built from their cart (or a single product).
const requestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    deliveryAddress: {
      street: String,
      city: String,
      district: String,
      postalCode: String,
      country: String,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: String, // snapshot at request time, in case product changes later
        price: Number,
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    note: {
      type: String,
      maxlength: [500, "Note cannot exceed 500 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    adminComment: {
      type: String,
      maxlength: [500, "Admin comment cannot exceed 500 characters"],
      default: "",
    },
    respondedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
