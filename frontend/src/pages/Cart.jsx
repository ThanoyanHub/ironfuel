import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiTrash2, FiMinus, FiPlus } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/axios";
import Loader from "../components/Loader";
import { useCartCounts } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const placeholderImg =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100' height='100' fill='%23FFEEE2'/%3E%3C/svg%3E";

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { refreshCounts } = useCartCounts();
  const navigate = useNavigate();
  const { user } = useAuth();

  const fetchCart = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/cart");
      setCart(data.cart);
    } catch {
      toast.error("Could not load your cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleUpdateQty = async (itemId, quantity) => {
    if (quantity < 1) return;
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      setCart(data.cart);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update quantity");
    }
  };

  const handleRemove = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      setCart(data.cart);
      refreshCounts();
      toast.success("Item removed from cart");
    } catch {
      toast.error("Could not remove item");
    }
  };

  const handleSubmitRequest = async () => {
    // Frontend validation: never allow an empty-cart request
    if (!cart || cart.items.length === 0) {
      toast.error("Your cart is empty. Add a product before requesting.");
      return;
    }

    if (!user?.address?.street) {
      toast.error("Please add your delivery address before submitting a request");
      navigate("/profile");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/requests", { note });
      toast.success("Request submitted to admin successfully!");
      refreshCounts();
      navigate("/my-requests");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit request");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;

  const total = cart?.items.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0) || 0;

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 lg:px-8">
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">YOUR CART</h1>

      {!cart || cart.items.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white p-10 text-center shadow-card">
          <p className="text-maroon-900/70">Your cart is empty.</p>
          <Link to="/products" className="btn-primary mt-5 inline-flex">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => (
              <div key={item._id} className="card flex items-center gap-4 p-4">
                <img
                  src={item.product?.images?.[item.product?.coverIndex ?? 0]?.url || placeholderImg}
                  alt={item.product?.name}
                  className="h-20 w-20 rounded-xl object-cover"
                />
                <div className="flex-1">
                  <p className="font-display text-sm tracking-wide text-maroon-900">{item.product?.name}</p>
                  <p className="text-xs text-maroon-900/60">Rs. {item.product?.price?.toLocaleString()} each</p>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-maroon-100 px-2 py-1">
                  <button onClick={() => handleUpdateQty(item._id, item.quantity - 1)} className="text-maroon-500">
                    <FiMinus size={14} />
                  </button>
                  <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                  <button onClick={() => handleUpdateQty(item._id, item.quantity + 1)} className="text-maroon-500">
                    <FiPlus size={14} />
                  </button>
                </div>
                <p className="w-24 text-right font-semibold text-maroon-900">
                  Rs. {((item.product?.price || 0) * item.quantity).toLocaleString()}
                </p>
                <button onClick={() => handleRemove(item._id)} className="text-red-500" aria-label="Remove item">
                  <FiTrash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          <div>
            {!user?.address?.street && (
              <div className="card mb-4 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
                You haven't added a delivery address yet.{" "}
                <Link to="/profile" className="font-semibold underline">Add one in your profile</Link> before submitting a request.
              </div>
            )}

            <div className="card h-fit p-6">
              <h2 className="font-display text-lg tracking-wide text-maroon-900">ORDER SUMMARY</h2>
              <div className="mt-4 flex justify-between text-sm text-maroon-900/70">
                <span>Subtotal</span>
                <span>Rs. {total.toLocaleString()}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-peach-200 pt-3 font-semibold text-maroon-900">
                <span>Total</span>
                <span>Rs. {total.toLocaleString()}</span>
              </div>

              <label className="mb-1 mt-4 block text-xs font-semibold text-maroon-900">Note for admin (optional)</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={500}
                className="input-field"
                placeholder="Delivery instructions, preferred date, etc."
              />

              <button onClick={handleSubmitRequest} disabled={submitting} className="btn-primary mt-5 w-full">
                {submitting ? "Submitting..." : "Request These Products"}
              </button>
              <p className="mt-3 text-center text-xs text-maroon-900/50">
                Your request will be reviewed by the admin and you'll be notified once it's accepted or rejected.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;