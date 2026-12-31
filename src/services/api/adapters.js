import { getApiBaseUrl } from '../../config/dataMode.js';

function resolveBackendImageUrl(url) {
  if (!url) return '/images/products/apple-iphone-15-128gb-1.png';
  if (url.startsWith('/api/')) {
    const origin = getApiBaseUrl().replace(/\/api$/, '');
    return `${origin}${url}`;
  }
  return url;
}

function toSlug(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const BACKEND_STATUS_TO_UI = {
  CONFIRMED: 'Processing',
  PACKED: 'Processing',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

const UI_STATUS_TO_BACKEND = {
  Processing: 'PACKED',
  Confirmed: 'CONFIRMED',
  Packed: 'PACKED',
  Shipped: 'SHIPPED',
  'Out for Delivery': 'OUT_FOR_DELIVERY',
  Delivered: 'DELIVERED',
  Cancelled: 'CANCELLED',
};

export function mapRoleToFrontend(backendRole) {
  return String(backendRole || '').toUpperCase().includes('ADMIN') ? 'admin' : 'customer';
}

export function adaptApiUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    apiId: u.id,
    name: u.fullName || u.name || u.email,
    fullName: u.fullName || u.name || u.email,
    email: u.email,
    phone: u.phone || '',
    role: mapRoleToFrontend(u.role),
    avatar: '/images/users/john-doe.png',
    joinedDate: u.createdAt ? String(u.createdAt).slice(0, 10) : '',
    status: u.active === false ? 'disabled' : 'active',
    ordersCount: Number(u.orderCount ?? 0),
  };
}

export function adaptApiCategory(c) {
  if (!c) return null;
  const slug = c.slug || toSlug(c.name);
  return {
    id: c.id,
    apiId: c.id,
    name: c.name,
    slug,
    description: c.description || '',
    image: c.imageUrl || `/images/categories/${slug}.svg`,
    icon: c.icon || '',
    productCount: Number(c.productCount ?? 0),
    featured: true,
    status: c.active === false ? 'inactive' : 'active',
  };
}

export function adaptApiProduct(p) {
  if (!p) return null;
  const img = resolveBackendImageUrl(p.imageUrl);
  const price = Math.round(Number(p.price ?? 0));
  const originalPrice = Math.round(Number(p.originalPrice ?? price));
  const discountPercent = Number(
    p.discountPercent ?? (originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0)
  );
  const catSlug = toSlug(p.categoryName || 'general');
  return {
    id: String(p.id),
    apiId: p.id,
    name: p.name,
    slug: p.slug || toSlug(p.name),
    brand: p.brand || 'Shopora',
    category: catSlug,
    categoryId: p.categoryId ?? null,
    categoryName: p.categoryName || 'General',
    subcategory: catSlug,
    price,
    originalPrice,
    discountPercent,
    rating: Number(p.rating ?? 0),
    reviewCount: Number(p.reviewCount ?? 0),
    stock: Math.max(0, Number(p.stockQuantity ?? 0)),
    adminLowStockAlert: Number(p.lowStockAlert ?? 5),
    featured: Boolean(p.featured ?? p.isFeatured),
    deal: Boolean(p.deal ?? p.isDeal),
    dealEndsAt: null,
    badge: discountPercent > 0 ? `${discountPercent}% OFF` : '',
    description: p.description || '',
    specifications: {},
    colors: [],
    storageOptions: [],
    images: [img],
    thumbnail: img,
    tags: [String(p.name || '').toLowerCase(), String(p.brand || '').toLowerCase(), catSlug].filter(Boolean),
    isAvailable: p.productAvailable !== false && Number(p.stockQuantity ?? 0) > 0,
  };
}

export function adaptApiCart(cartResponse) {
  const items = Array.isArray(cartResponse?.items) ? cartResponse.items : [];
  return items.map((item) => ({
    cartKey: `api-cart-${item.id}`,
    apiCartItemId: item.id,
    productId: String(item.productId),
    quantity: Number(item.quantity ?? 1),
    selectedColor: item.selectedColor || undefined,
    selectedStorage: item.selectedStorage || undefined,
  }));
}

export function adaptApiAddress(a) {
  if (!a) return null;
  return {
    id: a.id,
    apiId: a.id,
    label: a.addressType || 'Home',
    addressType: a.addressType || 'Home',
    fullName: a.recipientName || '',
    phone: a.phone || '',
    address: a.streetAddress || '',
    city: a.city || '',
    state: a.state || '',
    postalCode: a.postalCode || '',
    country: a.country || 'India',
    isDefault: Boolean(a.default ?? a.isDefault),
  };
}

export function toBackendAddressPayload(addr) {
  return {
    addressType: addr.label || addr.addressType || 'Home',
    recipientName: String(addr.fullName || addr.recipientName || '').trim(),
    phone: String(addr.phone || '').trim(),
    streetAddress: String(addr.address || addr.streetAddress || '').trim(),
    city: String(addr.city || '').trim(),
    state: String(addr.state || '').trim(),
    postalCode: String(addr.postalCode || '').trim(),
    country: addr.country || 'India',
    isDefault: Boolean(addr.isDefault),
  };
}

