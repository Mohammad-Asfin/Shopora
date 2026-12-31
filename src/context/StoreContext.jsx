import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { mockUsers } from '../data/users.js';
import { mockAddresses } from '../data/addresses.js';
import { mockOrders } from '../data/orders.js';
import { mockProducts } from '../data/products.js';
import { allCategories as initialCategories } from '../data/categories.js';
import { createPasswordCredential, verifyPasswordCredential } from '../utils/mockAuth.js';
import {
  API_USER_STORAGE_KEY,
  getActiveDataSource,
  setDataSourceOverride,
} from '../config/dataMode.js';
import {
  authApi,
  productApi,
  categoryApi,
  cartApi,
  wishlistApi,
  addressApi,
  orderApi,
  adminApi,
  getStoredToken,
  setStoredToken,
  extractApiError,
  isNetworkError,
  onUnauthorized,
  adaptApiUser,
  adaptApiCategory,
  adaptApiProduct,
  adaptApiCart,
  adaptApiAddress,
  adaptApiOrder,
  toBackendAddressPayload,
  toBackendOrderStatus,
  toBackendProductPayload,
} from '../services/api/index.js';

// ─── localStorage helpers ──────────────────────────────────────────────────────
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    if (
      fallback !== null &&
      typeof fallback === 'object' &&
      !Array.isArray(fallback) &&
      (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed))
    ) {
      return fallback;
    }
    return parsed;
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

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordSalt, passwordHash, ...safeUser } = user;
  return safeUser;
}

