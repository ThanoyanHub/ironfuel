import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiLogOut, FiGrid } from "react-icons/fi";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";
import { useCartCounts } from "../context/CartContext";

const navLinkClass = ({ isActive }) =>
  `text-sm font-semibold tracking-wide transition hover:text-maroon-500 ${
    isActive ? "text-maroon-500" : "text-maroon-900/70"
  }`;

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount, wishlistCount } = useCartCounts();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-peach-200 bg-peach-50/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        <Link to="/" onClick={() => setOpen(false)}>
          <Logo size={42} />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin/dashboard" className={navLinkClass}>
              Admin Dashboard
            </NavLink>
          )}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          {user && !isAdmin && (
            <>
              <Link to="/wishlist" className="relative text-maroon-500" aria-label="Wishlist">
                <FiHeart size={22} />
                {wishlistCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-maroon-500 text-[10px] font-bold text-peach-50">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link to="/cart" className="relative text-maroon-500" aria-label="Cart">
                <FiShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-maroon-500 text-[10px] font-bold text-peach-50">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link to="/profile" className="text-maroon-500" aria-label="Profile">
                <FiUser size={22} />
              </Link>
              <button onClick={handleLogout} className="btn-secondary !px-4 !py-2 text-xs">
                <FiLogOut size={14} /> Logout
              </button>
            </>
          )}

          {isAdmin && (
            <button onClick={handleLogout} className="btn-secondary !px-4 !py-2 text-xs">
              <FiLogOut size={14} /> Logout
            </button>
          )}

          {!user && (
            <>
              <Link to="/login" className="text-sm font-semibold text-maroon-500">
                Login
              </Link>
              <Link to="/register" className="btn-primary !px-5 !py-2 text-xs">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button className="text-maroon-500 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <FiX size={26} /> : <FiMenu size={26} />}
        </button>
      </nav>

      {open && (
        <div className="space-y-4 border-t border-peach-200 bg-peach-50 px-5 py-5 md:hidden">
          <NavLink to="/" className={navLinkClass} end onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <div className="h-0" />
          <NavLink to="/products" className={navLinkClass} onClick={() => setOpen(false)}>
            Shop
          </NavLink>
          <div className="h-0" />
          <NavLink to="/contact" className={navLinkClass} onClick={() => setOpen(false)}>
            Contact
          </NavLink>

          {user && !isAdmin && (
            <div className="flex flex-col gap-4 pt-2">
              <Link to="/wishlist" className={navLinkClass({ isActive: false })} onClick={() => setOpen(false)}>
                <FiHeart className="mr-2 inline" /> Wishlist ({wishlistCount})
              </Link>
              <Link to="/cart" className={navLinkClass({ isActive: false })} onClick={() => setOpen(false)}>
                <FiShoppingCart className="mr-2 inline" /> Cart ({cartCount})
              </Link>
              <Link to="/my-requests" className={navLinkClass({ isActive: false })} onClick={() => setOpen(false)}>
                My Requests
              </Link>
              <Link to="/profile" className={navLinkClass({ isActive: false })} onClick={() => setOpen(false)}>
                <FiUser className="mr-2 inline" /> Profile
              </Link>
            </div>
          )}

          {isAdmin && (
            <Link to="/admin/dashboard" className={navLinkClass({ isActive: false })} onClick={() => setOpen(false)}>
              <FiGrid className="mr-2 inline" /> Admin Dashboard
            </Link>
          )}

          {user ? (
            <button onClick={handleLogout} className="btn-primary w-full">
              <FiLogOut size={16} /> Logout
            </button>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link to="/login" className="btn-secondary flex-1" onClick={() => setOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn-primary flex-1" onClick={() => setOpen(false)}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
