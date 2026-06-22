import React from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiShoppingCart } from "react-icons/fi";

const placeholderImg =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect width='400' height='400' fill='%23FFEEE2'/%3E%3Ctext x='50%25' y='50%25' font-size='20' fill='%23741A2F' text-anchor='middle' dominant-baseline='middle'%3EIronFuel%3C/text%3E%3C/svg%3E";

const ProductCard = ({ product, onAddToCart, onAddToWishlist, isInWishlist }) => {
  const outOfStock = product.stock === 0;

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/products/${product._id}`} className="relative block aspect-square overflow-hidden bg-peach-100">
        <img
          src={product.images?.[product.coverIndex ?? 0]?.url || placeholderImg}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-maroon-900/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-peach-50">
            Out of stock
          </span>
        )}
        <button
          onClick={(e) => {
            e.preventDefault();
            onAddToWishlist?.(product);
          }}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow ${
            isInWishlist ? "text-maroon-500" : "text-maroon-300"
          }`}
          aria-label="Add to wishlist"
        >
          <FiHeart size={16} fill={isInWishlist ? "#741A2F" : "none"} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-maroon-300">{product.category}</p>
        <Link to={`/products/${product._id}`}>
          <h3 className="mt-1 line-clamp-2 font-display text-base leading-tight tracking-wide text-maroon-900">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-xs text-maroon-900/60">{product.weight}</p>

        <div className="mt-3 flex items-center justify-between">
          <span className="font-display text-lg text-maroon-500">Rs. {product.price?.toLocaleString()}</span>
          <button
            onClick={() => onAddToCart?.(product)}
            disabled={outOfStock}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-maroon-500 text-peach-50 transition hover:bg-maroon-600 disabled:opacity-40"
            aria-label="Add to cart"
          >
            <FiShoppingCart size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
