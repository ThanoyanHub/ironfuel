import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useCartCounts } from "../context/CartContext";

const categories = [
  "Whey Protein",
  "Mass Gainer",
  "Pre-Workout",
  "BCAA & Amino Acids",
  "Creatine",
  "Vitamins & Minerals",
  "Fat Burner",
  "Accessories",
];

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");

  const category = searchParams.get("category") || "";
  const { user } = useAuth();
  const { refreshCounts } = useCartCounts();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("limit", 12);
      if (category) params.set("category", category);
      if (searchParams.get("keyword")) params.set("keyword", searchParams.get("keyword"));

      const { data } = await api.get(`/products?${params.toString()}`);
      setProducts(data.products);
      setTotalPages(data.totalPages);
    } catch {
      toast.error("Could not load products");
    } finally {
      setLoading(false);
    }
  }, [page, category, searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (user && user.role !== "admin") {
      api
        .get("/wishlist")
        .then(({ data }) => setWishlistIds(data.wishlist.products.map((p) => p._id)))
        .catch(() => {});
    }
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (keyword) next.set("keyword", keyword);
    else next.delete("keyword");
    setSearchParams(next);
  };

  const handleCategory = (cat) => {
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (cat === category) next.delete("category");
    else next.set("category", cat);
    setSearchParams(next);
  };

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
      setWishlistIds((prev) => [...prev, product._id]);
      refreshCounts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to wishlist");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">SHOP SUPPLEMENTS</h1>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={handleSearch} className="flex w-full max-w-md gap-2">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search products..."
            className="input-field"
          />
          <button type="submit" className="btn-primary !px-4">
            <FiSearch />
          </button>
        </form>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              category === cat ? "bg-maroon-500 text-peach-50" : "bg-peach-100 text-maroon-500 hover:bg-peach-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : products.length === 0 ? (
        <p className="mt-16 text-center text-maroon-900/60">No products matched your search. Try a different filter.</p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                onAddToCart={handleAddToCart}
                onAddToWishlist={handleAddToWishlist}
                isInWishlist={wishlistIds.includes(p._id)}
              />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default Products;
