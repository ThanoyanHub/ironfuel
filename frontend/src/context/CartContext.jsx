import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

// Keeps cart + wishlist item counts in sync across the whole app (navbar badges etc.)
export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  const refreshCounts = useCallback(async () => {
    if (!user || user.role === "admin") {
      setCartCount(0);
      setWishlistCount(0);
      return;
    }
    try {
      const [cartRes, wishlistRes] = await Promise.all([api.get("/cart"), api.get("/wishlist")]);
      setCartCount(cartRes.data.cart.items.length);
      setWishlistCount(wishlistRes.data.wishlist.products.length);
    } catch {
      // silently ignore - badges just won't update
    }
  }, [user]);

  useEffect(() => {
    refreshCounts();
  }, [refreshCounts]);

  return (
    <CartContext.Provider value={{ cartCount, wishlistCount, refreshCounts }}>{children}</CartContext.Provider>
  );
};

export const useCartCounts = () => useContext(CartContext);
