import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiTruck, FiShield, FiAward } from "react-icons/fi";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { useCartCounts } from "../context/CartContext";

const categories = [
  { name: "Whey Protein", emoji: "🥤" },
  { name: "Mass Gainer", emoji: "💪" },
  { name: "Pre-Workout", emoji: "⚡" },
  { name: "Creatine", emoji: "🔋" },
  { name: "BCAA & Amino Acids", emoji: "🧬" },
  { name: "Fat Burner", emoji: "🔥" },
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isAdmin } = useAuth();
  const { refreshCounts } = useCartCounts();

  useEffect(() => {
    api
      .get("/products?limit=4")
      .then(({ data }) => setProducts(data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAddToCart = async (product) => {
    if (!user) return toast.info("Please log in to add items to your cart");
    try {
      await api.post("/cart", { productId: product._id, quantity: 1 });
      toast.success(`${product.name} added to cart`);
      refreshCounts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to cart");
    }
  };

  const handleAddToWishlist = async (product) => {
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
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-maroon-500">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-peach-300/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-10 h-72 w-72 rounded-full bg-peach-300/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <span className="inline-block rounded-full bg-peach-300/20 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-peach-300">
              Fuel every rep
            </span>
            <h1 className="mt-5 font-display text-5xl leading-[1.05] tracking-wide text-peach-50 sm:text-6xl">
              TRAIN HARD.
              <br />
              RECOVER HARDER.
            </h1>
            <p className="mt-5 max-w-md text-peach-100/80">
              IronFuel Nutrition delivers lab-tested whey, creatine and pre-workout formulas made for lifters who
              refuse to settle for average gains.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/products" className="btn-primary !bg-peach-300 !text-maroon-700 hover:!bg-peach-200">
                Shop Supplements <FiArrowRight />
              </Link>
              <Link to="/contact" className="btn-secondary !border-peach-50 !text-peach-50 hover:!bg-peach-50 hover:!text-maroon-500">
                Talk To Us
              </Link>
            </div>
          </div>
          <div className="relative mx-auto hidden h-80 w-80 items-center justify-center rounded-full bg-peach-300/15 lg:flex">
            <div className="h-56 w-56 rounded-full bg-peach-300/20" />
            <span className="absolute font-display text-9xl text-peach-300/40">IF</span>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-b border-peach-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-8 sm:grid-cols-3 lg:px-8">
          <div className="flex items-center gap-3">
            <FiShield className="text-maroon-500" size={26} />
            <div>
              <p className="font-semibold text-maroon-900">Lab-Tested Purity</p>
              <p className="text-xs text-maroon-900/60">Every batch verified</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FiTruck className="text-maroon-500" size={26} />
            <div>
              <p className="font-semibold text-maroon-900">Island-Wide Delivery</p>
              <p className="text-xs text-maroon-900/60">Fast & reliable</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FiAward className="text-maroon-500" size={26} />
            <div>
              <p className="font-semibold text-maroon-900">Athlete Approved</p>
              <p className="text-xs text-maroon-900/60">Trusted formulas</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <h2 className="font-display text-3xl tracking-wide text-maroon-900">SHOP BY CATEGORY</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="card flex flex-col items-center gap-2 px-3 py-6 text-center transition hover:-translate-y-1"
            >
              <span className="text-3xl">{cat.emoji}</span>
              <span className="text-xs font-semibold text-maroon-900">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="bg-peach-100/40 py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl tracking-wide text-maroon-900">BEST SELLERS</h2>
            <Link to="/products" className="text-sm font-semibold text-maroon-500 hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <Loader fullScreen={false} />
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} onAddToCart={handleAddToCart} onAddToWishlist={handleAddToWishlist} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      {!user && !isAdmin && (
        <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <div className="card flex flex-col items-center gap-4 bg-maroon-500 px-8 py-12 text-center text-peach-50">
            <h3 className="font-display text-3xl tracking-wide">JOIN THE IRONFUEL CREW</h3>
            <p className="max-w-md text-peach-100/80">
              Create a free account to build your cart, save a wishlist and track your supplement requests.
            </p>
            <Link to="/register" className="btn-primary !bg-peach-300 !text-maroon-700 hover:!bg-peach-200">
              Create Account
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
