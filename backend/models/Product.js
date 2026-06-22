const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [100, "Product name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Whey Protein",
        "Mass Gainer",
        "Pre-Workout",
        "BCAA & Amino Acids",
        "Creatine",
        "Vitamins & Minerals",
        "Fat Burner",
        "Accessories",
      ],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    stock: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },
    flavor: {
      type: String,
      default: "Standard",
    },
    weight: {
      type: String, // e.g. "1kg", "2.2lb", "30 servings"
      default: "",
    },
    images: {
      type: [
        {
          url: { type: String, required: true },
          key: { type: String, required: true }, // S3 object key, needed to delete the file later
        },
      ],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: "A product can have at most 5 images",
      },
      default: [],
    },
    coverIndex: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text" });

module.exports = mongoose.model("Product", productSchema);
