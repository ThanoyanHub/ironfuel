import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FiHeart, FiShoppingCart, FiMinus, FiPlus, FiArrowLeft } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/axios";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useCartCounts } from "../context/CartContext";

const placeholderImg =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500'%3E%3Crect width='500' height='500' fill='%23FFEEE2'/%3E%3Ctext x='50%25' y='50%25' font-size='24' fill='%23741A2F' text-anchor='middle' dominant-baseline='middle'%3EIronFuel%3C/text%3E%3C/svg%3E";

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const { user } = useAuth();
  const { refreshCounts } = useCartCounts();

  useEffect(() => {
    setActiveIndex(0);
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then(({ data }) => setProduct(data.product))
      .catch(() => toast.error("Product not found"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader />;
  if (!product) {
    return (
      <div className="py-20 text-center">
        <p className="text-maroon-900/70">Product not found.</p>
        <Link to="/products" className="mt-4 inline-block text-maroon-500 hover:underline">
          Back to shop
        </Link>
      </div>
    );
  }

  const handleAddToCart = async () => {
    if (!user) return toast.info("Please log in to add items to your cart");
    if (qty > product.stock) return toast.error(`Only ${product.stock} units in stock`);
    try {
      await api.post("/cart", { productId: product._id, quantity: qty });
      toast.success(`${product.name} added to cart`);
      refreshCounts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to cart");
    }
  };

  const handleAddToWishlist = async () => {
    if (!user) return toast.info("Please log in to use your wishlist");
    try {
      await api.post("/wishlist", { productId: product._id });
      toast.success(`${product.name} added to wishlist`);
      refreshCounts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to wishlist");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-maroon-500">
        <FiArrowLeft /> Back to shop
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="flex flex-col gap-3">
          {/* Main image viewer */}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-peach-100">
            <img
              src={product.images?.[activeIndex]?.url || placeholderImg}
              alt={`${product.name} - image ${activeIndex + 1}`}
              className="h-full w-full object-cover transition-opacity duration-300"
            />
            {/* Prev / Next arrows — only show when more than 1 image */}
            {product.images?.length > 1 && (
              <>
                <button
                  onClick={() => setActiveIndex((i) => (i === 0 ? product.images.length - 1 : i - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-maroon-500 shadow hover:bg-white text-xl font-bold"
                  aria-label="Previous image"
                >
                  ‹
                </button>
                <button
                  onClick={() => setActiveIndex((i) => (i === product.images.length - 1 ? 0 : i + 1))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-maroon-500 shadow hover:bg-white text-xl font-bold"
                  aria-label="Next image"
                >
                  ›
                </button>
                {/* Dot indicators */}
                <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                  {product.images.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveIndex(i)}
                      className={`h-2 w-2 rounded-full transition ${
                        i === activeIndex ? "bg-maroon-500 w-4" : "bg-white/70"
                      }`}
                      aria-label={`Go to image ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          {/* Scrollable thumbnails — only show when more than 1 image */}
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`shrink-0 h-16 w-16 overflow-hidden rounded-xl border-2 transition ${
                    i === activeIndex
                      ? "border-maroon-500 ring-1 ring-maroon-500"
                      : "border-peach-200 hover:border-maroon-300"
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img
                    src={img.url || placeholderImg}
                    alt={`Thumbnail ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-maroon-300">{product.category}</p>
          <h1 className="mt-2 font-display text-3xl tracking-wide text-maroon-900">{product.name}</h1>
          <p className="mt-3 font-display text-2xl text-maroon-500">Rs. {product.price.toLocaleString()}</p>

          <div className="mt-4 flex gap-4 text-sm text-maroon-900/70">
            <span>Flavor: <strong className="text-maroon-900">{product.flavor}</strong></span>
            <span>Size: <strong className="text-maroon-900">{product.weight}</strong></span>
          </div>

          <p className={`mt-2 text-sm font-semibold ${product.stock > 0 ? "text-green-600" : "text-red-500"}`}>
            {product.stock > 0 ? `${product.stock} units in stock` : "Out of stock"}
          </p>

          <p className="mt-5 leading-relaxed text-maroon-900/80">{product.description}</p>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-3 rounded-full border border-maroon-100 px-3 py-2">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="text-maroon-500">
                <FiMinus />
              </button>
              <span className="w-6 text-center font-semibold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))} className="text-maroon-500">
                <FiPlus />
              </button>
            </div>

            <button onClick={handleAddToCart} disabled={product.stock === 0} className="btn-primary">
              <FiShoppingCart /> Add to Cart
            </button>
            <button onClick={handleAddToWishlist} className="btn-secondary !px-4">
              <FiHeart />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;