function toSlug(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ─── Context ───────────────────────────────────────────────────────────────────
const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const dataSource = getActiveDataSource();
  const isApiMode = dataSource === 'api';

  // Backend connectivity status (used ONLY in 'api' mode)
  const [apiStatus, setApiStatus] = useState(isApiMode ? 'connecting' : 'mock');
  const [apiError, setApiError] = useState(null);
  const [adminDashboardStats, setAdminDashboardStats] = useState(null);

  // Cart: array of { cartKey, productId, quantity, selectedColor?, selectedStorage?, apiCartItemId? }
  const [cart, setCart] = useState(() =>
    isApiMode ? [] : loadJSON('shopora_cart', [])
  );

  // Wishlist: array of product IDs
  const [wishlist, setWishlist] = useState(() =>
    isApiMode
      ? []
      : loadJSON('shopora_wishlist', [
          'prod-apple-iphone-15-128gb',
          'prod-sony-wh-1000xm5',
          'prod-dell-inspiron-15',
        ])
  );

  // Dark mode (safe localStorage boolean with system preference fallback)
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const raw = localStorage.getItem('shopora_dark_mode');
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (typeof parsed === 'boolean') return parsed;
      }
    } catch {
      // ignore malformed stored value
    }
    return (
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches)
    );
  });

  // Auth: separate storage keys for API mode so mock session/users are never overwritten
  const [currentUser, setCurrentUser] = useState(() =>
    isApiMode
      ? loadJSON(API_USER_STORAGE_KEY, null)
      : loadJSON('shopora_current_user', null)
  );
  const [apiUsers, setApiUsers] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState(() =>
    loadJSON('shopora_registered_users', [])
  );
  const [profileOverrides, setProfileOverrides] = useState(() =>
    loadJSON('shopora_profile_overrides', {})
  );
  const [notificationPrefs, setNotificationPrefs] = useState(() =>
    loadJSON('shopora_notification_prefs', {
      orderUpdates: true,
      dealsAndOffers: true,
      priceDrops: false,
      securityAlerts: true,
    })
  );
  const [activityLog, setActivityLog] = useState(() =>
    loadJSON('shopora_activity_log', [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    loadJSON('shopora_recently_viewed', [])
  );
  const [recentSearches, setRecentSearches] = useState(() =>
    loadJSON('shopora_recent_searches', [])
  );
  const [userStatuses, setUserStatuses] = useState(() =>
    loadJSON('shopora_user_statuses', {})
  );

  // Catalog: mock mode loads from localStorage / mockData; API mode starts empty and hydrates from backend
  const [products, setProducts] = useState(() => {
    if (isApiMode) return [];
    const stored = loadJSON('shopora_products', mockProducts);
    return stored.map((p) => ({
      ...p,
      isAvailable: p?.isAvailable !== false,
      adminLowStockAlert: Number(p?.adminLowStockAlert ?? 5),
      stock: Math.max(0, Number(p?.stock ?? 0)),
    }));
  });
  const [categories, setCategories] = useState(() => {
    if (isApiMode) return [];
    const stored = loadJSON('shopora_categories', initialCategories);
    return stored.map((c) => ({
      ...c,
      status: c?.status || 'active',
    }));
  });

  // Applied coupon (shared between Cart and Checkout)
  const [appliedCoupon, setAppliedCoupon] = useState(() =>
    isApiMode ? null : loadJSON('shopora_coupon', null)
  );

  // Addresses & Orders
  const [addresses, setAddresses] = useState(() =>
    isApiMode ? [] : loadJSON('shopora_addresses', mockAddresses)
  );
  const [orders, setOrders] = useState(() =>
    isApiMode ? [] : loadJSON('shopora_orders', mockOrders)
  );
  const [lastOrder, setLastOrder] = useState(() =>
    isApiMode ? null : loadJSON('shopora_last_order', null)
  );
  // Isolated direct-purchase (Buy Now) intent
  const [buyNowItem, setBuyNowItem] = useState(null);

  // Persist ONLY mock-mode keys when in mock mode (never overwrite mock data in API mode)
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_cart', cart);
  }, [isApiMode, cart]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_wishlist', wishlist);
  }, [isApiMode, wishlist]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_current_user', currentUser);
  }, [isApiMode, currentUser]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_registered_users', registeredUsers);
  }, [isApiMode, registeredUsers]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_profile_overrides', profileOverrides);
  }, [isApiMode, profileOverrides]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_user_statuses', userStatuses);
  }, [isApiMode, userStatuses]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_products', products);
  }, [isApiMode, products]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_categories', categories);
  }, [isApiMode, categories]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_coupon', appliedCoupon);
  }, [isApiMode, appliedCoupon]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_addresses', addresses);
  }, [isApiMode, addresses]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_orders', orders);
  }, [isApiMode, orders]);
  useEffect(() => {
    if (!isApiMode) saveJSON('shopora_last_order', lastOrder);
  }, [isApiMode, lastOrder]);

  // Shared UI preferences
  useEffect(() => saveJSON('shopora_dark_mode', darkMode), [darkMode]);
  useEffect(() => saveJSON('shopora_notification_prefs', notificationPrefs), [notificationPrefs]);
  useEffect(() => saveJSON('shopora_activity_log', activityLog), [activityLog]);
  useEffect(() => saveJSON('shopora_recently_viewed', recentlyViewed), [recentlyViewed]);
  useEffect(() => saveJSON('shopora_recent_searches', recentSearches), [recentSearches]);

  // Separate API-mode user cache
  useEffect(() => {
    if (isApiMode) {
      try {
        if (currentUser) {
          saveJSON(API_USER_STORAGE_KEY, currentUser);
        } else {
          localStorage.removeItem(API_USER_STORAGE_KEY);
        }
      } catch {
        // ignore storage errors
      }
    }
  }, [isApiMode, currentUser]);

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // ── Non-destructive Mode Switcher ────────────────────────────────────────
  const switchDataSource = useCallback((nextMode) => {
    if (nextMode !== 'mock' && nextMode !== 'api') return;
    setDataSourceOverride(nextMode);
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  }, []);

  const clearApiError = useCallback(() => setApiError(null), []);

  // ── API Hydration Helpers ────────────────────────────────────────────────
  const hydrateApiCatalog = useCallback(async () => {
    const [rawCats, rawProds] = await Promise.all([
      categoryApi.list(),
      productApi.getAll(),
    ]);
    const adaptedCats = (Array.isArray(rawCats) ? rawCats : []).map(adaptApiCategory).filter(Boolean);
    const adaptedProds = (Array.isArray(rawProds) ? rawProds : []).map(adaptApiProduct).filter(Boolean);
    setCategories(adaptedCats);
    setProducts(adaptedProds);
    return { categories: adaptedCats, products: adaptedProds };
  }, []);

  const hydrateApiUserData = useCallback(async (userObj) => {
    if (!userObj) return;
    const isAdmin = userObj.role === 'admin';
    const [cartRes, wishRes, addrRes, ordersRes] = await Promise.all([
      cartApi.get().catch(() => ({ items: [] })),
      wishlistApi.list().catch(() => []),
      addressApi.list().catch(() => []),
      isAdmin
        ? adminApi.getOrders({ page: 0, size: 100 }).catch(() => ({ content: [] }))
        : orderApi.listMyOrders().catch(() => []),
    ]);

    setCart(adaptApiCart(cartRes));
    setWishlist((Array.isArray(wishRes) ? wishRes : []).map((p) => String(p.id)));
    setAddresses((Array.isArray(addrRes) ? addrRes : []).map(adaptApiAddress).filter(Boolean));
    const orderList = isAdmin
      ? Array.isArray(ordersRes?.content)
        ? ordersRes.content
        : []
      : Array.isArray(ordersRes)
      ? ordersRes
      : [];
    setOrders(orderList.map(adaptApiOrder).filter(Boolean));

    if (isAdmin) {
      const [usersRes, statsRes] = await Promise.all([
        adminApi.getUsers().catch(() => []),
        adminApi.getDashboard().catch(() => null),
      ]);
      setApiUsers((Array.isArray(usersRes) ? usersRes : []).map(adaptApiUser).filter(Boolean));
      setAdminDashboardStats(statsRes);
    } else {
      setApiUsers([]);
      setAdminDashboardStats(null);
    }
  }, []);

  const retryApiConnection = useCallback(async () => {
    if (!isApiMode) return;
    setApiStatus('connecting');
    setApiError(null);
    try {
      await hydrateApiCatalog();
      const token = getStoredToken();
      if (token) {
        try {
          const me = await authApi.me();
          const adaptedUser = adaptApiUser(me);
          setCurrentUser(adaptedUser);
          await hydrateApiUserData(adaptedUser);
        } catch (authErr) {
          if (authErr?.response?.status === 401) {
            setStoredToken(null);
            setCurrentUser(null);
            setCart([]);
            setWishlist([]);
            setAddresses([]);
            setOrders([]);
            setApiUsers([]);
          } else if (isNetworkError(authErr)) {
            throw authErr;
          }
        }
      }
      setApiStatus('connected');
    } catch (err) {
      setApiStatus('offline');
      setApiError(extractApiError(err));
    }
  }, [isApiMode, hydrateApiCatalog, hydrateApiUserData]);

  useEffect(() => {
    if (!isApiMode) return;
    onUnauthorized(() => {
      setStoredToken(null);
      setCurrentUser(null);
      setCart([]);
      setWishlist([]);
      setAddresses([]);
      setOrders([]);
      setApiUsers([]);
      setAdminDashboardStats(null);
      setApiError('Your backend session has expired. Please sign in again.');
    });
    retryApiConnection();
    return () => onUnauthorized(null);
  }, [isApiMode, retryApiConnection]);

  // ── Activity Log Helper ──────────────────────────────────────────────────
  const appendActivity = useCallback((action, detail = '') => {
    const entry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      detail,
      timestamp: new Date().toISOString(),
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 20));
  }, []);

  // ── Cart actions ─────────────────────────────────────────────────────────
  const addToCart = useCallback(
    async (productId, quantity = 1, maxStock = Infinity, variant = {}) => {
      const qtyToAdd = Math.max(1, Number(quantity) || 1);
      const selectedColor = variant?.selectedColor || '';
      const selectedStorage = variant?.selectedStorage || '';

      if (isApiMode) {
        if (!currentUser || !getStoredToken()) {
          const msg = 'Please sign in to save items to your cart in API mode.';
          setApiError(msg);
          return { ok: false, error: msg };
        }
        try {
          const res = await cartApi.addItem({
            productId,
            quantity: qtyToAdd,
            selectedColor,
            selectedStorage,
          });
          setCart(adaptApiCart(res));
          setApiError(null);
          return { ok: true };
        } catch (err) {
          const msg = extractApiError(err, 'Could not add item to cart.');
          setApiError(msg);
          return { ok: false, error: msg };
        }
      }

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
      return { ok: true };
    },
    [isApiMode, currentUser]
  );

  const removeFromCart = useCallback(
    async (cartKeyOrProductId) => {
      if (isApiMode) {
        const row = cart.find(
          (item) => item.cartKey === cartKeyOrProductId || item.productId === cartKeyOrProductId
        );
        if (!row?.apiCartItemId) return { ok: false, error: 'Cart item not found.' };
        try {
          const res = await cartApi.removeItem(row.apiCartItemId);
          setCart(adaptApiCart(res));
          setApiError(null);
          return { ok: true };
        } catch (err) {
          const msg = extractApiError(err, 'Could not remove item from cart.');
          setApiError(msg);
          return { ok: false, error: msg };
        }
      }

      setCart((prev) =>
        prev.filter((item) => {
          const key = item.cartKey || getCartKey(item.productId, item.selectedColor, item.selectedStorage);
          return key !== cartKeyOrProductId && item.productId !== cartKeyOrProductId;
        })
      );
      return { ok: true };
    },
    [isApiMode, cart]
  );

  const updateCartQuantity = useCallback(
    async (cartKeyOrProductId, nextQty, maxStock = Infinity) => {
      const qty = Math.max(1, Math.min(maxStock, Number(nextQty) || 1));
      if (isApiMode) {
        const row = cart.find(
          (item) => item.cartKey === cartKeyOrProductId || item.productId === cartKeyOrProductId
        );
        if (!row?.apiCartItemId) return { ok: false, error: 'Cart item not found.' };
        try {
          const res = await cartApi.updateItem(row.apiCartItemId, qty);
          setCart(adaptApiCart(res));
          setApiError(null);
          return { ok: true };
        } catch (err) {
          const msg = extractApiError(err, 'Could not update cart quantity.');
          setApiError(msg);
          return { ok: false, error: msg };
        }
      }

      setCart((prev) =>
        prev.map((item) => {
          const key = item.cartKey || getCartKey(item.productId, item.selectedColor, item.selectedStorage);
          if (key === cartKeyOrProductId || item.productId === cartKeyOrProductId) {
            return { ...item, quantity: qty };
          }
          return item;
        })
      );
      return { ok: true };
    },
    [isApiMode, cart]
  );

  const clearCart = useCallback(async () => {
    if (isApiMode) {
      if (!getStoredToken()) {
        setCart([]);
        return { ok: true };
      }
      try {
        await cartApi.clear();
        setCart([]);
        setApiError(null);
        return { ok: true };
      } catch (err) {
        const msg = extractApiError(err, 'Could not clear cart.');
        setApiError(msg);
        return { ok: false, error: msg };
      }
    }
    setCart([]);
    return { ok: true };
  }, [isApiMode]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  // ── Wishlist actions ─────────────────────────────────────────────────────
  const toggleWishlist = useCallback(
    async (productId) => {
      if (isApiMode) {
        if (!currentUser || !getStoredToken()) {
          const msg = 'Please sign in to manage your wishlist in API mode.';
          setApiError(msg);
          return { ok: false, error: msg };
        }
        const pid = String(productId);
        const already = wishlist.includes(pid);
        try {
          if (already) {
            await wishlistApi.remove(pid);
            setWishlist((prev) => prev.filter((id) => id !== pid));
          } else {
            await wishlistApi.add(pid);
            setWishlist((prev) => (prev.includes(pid) ? prev : [...prev, pid]));
          }
          setApiError(null);
          return { ok: true };
        } catch (err) {
          const msg = extractApiError(err, 'Could not update wishlist.');
          setApiError(msg);
          return { ok: false, error: msg };
        }
      }

      setWishlist((prev) =>
        prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId]
      );
      return { ok: true };
    },
    [isApiMode, currentUser, wishlist]
  );

  const isInWishlist = useCallback(
    (productId) => wishlist.includes(String(productId)) || wishlist.includes(productId),
    [wishlist]
  );

  const wishlistCount = wishlist.length;

  // ── Dark mode toggle ─────────────────────────────────────────────────────
  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  // ── Auth ─────────────────────────────────────────────────────────────────
  const allUsers = useMemo(() => {
    if (isApiMode) return apiUsers;
    return [...mockUsers, ...registeredUsers].map((u) => {
      const safe = sanitizeUser(u);
      return {
        ...safe,
        status: userStatuses[safe.id] || 'active',
      };
    });
  }, [isApiMode, apiUsers, registeredUsers, userStatuses]);

  const login = useCallback(
    (userId) => {
      if (isApiMode) return;
      const user = allUsers.find((u) => u.id === userId) || mockUsers[0];
      const override = profileOverrides[user.id] || {};
      const safeUser = sanitizeUser({ ...user, ...override });
      setCurrentUser(safeUser);
      appendActivity('Signed in', `${safeUser.email} (${safeUser.role})`);
    },
    [isApiMode, allUsers, profileOverrides, appendActivity]
  );

  const authenticateUser = useCallback(
    async (email, password, options = {}) => {
      const { requiredRole } = options;
      const normalizedEmail = String(email || '').trim().toLowerCase();
      if (!normalizedEmail || !password) {
        return {
          ok: false,
          error: 'Invalid email or password. No matching account was found.',
        };
      }

      if (isApiMode) {
        try {
          const authData = await authApi.login(normalizedEmail, password);
          const role = String(authData?.role || '').toUpperCase().includes('ADMIN')
            ? 'admin'
            : 'customer';
          if (requiredRole === 'customer' && role === 'admin') {
            return {
              ok: false,
              roleMismatch: true,
              error: 'This is an administrator account. Please sign in through the Admin Console.',
            };
          }
          if (requiredRole === 'admin' && role !== 'admin') {
            return {
              ok: false,
              roleMismatch: true,
              error: 'Access denied. Only administrator accounts can sign in to the Admin Console.',
            };
          }

          setStoredToken(authData.token);
          const adaptedUser = adaptApiUser(authData);
          setCurrentUser(adaptedUser);
          setApiStatus('connected');
          setApiError(null);
          await hydrateApiUserData(adaptedUser);
          appendActivity('Signed in (API)', `${adaptedUser.email} (${adaptedUser.role})`);
          return { ok: true, user: adaptedUser };
        } catch (err) {
          if (isNetworkError(err)) {
            setApiStatus('offline');
          }
          return {
            ok: false,
            error: extractApiError(err, 'Invalid email or password.'),
          };
        }
      }

      const checkRoleAndFinish = (userObj) => {
        const override = profileOverrides[userObj.id] || {};
        const safeUser = sanitizeUser({ ...userObj, ...override });
        if (userStatuses[safeUser.id] === 'disabled') {
          return {
            ok: false,
            error: 'This account has been deactivated by an administrator.',
          };
        }
        if (requiredRole === 'customer' && safeUser.role === 'admin') {
          return {
            ok: false,
            roleMismatch: true,
            error: 'This is an administrator account. Please sign in through the Admin Console.',
          };
        }
        if (requiredRole === 'admin' && safeUser.role !== 'admin') {
          return {
            ok: false,
            roleMismatch: true,
            error: 'Access denied. Only administrator accounts can sign in to the Admin Console.',
          };
        }
        setCurrentUser(safeUser);
        appendActivity('Signed in', `${safeUser.email} (${safeUser.role})`);
        return { ok: true, user: safeUser };
      };

      // 1. Static demo account behavior (mock mode only)
      const demoUser = mockUsers.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (demoUser) {
        return checkRoleAndFinish(demoUser);
      }

      // 2. Registered mock users via salted PBKDF2 hash
      const regUser = registeredUsers.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (!regUser) {
        return {
          ok: false,
          error: 'Invalid email or password. No matching account was found.',
        };
      }

      if (!regUser.passwordSalt || !regUser.passwordHash) {
        return {
          ok: false,
          legacyAccount: true,
          error:
            'This mock account was created without credentials. Please register again with this email to set a password.',
        };
      }

      const valid = await verifyPasswordCredential(
        password,
        regUser.passwordSalt,
        regUser.passwordHash
      );
      if (!valid) {
        return {
          ok: false,
          error: 'Invalid email or password. No matching account was found.',
        };
      }

      return checkRoleAndFinish(regUser);
    },
    [isApiMode, hydrateApiUserData, registeredUsers, profileOverrides, userStatuses, appendActivity]
  );

  const register = useCallback(
    async ({ name, email, password, phone }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase();

      if (isApiMode) {
        try {
          const authData = await authApi.register({
            name: String(name || '').trim(),
            email: normalizedEmail,
            password,
            phone: phone || '',
          });
          setStoredToken(authData.token);
          const adaptedUser = adaptApiUser(authData);
          setCurrentUser(adaptedUser);
          setApiStatus('connected');
          setApiError(null);
          await hydrateApiUserData(adaptedUser);
          appendActivity('Registered (API)', adaptedUser.email);
          return { ok: true, user: adaptedUser };
        } catch (err) {
          if (isNetworkError(err)) setApiStatus('offline');
          return {
            ok: false,
            error: extractApiError(err, 'Registration failed. Please check your details.'),
          };
        }
      }

      const inStaticUsers = mockUsers.some(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      const existingReg = registeredUsers.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      const isLegacyUpgrade =
        existingReg && (!existingReg.passwordSalt || !existingReg.passwordHash);

      if (inStaticUsers || (existingReg && !isLegacyUpgrade)) {
        return {
          ok: false,
          error: 'An account with this email address already exists.',
        };
      }

      const { passwordSalt, passwordHash } = await createPasswordCredential(password);

      const profile = {
        id: isLegacyUpgrade ? existingReg.id : `user-${Date.now()}`,
        name: String(name || '').trim(),
        email: String(email || '').trim(),
        role: 'customer',
        avatar: '/images/users/john-doe.png',
        phone: existingReg?.phone || '',
        joinedDate: existingReg?.joinedDate || new Date().toISOString().slice(0, 10),
        defaultAddressId: existingReg?.defaultAddressId || addresses[0]?.id || 'addr-001',
        wishlistCount: wishlist.length,
        ordersCount: orders.length,
      };

      const storedUser = { ...profile, passwordSalt, passwordHash };

      setRegisteredUsers((prev) =>
        isLegacyUpgrade
          ? prev.map((u) => (u.id === existingReg.id ? storedUser : u))
          : [...prev, storedUser]
      );

      const safeUser = sanitizeUser(storedUser);
      setCurrentUser(safeUser);
      return { ok: true, user: safeUser };
    },
    [isApiMode, hydrateApiUserData, appendActivity, registeredUsers, addresses, wishlist.length, orders.length]
  );

  const updateProfile = useCallback(
    async ({ name, phone }) => {
      if (!currentUser) {
        return { ok: false, error: 'You must be signed in to update your profile.' };
      }
      const trimmedName = String(name || '').trim();
      const trimmedPhone = String(phone || '').trim();
      if (trimmedName.length < 2) {
        return { ok: false, error: 'Name must be at least 2 characters.' };
      }

      if (isApiMode) {
        try {
          const updated = await authApi.updateProfile({
            fullName: trimmedName,
            phone: trimmedPhone,
          });
          const adapted = adaptApiUser(updated);
          setCurrentUser(adapted);
          setApiError(null);
          appendActivity('Updated profile (API)', adapted.email);
          return { ok: true, user: adapted };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not update profile.') };
        }
      }

      const updatedUser = {
        ...currentUser,
        name: trimmedName,
        phone: trimmedPhone,
      };
      setCurrentUser(updatedUser);

      setProfileOverrides((prev) => ({
        ...prev,
        [currentUser.id]: { name: trimmedName, phone: trimmedPhone },
      }));

      setRegisteredUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? { ...u, name: trimmedName, phone: trimmedPhone }
            : u
        )
      );

      appendActivity('Updated profile', `Name/phone updated for ${currentUser.email}`);
      return { ok: true, user: updatedUser };
    },
    [isApiMode, currentUser, appendActivity]
  );

  const changeMockPassword = useCallback(
    async (currentPassword, newPassword) => {
      if (!currentUser) {
        return { ok: false, error: 'You must be signed in.' };
      }

      if (isApiMode) {
        try {
          await authApi.changePassword({ currentPassword, newPassword });
          appendActivity('Changed password (API)', currentUser.email);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not change password.') };
        }
      }

      const regUser = registeredUsers.find((u) => u.id === currentUser.id);
      if (!regUser) {
        return {
          ok: false,
          demoAccount: true,
          error: 'Built-in demo accounts do not support password changes in mock mode.',
        };
      }
      const valid = await verifyPasswordCredential(
        currentPassword,
        regUser.passwordSalt,
        regUser.passwordHash
      );
      if (!valid) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
      if (!newPassword || newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      const { passwordSalt, passwordHash } = await createPasswordCredential(newPassword);
      setRegisteredUsers((prev) =>
        prev.map((u) =>
          u.id === regUser.id ? { ...u, passwordSalt, passwordHash } : u
        )
      );
      appendActivity('Changed password', 'Updated PBKDF2 mock credential');
      return { ok: true };
    },
    [isApiMode, currentUser, registeredUsers, appendActivity]
  );

  const updateNotificationPrefs = useCallback(
    (updates) => {
      setNotificationPrefs((prev) => ({ ...prev, ...updates }));
      appendActivity('Updated notification preferences', 'Local preferences saved');
    },
    [appendActivity]
  );

  const logout = useCallback(() => {
    if (currentUser) {
      appendActivity('Signed out', currentUser.email);
    }
    if (isApiMode) {
      setStoredToken(null);
      setCart([]);
      setWishlist([]);
      setAddresses([]);
      setOrders([]);
      setApiUsers([]);
      setAdminDashboardStats(null);
      setAppliedCoupon(null);
      setLastOrder(null);
    }
    setCurrentUser(null);
  }, [isApiMode, currentUser, appendActivity]);

  // ── Addresses & Orders ────────────────────────────────────────────────────
  const addAddress = useCallback(
    async (addr) => {
      if (isApiMode) {
        try {
          const created = await addressApi.create(toBackendAddressPayload(addr));
          const list = await addressApi.list();
          setAddresses((Array.isArray(list) ? list : []).map(adaptApiAddress).filter(Boolean));
          setApiError(null);
          return adaptApiAddress(created);
        } catch (err) {
          const msg = extractApiError(err, 'Could not add address.');
          setApiError(msg);
          return { error: msg };
        }
      }

      const newAddr = {
        ...addr,
        id: `addr-${Date.now()}`,
        isCustom: true,
        isDefault: Boolean(addr?.isDefault),
      };
      setAddresses((prev) => {
        const shouldBeDefault = prev.length === 0 || Boolean(addr?.isDefault);
        const created = { ...newAddr, isDefault: shouldBeDefault };
        if (shouldBeDefault) {
          return [...prev.map((a) => ({ ...a, isDefault: false })), created];
        }
        return [...prev, created];
      });
      return newAddr;
    },
    [isApiMode]
  );

  const updateAddress = useCallback(
    async (id, updates) => {
      if (isApiMode) {
        try {
          const current = addresses.find((a) => a.id === id) || {};
          await addressApi.update(id, toBackendAddressPayload({ ...current, ...updates }));
          const list = await addressApi.list();
          setAddresses((Array.isArray(list) ? list : []).map(adaptApiAddress).filter(Boolean));
          setApiError(null);
          return { ok: true };
        } catch (err) {
          const msg = extractApiError(err, 'Could not update address.');
          setApiError(msg);
          return { ok: false, error: msg };
        }
      }

      setAddresses((prev) => {
        const exists = prev.some((a) => a.id === id);
        if (!exists) return prev;

        if (updates?.isDefault === true) {
          return prev.map((a) =>
            a.id === id
              ? { ...a, ...updates, isDefault: true }
              : { ...a, isDefault: false }
          );
        }

        const next = prev.map((a) => (a.id === id ? { ...a, ...updates } : a));
        if (next.length > 0 && !next.some((a) => a.isDefault)) {
          const fallbackIdx = next.findIndex((a) => a.id !== id);
          const targetIdx = fallbackIdx !== -1 ? fallbackIdx : 0;
          return next.map((a, idx) => ({ ...a, isDefault: idx === targetIdx }));
        }
        return next;
      });
      return { ok: true };
    },
    [isApiMode, addresses]
  );

  const deleteAddress = useCallback(
    async (id) => {
      if (isApiMode) {
        try {
          await addressApi.remove(id);
          const list = await addressApi.list();
          setAddresses((Array.isArray(list) ? list : []).map(adaptApiAddress).filter(Boolean));
          setApiError(null);
          return { ok: true };
        } catch (err) {
          const msg = extractApiError(err, 'Could not delete address.');
          setApiError(msg);
          return { ok: false, error: msg };
        }
      }

      setAddresses((prev) => {
        const remaining = prev.filter((a) => a.id !== id);
        if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
          return remaining.map((a, idx) => ({ ...a, isDefault: idx === 0 }));
        }
        return remaining;
      });
      return { ok: true };
    },
    [isApiMode]
  );

  const setDefaultAddress = useCallback(
    async (id) => {
      if (isApiMode) {
        try {
          await addressApi.setDefault(id);
          const list = await addressApi.list();
          setAddresses((Array.isArray(list) ? list : []).map(adaptApiAddress).filter(Boolean));
          setApiError(null);
          return { ok: true };
        } catch (err) {
          const msg = extractApiError(err, 'Could not set default address.');
          setApiError(msg);
          return { ok: false, error: msg };
        }
      }

      setAddresses((prev) => {
        if (!prev.some((a) => a.id === id)) return prev;
        return prev.map((a) => ({ ...a, isDefault: a.id === id }));
      });
      return { ok: true };
    },
    [isApiMode]
  );

  const placeMockOrder = useCallback(
    async (orderPayload, options = {}) => {
      const { isBuyNow = false } = options;

      if (isApiMode) {
        if (!currentUser || !getStoredToken()) {
          return { ok: false, error: 'Please sign in before placing an order.' };
        }
        try {
          // If Buy Now mode is used, add the item to backend cart first? Better: only checkout backend cart
          // and never fake a backend order.
          if (isBuyNow && buyNowItem?.productId) {
            await cartApi.addItem({
              productId: buyNowItem.productId,
              quantity: Math.max(1, Number(buyNowItem.quantity) || 1),
              selectedColor: buyNowItem.selectedColor || null,
              selectedStorage: buyNowItem.selectedStorage || null,
            });
          }

          const addr = orderPayload?.shippingAddress;
          const shippingStr = addr
            ? `${addr.fullName || ''}, ${addr.address || ''}, ${addr.city || ''}, ${addr.state || ''} - ${addr.postalCode || ''}. Phone: ${addr.phone || ''}`
            : '';

          const res = await orderApi.checkout({
            addressId: orderPayload?.addressId || undefined,
            shippingAddress: shippingStr,
            deliveryMethod: orderPayload?.deliveryMethod || 'Standard Delivery',
            paymentMethod: orderPayload?.paymentMethod || 'Cash on Delivery',
            couponCode: isBuyNow ? undefined : appliedCoupon || undefined,
          });

          const adaptedOrder = adaptApiOrder(res);
          setLastOrder(adaptedOrder);
          setOrders((prev) => [adaptedOrder, ...prev.filter((o) => o.id !== adaptedOrder.id)]);
          setCart([]);
          setAppliedCoupon(null);
          if (isBuyNow) setBuyNowItem(null);
          // Refresh catalog stock from authoritative backend
          hydrateApiCatalog().catch(() => {});
          appendActivity('Placed order (API)', adaptedOrder.orderNumber);
          return { ok: true, order: adaptedOrder };
        } catch (err) {
          if (isNetworkError(err)) setApiStatus('offline');
          return {
            ok: false,
            error: extractApiError(err, 'Could not place order. Please try again.'),
          };
        }
      }

      const items = Array.isArray(orderPayload?.items) ? orderPayload.items : [];
      if (items.length === 0) {
        return { ok: false, error: 'Cannot place an order with no items.' };
      }

      const qtyByProductId = new Map();
      for (const item of items) {
        const qty = Math.max(1, Math.floor(Number(item.quantity) || 0));
        qtyByProductId.set(
          item.productId,
          (qtyByProductId.get(item.productId) || 0) + qty
        );
      }

      for (const [productId, requestedQty] of qtyByProductId.entries()) {
        const product = products.find((p) => p.id === productId);
        if (!product || product.isAvailable === false) {
          return {
            ok: false,
            error: 'One or more products in your order are no longer available.',
          };
        }
        if (Number(product.stock) < requestedQty) {
          return {
            ok: false,
            error: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
          };
        }
      }

      const existingIds = new Set(orders.map((o) => o.id));
      let attempt = 0;
      let suffix = String(Date.now()).slice(-6);
      let orderId = `order-sho${suffix}`;
      let orderNumber = `#SHO${suffix}`;
      while (existingIds.has(orderId) && attempt < 50) {
        attempt += 1;
        suffix = `${String(Date.now()).slice(-5)}${Math.floor(Math.random() * 90 + 10)}`;
        orderId = `order-sho${suffix}`;
        orderNumber = `#SHO${suffix}`;
      }

      const nowIso = new Date().toISOString();
      const newOrder = {
        id: orderId,
        orderNumber,
        createdAt: nowIso,
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        }),
        status: 'Processing',
        paymentStatus: orderPayload?.paymentStatus || 'pending',
        ...(currentUser?.id ? { userId: currentUser.id } : {}),
        ...(currentUser?.email ? { customerEmail: currentUser.email } : {}),
        ...orderPayload,
      };

      setProducts((prev) =>
        prev.map((p) => {
          const orderedQty = qtyByProductId.get(p.id);
          if (!orderedQty) return p;
          return {
            ...p,
            stock: Math.max(0, Number(p.stock) - orderedQty),
            updatedAt: nowIso,
          };
        })
      );

      setOrders((prev) => [newOrder, ...prev]);
      setLastOrder(newOrder);
      appendActivity('Placed order', `${orderNumber} (${newOrder.paymentMethod || 'Mock'})`);

      if (isBuyNow) {
        setBuyNowItem(null);
      } else {
        setCart([]);
        setAppliedCoupon(null);
      }
      return { ok: true, order: newOrder };
    },
    [isApiMode, currentUser, buyNowItem, appliedCoupon, hydrateApiCatalog, products, orders, appendActivity]
  );

  // ── Admin Catalog, Category, Order, and User Management ──────────────────
  const getProductById = useCallback(
    (id) => products.find((p) => String(p.id) === String(id)) || null,
    [products]
  );

  const getProductBySlug = useCallback(
    (slug) => products.find((p) => p.slug === slug) || null,
    [products]
  );

  const mainCategories = useMemo(
    () => categories.filter((c) => !c.parentCategory && c.status !== 'inactive'),
    [categories]
  );

  const addProduct = useCallback(
    async (payload) => {
      if (isApiMode) {
        try {
          const created = await productApi.createJson(toBackendProductPayload(payload, categories));
          const adapted = adaptApiProduct(created);
          await hydrateApiCatalog();
          appendActivity('Added product (API)', adapted.name);
          return { ok: true, product: adapted };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not create product.') };
        }
      }

      const name = String(payload?.name || '').trim();
      const slug = String(payload?.slug || '').trim().toLowerCase();
      const brand = String(payload?.brand || '').trim();
      const category = String(payload?.category || '').trim().toLowerCase();
      const price = Number(payload?.price);
      const originalPrice = Number(payload?.originalPrice || price);
      const stock = Number(payload?.stock ?? 0);
      const alertThreshold = Number(payload?.adminLowStockAlert ?? 5);

      if (!name || !slug || !brand || !category) {
        return { ok: false, error: 'Name, slug, brand, and category are required.' };
      }
      if (!Number.isFinite(price) || price <= 0) {
        return { ok: false, error: 'Price must be greater than 0.' };
      }
      if (!Number.isFinite(originalPrice) || originalPrice < price) {
        return { ok: false, error: 'Original price must be greater than or equal to price.' };
      }
      if (!Number.isFinite(stock) || stock < 0) {
        return { ok: false, error: 'Stock quantity cannot be negative.' };
      }
      if (!Number.isFinite(alertThreshold) || alertThreshold < 0) {
        return { ok: false, error: 'Low-stock alert threshold cannot be negative.' };
      }
      if (products.some((p) => p.slug.toLowerCase() === slug || p.id === `prod-${slug}`)) {
        return { ok: false, error: 'A product with this slug already exists.' };
      }

      const discountPercent =
        originalPrice > price
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : 0;
      const thumbnail =
        String(payload?.thumbnail || '').trim() || '/images/products/apple-iphone-15-128gb-1.png';
      const images =
        Array.isArray(payload?.images) && payload.images.length > 0
          ? payload.images.filter(Boolean)
          : [thumbnail];

      const created = {
        id: `prod-${slug}`,
        name,
        slug,
        brand,
        category,
        subcategory: String(payload?.subcategory || category).trim().toLowerCase(),
        price: Math.round(price),
        originalPrice: Math.round(originalPrice),
        discountPercent,
        rating: Math.min(5, Math.max(0, Number(payload?.rating ?? 4.5))),
        reviewCount: Number(payload?.reviewCount ?? 0),
        stock: Math.floor(stock),
        adminLowStockAlert: Math.floor(alertThreshold),
        featured: Boolean(payload?.featured),
        deal: Boolean(payload?.deal),
        dealEndsAt: payload?.deal ? '2026-12-31T23:59:59Z' : null,
        badge: discountPercent > 0 ? `${discountPercent}% OFF` : '',
        description: String(payload?.description || '').trim(),
        specifications: payload?.specifications || {},
        colors: payload?.colors || [],
        storageOptions: payload?.storageOptions || [],
        images,
        thumbnail,
        tags: [name.toLowerCase(), brand.toLowerCase(), category],
        isAvailable: payload?.isAvailable !== false,
        updatedAt: new Date().toISOString(),
      };

      setProducts((prev) => [created, ...prev]);
      appendActivity('Added product', created.name);
      return { ok: true, product: created };
    },
    [isApiMode, categories, hydrateApiCatalog, products, appendActivity]
  );

  const updateProduct = useCallback(
    async (id, updates) => {
      const existing = products.find((p) => String(p.id) === String(id));
      if (!existing) return { ok: false, error: 'Product not found.' };

      if (isApiMode) {
        try {
          const isStockOnly = Object.keys(updates).every((k) =>
            ['stock', 'adminLowStockAlert', 'isAvailable'].includes(k)
          );
          const updated = isStockOnly
            ? await productApi.updateStock(existing.apiId ?? id, {
                ...(updates.stock !== undefined ? { stockQuantity: Math.max(0, Math.floor(Number(updates.stock))) } : {}),
                ...(updates.adminLowStockAlert !== undefined ? { lowStockAlert: Math.max(0, Math.floor(Number(updates.adminLowStockAlert))) } : {}),
                ...(updates.isAvailable !== undefined ? { productAvailable: Boolean(updates.isAvailable) } : {}),
              })
            : await productApi.updateJson(
                existing.apiId ?? id,
                toBackendProductPayload({ ...existing, ...updates }, categories)
              );
          const adapted = adaptApiProduct(updated);
          await hydrateApiCatalog();
          appendActivity('Updated product (API)', adapted.name);
          return { ok: true, product: adapted };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not update product.') };
        }
      }

      const nextName =
        updates.name !== undefined ? String(updates.name).trim() : existing.name;
      const nextSlug =
        updates.slug !== undefined
          ? String(updates.slug).trim().toLowerCase()
          : existing.slug;
      const nextPrice =
        updates.price !== undefined ? Number(updates.price) : existing.price;
      const nextOriginalPrice =
        updates.originalPrice !== undefined
          ? Number(updates.originalPrice)
          : Math.max(existing.originalPrice || nextPrice, nextPrice);
      const nextStock =
        updates.stock !== undefined ? Number(updates.stock) : existing.stock;
      const nextAlert =
        updates.adminLowStockAlert !== undefined
          ? Number(updates.adminLowStockAlert)
          : existing.adminLowStockAlert;

      if (!nextName || !nextSlug) {
        return { ok: false, error: 'Product name and slug are required.' };
      }
      if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
        return { ok: false, error: 'Price must be greater than 0.' };
      }
      if (!Number.isFinite(nextOriginalPrice) || nextOriginalPrice < nextPrice) {
        return { ok: false, error: 'Original price must be greater than or equal to price.' };
      }
      if (!Number.isFinite(nextStock) || nextStock < 0) {
        return { ok: false, error: 'Stock quantity cannot be negative.' };
      }
      if (!Number.isFinite(nextAlert) || nextAlert < 0) {
        return { ok: false, error: 'Alert threshold cannot be negative.' };
      }
      if (
        products.some((p) => p.id !== id && p.slug.toLowerCase() === nextSlug)
      ) {
        return { ok: false, error: 'Another product already uses this slug.' };
      }

      const discountPercent =
        nextOriginalPrice > nextPrice
          ? Math.round(((nextOriginalPrice - nextPrice) / nextOriginalPrice) * 100)
          : 0;

      const updated = {
        ...existing,
        ...updates,
        name: nextName,
        slug: nextSlug,
        price: Math.round(nextPrice),
        originalPrice: Math.round(nextOriginalPrice),
        discountPercent,
        badge: discountPercent > 0 ? `${discountPercent}% OFF` : '',
        stock: Math.floor(nextStock),
        adminLowStockAlert: Math.floor(nextAlert),
        updatedAt: new Date().toISOString(),
      };

      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      appendActivity('Updated product', updated.name);
      return { ok: true, product: updated };
    },
    [isApiMode, products, categories, hydrateApiCatalog, appendActivity]
  );

  const deleteProduct = useCallback(
    async (id) => {
      const target = products.find((p) => String(p.id) === String(id));
      if (!target) return { ok: false, error: 'Product not found.' };

      if (isApiMode) {
        try {
          await productApi.remove(target.apiId ?? id);
          await hydrateApiCatalog();
          appendActivity('Deleted product (API)', target.name);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not delete product.') };
        }
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      appendActivity('Deleted product', target.name);
      return { ok: true };
    },
    [isApiMode, products, hydrateApiCatalog, appendActivity]
  );

  const addCategory = useCallback(
    async (payload) => {
      if (isApiMode) {
        try {
          const created = await categoryApi.create({
            name: String(payload?.name || '').trim(),
            description: String(payload?.description || '').trim(),
            imageUrl: String(payload?.image || '').trim() || undefined,
            active: payload?.status !== 'inactive',
          });
          const adapted = adaptApiCategory(created);
          await hydrateApiCatalog();
          appendActivity('Added category (API)', adapted.name);
          return { ok: true, category: adapted };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not create category.') };
        }
      }

      const name = String(payload?.name || '').trim();
      const slug = String(payload?.slug || '').trim().toLowerCase() || toSlug(name);
      if (!name || !slug) {
        return { ok: false, error: 'Category name and slug are required.' };
      }
      if (
        categories.some(
          (c) =>
            c.name.toLowerCase() === name.toLowerCase() ||
            c.slug.toLowerCase() === slug
        )
      ) {
        return { ok: false, error: 'A category with this name or slug already exists.' };
      }

      const created = {
        id: `cat-${slug}`,
        name,
        slug,
        description: String(payload?.description || '').trim(),
        image: String(payload?.image || '').trim() || '/images/categories/electronics.svg',
        featured: payload?.featured !== false,
        status: payload?.status || 'active',
        ...(payload?.parentCategory ? { parentCategory: payload.parentCategory } : {}),
      };

      setCategories((prev) => [...prev, created]);
      appendActivity('Added category', created.name);
      return { ok: true, category: created };
    },
    [isApiMode, categories, hydrateApiCatalog, appendActivity]
  );

  const updateCategory = useCallback(
    async (id, updates) => {
      const existing = categories.find((c) => String(c.id) === String(id));
      if (!existing) return { ok: false, error: 'Category not found.' };

      if (isApiMode) {
        try {
          const updated = await categoryApi.update(existing.apiId ?? id, {
            name: updates.name !== undefined ? String(updates.name).trim() : existing.name,
            description: updates.description !== undefined ? updates.description : existing.description,
            imageUrl: updates.image !== undefined ? updates.image : existing.image,
            active: (updates.status ?? existing.status) !== 'inactive',
          });
          const adapted = adaptApiCategory(updated);
          await hydrateApiCatalog();
          appendActivity('Updated category (API)', adapted.name);
          return { ok: true, category: adapted };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not update category.') };
        }
      }

      const nextName =
        updates.name !== undefined ? String(updates.name).trim() : existing.name;
      const nextSlug =
        updates.slug !== undefined
          ? String(updates.slug).trim().toLowerCase()
          : existing.slug;
      if (!nextName || !nextSlug) {
        return { ok: false, error: 'Category name and slug are required.' };
      }
      if (
        categories.some(
          (c) =>
            c.id !== id &&
            (c.name.toLowerCase() === nextName.toLowerCase() ||
              c.slug.toLowerCase() === nextSlug)
        )
      ) {
        return { ok: false, error: 'Another category already uses this name or slug.' };
      }

      const updated = {
        ...existing,
        ...updates,
        name: nextName,
        slug: nextSlug,
      };
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));

      if (nextSlug !== existing.slug) {
        setProducts((prev) =>
          prev.map((p) =>
            p.category === existing.slug
              ? { ...p, category: nextSlug }
              : p.subcategory === existing.slug
              ? { ...p, subcategory: nextSlug }
              : p
          )
        );
      }

      appendActivity('Updated category', updated.name);
      return { ok: true, category: updated };
    },
    [isApiMode, categories, hydrateApiCatalog, appendActivity]
  );

  const deleteCategory = useCallback(
    async (id, { reassignToSlug } = {}) => {
      const existing = categories.find((c) => String(c.id) === String(id));
      if (!existing) return { ok: false, error: 'Category not found.' };

      if (isApiMode) {
        try {
          const targetCat = reassignToSlug
            ? categories.find((c) => c.slug === reassignToSlug)
            : null;
          await categoryApi.remove(existing.apiId ?? id, targetCat?.apiId ?? null);
          await hydrateApiCatalog();
          appendActivity('Deleted category (API)', existing.name);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not delete category.') };
        }
      }

      const affected = products.filter(
        (p) => p.category === existing.slug || p.subcategory === existing.slug
      );
      if (affected.length > 0 && !reassignToSlug) {
        return {
          ok: false,
          error: `Category contains ${affected.length} product(s). Select a target category to reassign them.`,
        };
      }

      if (affected.length > 0 && reassignToSlug) {
        setProducts((prev) =>
          prev.map((p) => ({
            ...p,
            category: p.category === existing.slug ? reassignToSlug : p.category,
            subcategory: p.subcategory === existing.slug ? reassignToSlug : p.subcategory,
          }))
        );
      }

      setCategories((prev) => prev.filter((c) => c.id !== id));
      appendActivity('Deleted category', existing.name);
      return { ok: true };
    },
    [isApiMode, categories, hydrateApiCatalog, products, appendActivity]
  );

  const updateOrderStatus = useCallback(
    async (orderId, nextStatus, note = '') => {
      const order = orders.find((o) => String(o.id) === String(orderId));
      if (!order) return { ok: false, error: 'Order not found.' };

      if (isApiMode) {
        try {
          const updated = await adminApi.updateOrderStatus(
            order.apiId ?? orderId,
            toBackendOrderStatus(nextStatus)
          );
          const adapted = adaptApiOrder(updated);
          setOrders((prev) => prev.map((o) => (String(o.id) === String(orderId) ? adapted : o)));
          hydrateApiCatalog().catch(() => {});
          appendActivity('Updated order status (API)', `${adapted.orderNumber} → ${nextStatus}`);
          return { ok: true, order: adapted };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not update order status.') };
        }
      }

      const cur = String(order.status || 'Processing');
      if (cur === nextStatus) {
        return { ok: false, error: `Order is already marked as ${nextStatus}.` };
      }

      const allowedTransitions = {
        Processing: ['Shipped', 'Delivered', 'Cancelled'],
        Shipped: ['Delivered', 'Cancelled'],
        Delivered: [],
        Cancelled: [],
      };
      const allowed = allowedTransitions[cur] || [];
      if (!allowed.includes(nextStatus)) {
        return {
          ok: false,
          error: `Cannot transition order from ${cur} to ${nextStatus}.`,
        };
      }

      const shortDate = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
      });
      const prevSteps = Array.isArray(order.trackingSteps) ? order.trackingSteps : [];
      const updatedSteps = [
        ...prevSteps.map((s) => ({ ...s, current: false })),
        {
          step: note ? `${nextStatus} (${note})` : nextStatus,
          date: shortDate,
          completed: true,
          current: true,
        },
      ];

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: nextStatus, trackingSteps: updatedSteps }
            : o
        )
      );
      appendActivity('Updated order status', `${order.orderNumber} → ${nextStatus}`);
      return { ok: true };
    },
    [isApiMode, orders, hydrateApiCatalog, appendActivity]
  );

  const toggleUserStatus = useCallback(
    async (userId) => {
      const target = allUsers.find((u) => String(u.id) === String(userId));
      if (!target) return { ok: false, error: 'User not found.' };
      if (target.role === 'admin') {
        return { ok: false, error: 'Administrator accounts cannot be deactivated here.' };
      }

      if (isApiMode) {
        const nextActive = target.status === 'disabled';
        try {
          const updated = await adminApi.updateUserStatus(target.apiId ?? userId, nextActive);
          const adapted = adaptApiUser(updated);
          setApiUsers((prev) => prev.map((u) => (String(u.id) === String(userId) ? adapted : u)));
          appendActivity(
            nextActive ? 'Activated user (API)' : 'Deactivated user (API)',
            target.email
          );
          return { ok: true, status: adapted.status };
        } catch (err) {
          return { ok: false, error: extractApiError(err, 'Could not update user status.') };
        }
      }

      const nextStatus = userStatuses[userId] === 'disabled' ? 'active' : 'disabled';
      setUserStatuses((prev) => ({ ...prev, [userId]: nextStatus }));
      appendActivity(
        nextStatus === 'disabled' ? 'Deactivated user' : 'Activated user',
        target.email
      );
      return { ok: true, status: nextStatus };
    },
    [isApiMode, allUsers, userStatuses, appendActivity]
  );

  const recordRecentlyViewed = useCallback((productId) => {
    if (!productId) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 8);
    });
  }, []);

  const addRecentSearch = useCallback((term) => {
    const clean = String(term || '').trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter((t) => t.toLowerCase() !== clean.toLowerCase());
      return [clean, ...filtered].slice(0, 5);
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, []);

  const value = useMemo(
    () => ({
      // Data source mode
      dataSource,
      isApiMode,
      apiStatus,
      apiError,
      clearApiError,
      switchDataSource,
      retryApiConnection,
      adminDashboardStats,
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
      authenticateUser,
      register,
      logout,
      updateProfile,
      changeMockPassword,
      notificationPrefs,
      updateNotificationPrefs,
      activityLog,
      // Catalog & Admin Management
      products,
      categories,
      mainCategories,
      getProductById,
      getProductBySlug,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      updateOrderStatus,
      toggleUserStatus,
      recentlyViewed,
      recordRecentlyViewed,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      // Coupon, Addresses, Orders
      appliedCoupon,
      setAppliedCoupon,
      addresses,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      orders,
      lastOrder,
      placeMockOrder,
      buyNowItem,
      setBuyNowItem,
    }),
    [
      dataSource,
      isApiMode,
      apiStatus,
      apiError,
      clearApiError,
      switchDataSource,
      retryApiConnection,
      adminDashboardStats,
      cart,
      cartCount,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      wishlist,
      wishlistCount,
      toggleWishlist,
      isInWishlist,
      darkMode,
      toggleDarkMode,
      currentUser,
      allUsers,
      login,
      authenticateUser,
      register,
      logout,
      updateProfile,
      changeMockPassword,
      notificationPrefs,
      updateNotificationPrefs,
      activityLog,
      products,
      categories,
      mainCategories,
      getProductById,
      getProductBySlug,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      updateOrderStatus,
      toggleUserStatus,
      recentlyViewed,
      recordRecentlyViewed,
      recentSearches,
      addRecentSearch,
      clearRecentSearches,
      appliedCoupon,
      addresses,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      orders,
      lastOrder,
      placeMockOrder,
      buyNowItem,
    ]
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
