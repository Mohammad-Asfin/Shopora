import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { mockUsers } from '../data/users.js';
import { mockAddresses } from '../data/addresses.js';
import { mockOrders } from '../data/orders.js';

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

function getCartKey(productId, selectedColor = '', selectedStorage = '') {
  return `${productId}::${selectedColor || ''}::${selectedStorage || ''}`;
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
  const [registeredUsers, setRegisteredUsers] = useState(() =>
    loadJSON('shopora_registered_users', [])
  );

  // Applied mock coupon (shared between Cart and Checkout)
  const [appliedCoupon, setAppliedCoupon] = useState(() => loadJSON('shopora_coupon', null));

  // Mock addresses & orders
  const [addresses, setAddresses] = useState(() => loadJSON('shopora_addresses', mockAddresses));
  const [orders, setOrders] = useState(() => loadJSON('shopora_orders', mockOrders));
  const [lastOrder, setLastOrder] = useState(() => loadJSON('shopora_last_order', null));
  // Isolated direct-purchase (Buy Now) intent
  const [buyNowItem, setBuyNowItem] = useState(null);

  // Persist to localStorage on change
  useEffect(() => saveJSON('shopora_cart', cart), [cart]);
  useEffect(() => saveJSON('shopora_wishlist', wishlist), [wishlist]);
  useEffect(() => saveJSON('shopora_dark_mode', darkMode), [darkMode]);
  useEffect(() => saveJSON('shopora_current_user', currentUser), [currentUser]);
  useEffect(() => saveJSON('shopora_registered_users', registeredUsers), [registeredUsers]);
  useEffect(() => saveJSON('shopora_coupon', appliedCoupon), [appliedCoupon]);
  useEffect(() => saveJSON('shopora_addresses', addresses), [addresses]);
  useEffect(() => saveJSON('shopora_orders', orders), [orders]);
  useEffect(() => saveJSON('shopora_last_order', lastOrder), [lastOrder]);

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // ── Cart actions ─────────────────────────────────────────────────────────
  const addToCart = useCallback((productId, quantity = 1, maxStock = Infinity, variant = {}) => {
    const qtyToAdd = Math.max(1, Number(quantity) || 1);
    const selectedColor = variant?.selectedColor || '';
    const selectedStorage = variant?.selectedStorage || '';
    const key = getCartKey(productId, selectedColor, selectedStorage);

    setCart((prev) => {
      const existing = prev.find(
        (item) =>
          (item.cartKey || getCartKey(item.productId, item.selectedColor, item.selectedStorage)) === key
      );
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + qtyToAdd);
        return prev.map((item) =>
          (item.cartKey || getCartKey(item.productId, item.selectedColor, item.selectedStorage)) === key
            ? { ...item, cartKey: key, quantity: nextQty }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey: key,
          productId,
          quantity: Math.min(maxStock, qtyToAdd),
          ...(selectedColor ? { selectedColor } : {}),
          ...(selectedStorage ? { selectedStorage } : {}),
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((cartKeyOrProductId) => {
    setCart((prev) =>
      prev.filter((item) => {
        const key = item.cartKey || getCartKey(item.productId, item.selectedColor, item.selectedStorage);
        return key !== cartKeyOrProductId && item.productId !== cartKeyOrProductId;
      })
    );
  }, []);

  const updateCartQuantity = useCallback((cartKeyOrProductId, nextQty, maxStock = Infinity) => {
    const qty = Math.max(1, Math.min(maxStock, Number(nextQty) || 1));
    setCart((prev) =>
      prev.map((item) => {
        const key = item.cartKey || getCartKey(item.productId, item.selectedColor, item.selectedStorage);
        if (key === cartKeyOrProductId || item.productId === cartKeyOrProductId) {
          return { ...item, quantity: qty };
        }
        return item;
      })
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
  const allUsers = useMemo(
    () => [...mockUsers, ...registeredUsers],
    [registeredUsers]
  );

  const login = useCallback(
    (userId) => {
      const user = allUsers.find((u) => u.id === userId) || mockUsers[0];
      setCurrentUser(user);
    },
    [allUsers]
  );

  const register = useCallback(
    ({ name, email }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();
      const exists = allUsers.some(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (exists) {
        return {
          ok: false,
          error: 'An account with this email address already exists.',
        };
      }

      const newUser = {
        id: `user-${Date.now()}`,
        name: String(name || '').trim(),
        email: String(email || '').trim(),
        role: 'customer',
        avatar: '/images/users/john-doe.png',
        phone: '',
        joinedDate: new Date().toISOString().slice(0, 10),
        defaultAddressId: addresses[0]?.id || 'addr-001',
        wishlistCount: wishlist.length,
        ordersCount: orders.length,
      };

      setRegisteredUsers((prev) => [...prev, newUser]);
      setCurrentUser(newUser);
      return { ok: true, user: newUser };
    },
    [allUsers, addresses, wishlist.length, orders.length]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  // ── Addresses & Mock Orders ───────────────────────────────────────────────
  const addAddress = useCallback((addr) => {
    const newAddr = {
      ...addr,
      id: `addr-${Date.now()}`,
      isCustom: true,
    };
    setAddresses((prev) => [...prev, newAddr]);
    return newAddr;
  }, []);

  const updateAddress = useCallback((id, updates) => {
    setAddresses((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  }, []);

  const placeMockOrder = useCallback((orderPayload, options = {}) => {
    const { isBuyNow = false } = options;
    const suffix = String(Date.now()).slice(-6);
    const orderNumber = `#SHO${suffix}`;
    const newOrder = {
      id: `order-sho${suffix}`,
      orderNumber,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      status: 'Processing',
      ...orderPayload,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setLastOrder(newOrder);
    if (isBuyNow) {
      setBuyNowItem(null);
    } else {
      setCart([]);
      setAppliedCoupon(null);
    }
    return newOrder;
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
      allUsers,
      login,
      register,
      logout,
      // Coupon, Addresses, Orders
      appliedCoupon,
      setAppliedCoupon,
      addresses,
      addAddress,
      updateAddress,
      orders,
      lastOrder,
      placeMockOrder,
      buyNowItem,
      setBuyNowItem,
    }),
    [cart, cartCount, addToCart, removeFromCart, updateCartQuantity, clearCart, wishlist, wishlistCount, toggleWishlist, isInWishlist, darkMode, toggleDarkMode, currentUser, allUsers, login, register, logout, appliedCoupon, addresses, addAddress, updateAddress, orders, lastOrder, placeMockOrder, buyNowItem]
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

