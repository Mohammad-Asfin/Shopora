import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { mockUsers } from '../data/users.js';

// ─── localStorage helpers ──────────────────────────────────────────────────────
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded – silently ignore
  }
}

// ─── Context ───────────────────────────────────────────────────────────────────
const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  // Cart: array of { productId, quantity }
  const [cart, setCart] = useState(() => loadJSON('shopora_cart', []));

  // Wishlist: array of product IDs
  const [wishlist, setWishlist] = useState(() =>
    loadJSON('shopora_wishlist', [
      'prod-apple-iphone-15-128gb',
      'prod-sony-wh-1000xm5',
      'prod-dell-inspiron-15',
    ])
  );

  // Dark mode
  const [darkMode, setDarkMode] = useState(() => loadJSON('shopora_dark_mode', false));

  // Mock auth: null = logged out, user object = logged in
  const [currentUser, setCurrentUser] = useState(() => loadJSON('shopora_current_user', null));

  // Persist to localStorage on change
  useEffect(() => saveJSON('shopora_cart', cart), [cart]);
  useEffect(() => saveJSON('shopora_wishlist', wishlist), [wishlist]);
  useEffect(() => saveJSON('shopora_dark_mode', darkMode), [darkMode]);
  useEffect(() => saveJSON('shopora_current_user', currentUser), [currentUser]);

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // ── Cart actions ─────────────────────────────────────────────────────────
  const addToCart = useCallback((productId, quantity = 1, maxStock = Infinity) => {
    const qtyToAdd = Math.max(1, Number(quantity) || 1);
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + qtyToAdd);
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: nextQty }
            : item
        );
      }
      return [...prev, { productId, quantity: Math.min(maxStock, qtyToAdd) }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId, nextQty, maxStock = Infinity) => {
    const qty = Math.max(1, Math.min(maxStock, Number(nextQty) || 1));
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: qty } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  // ── Wishlist actions ─────────────────────────────────────────────────────
  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isInWishlist = useCallback(
    (productId) => wishlist.includes(productId),
    [wishlist]
  );

  const wishlistCount = wishlist.length;

  // ── Dark mode toggle ─────────────────────────────────────────────────────
  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  // ── Mock auth ─────────────────────────────────────────────────────────────
  const login = useCallback((userId) => {
    const user = mockUsers.find((u) => u.id === userId) || mockUsers[0];
    setCurrentUser(user);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const value = useMemo(
    () => ({
      // Cart
      cart,
      cartCount,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      // Wishlist
      wishlist,
      wishlistCount,
      toggleWishlist,
      isInWishlist,
      // Theme
      darkMode,
      toggleDarkMode,
      // Auth
      currentUser,
      login,
      logout,
    }),
    [cart, cartCount, addToCart, removeFromCart, updateCartQuantity, clearCart, wishlist, wishlistCount, toggleWishlist, isInWishlist, darkMode, toggleDarkMode, currentUser, login, logout]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}

export default StoreContext;

