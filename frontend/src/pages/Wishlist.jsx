import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiTrash2, FiShoppingCart } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/axios";
import Loader from "../components/Loader";
import { useCartCounts } from "../context/CartContext";

const placeholderImg =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100' height='100' fill='%23FFEEE2'/%3E%3C/svg%3E";

const Wishlist = () => {
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const { refreshCounts } = useCartCounts();

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/wishlist");
      setWishlist(data.wishlist);
    } catch {
      toast.error("Could not load your wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId) => {
    try {
      const { data } = await api.delete(`/wishlist/${productId}`);
      setWishlist(data.wishlist);
      refreshCounts();
      toast.success("Removed from wishlist");
    } catch {
      toast.error("Could not remove item");
    }
  };

  const handleAddToCart = async (productId, name) => {
    try {
      await api.post("/cart", { productId, quantity: 1 });
      toast.success(`${name} added to cart`);
      refreshCounts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to cart");
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 lg:px-8">
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">YOUR WISHLIST</h1>

      {!wishlist || wishlist.products.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white p-10 text-center shadow-card">
          <p className="text-maroon-900/70">Your wishlist is empty.</p>
          <Link to="/products" className="btn-primary mt-5 inline-flex">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {wishlist.products.map((product) => (
            <div key={product._id} className="card flex items-center gap-4 p-4">
              <img
                src={product.images?.[product.coverIndex ?? 0]?.url || placeholderImg}
                alt={product.name}
                className="h-20 w-20 rounded-xl object-cover"
              />
              <div className="flex-1">
                <Link to={`/products/${product._id}`} className="font-display text-sm tracking-wide text-maroon-900">
                  {product.name}
                </Link>
                <p className="text-xs text-maroon-900/60">Rs. {product.price.toLocaleString()}</p>
              </div>
              <button onClick={() => handleAddToCart(product._id, product.name)} className="btn-secondary !px-4 !py-2 text-xs">
                <FiShoppingCart size={14} /> Add to Cart
              </button>
              <button onClick={() => handleRemove(product._id)} className="text-red-500" aria-label="Remove item">
                <FiTrash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