function buildTrackingSteps(backendStatus, dateLabel) {
  const s = String(backendStatus || 'CONFIRMED').toUpperCase();
  if (s === 'CANCELLED') {
    return [
      { step: 'Confirmed', date: dateLabel, completed: true, current: false },
      { step: 'Cancelled', date: dateLabel, completed: true, current: true },
    ];
  }
  const pipeline = [
    { key: 'CONFIRMED', label: 'Confirmed' },
    { key: 'PACKED', label: 'Packed' },
    { key: 'SHIPPED', label: 'Shipped' },
    { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
    { key: 'DELIVERED', label: 'Delivered' },
  ];
  const currentIdx = Math.max(0, pipeline.findIndex((p) => p.key === s));
  return pipeline.map((p, idx) => ({
    step: p.label,
    date: idx <= currentIdx ? dateLabel : '',
    completed: idx < currentIdx || (s === 'DELIVERED' && idx === currentIdx),
    current: s !== 'DELIVERED' && idx === currentIdx,
  }));
}

export function adaptApiOrder(o) {
  if (!o) return null;
  const orderDate = o.orderDate ? new Date(o.orderDate) : new Date();
  const dateLabel = orderDate.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const shortDate = orderDate.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  const backendStatus = String(o.orderStatus || 'CONFIRMED').toUpperCase();
  const payStatusRaw = String(o.paymentStatus || 'PENDING').toUpperCase();

  return {
    id: String(o.id),
    apiId: o.id,
    orderNumber: o.orderNumber || `#SHO${o.id}`,
    createdAt: o.orderDate || orderDate.toISOString(),
    date: dateLabel,
    status: BACKEND_STATUS_TO_UI[backendStatus] || 'Processing',
    backendStatus,
    subtotal: Number(o.subtotal ?? 0),
    discount: Number(o.discount ?? 0),
    delivery: Number(o.deliveryFee ?? 0),
    total: Number(o.totalAmount ?? 0),
    paymentMethod: o.paymentMethod || 'Mock Payment',
    paymentStatus: payStatusRaw === 'PAID' ? 'paid' : payStatusRaw === 'MOCK_DEMO' ? 'mock_demo' : 'pending',
    deliveryMethod: o.deliveryMethod || 'Standard Delivery',
    userId: o.userId,
    customerEmail: o.userEmail || '',
    customerName: o.userName || '',
    shippingAddress: {
      fullName: o.userName || 'Customer',
      address: o.shippingAddress || '',
      city: '',
      state: '',
      postalCode: '',
      phone: '',
    },
    estimatedDelivery: o.estimatedDeliveryDate
      ? new Date(o.estimatedDeliveryDate).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        })
      : null,
    items: (Array.isArray(o.items) ? o.items : []).map((item) => ({
      productId: item.productId != null ? String(item.productId) : null,
      name: item.productName || 'Product',
      price: Number(item.price ?? 0),
      quantity: Number(item.quantity ?? 1),
      selectedColor: item.selectedVariant || undefined,
      image: resolveBackendImageUrl(item.productImageUrl),
    })),
    trackingSteps: buildTrackingSteps(backendStatus, shortDate),
  };
}

export function toBackendOrderStatus(status) {
  const key = String(status || '').trim();
  return UI_STATUS_TO_BACKEND[key] || key.toUpperCase();
}

export function toBackendProductPayload(payload, categories = []) {
  const categoryInput = String(payload.category || '').toLowerCase();
  const matchedCat = categories.find(
    (c) =>
      String(c.slug).toLowerCase() === categoryInput ||
      String(c.name).toLowerCase() === categoryInput ||
      String(c.id) === String(payload.categoryId || '')
  );
  return {
    name: String(payload.name || '').trim(),
    slug: String(payload.slug || '').trim().toLowerCase() || undefined,
    description: String(payload.description || '').trim(),
    brand: String(payload.brand || '').trim(),
    price: Number(payload.price),
    originalPrice: Number(payload.originalPrice || payload.price),
    categoryId: matchedCat?.apiId ?? (Number.isFinite(Number(payload.categoryId)) ? Number(payload.categoryId) : null),
    categoryName: matchedCat?.name || payload.categoryName || payload.category || undefined,
    stockQuantity: Math.max(0, Math.floor(Number(payload.stock ?? payload.stockQuantity ?? 0))),
    lowStockAlert: Math.max(0, Math.floor(Number(payload.adminLowStockAlert ?? payload.lowStockAlert ?? 5))),
    available: payload.isAvailable !== false,
    productAvailable: payload.isAvailable !== false,
    imageUrl: payload.thumbnail || payload.imageUrl || '/images/products/apple-iphone-15-128gb-1.png',
    featured: Boolean(payload.featured),
    deal: Boolean(payload.deal),
  };
}
