const fallbackCatalog = require('./fallbackCatalog');

const carts = new Map();
const orders = new Map();

const findProduct = id => fallbackCatalog.products.find(product =>
  product._id === id || product.slug === id
);

const getCart = userId => {
  if (!carts.has(userId)) carts.set(userId, { items: [], couponCode: null });
  return carts.get(userId);
};

const getCartResponse = userId => {
  const cart = getCart(userId);
  const items = cart.items
    .map(item => ({
      _id: item._id,
      product: findProduct(item.productId),
      quantity: item.quantity
    }))
    .filter(item => item.product);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  return { items, subtotal, couponCode: cart.couponCode };
};

const addItem = (userId, productId, quantity) => {
  const cart = getCart(userId);
  const product = findProduct(productId);
  if (!product) return { error: 'Product not found', status: 404 };
  if (quantity > product.stock) return { error: 'Insufficient stock', status: 400 };
  const existing = cart.items.find(item => item.productId === productId || item.productId === product._id);
  if (existing) {
    const nextQuantity = existing.quantity + quantity;
    if (nextQuantity > product.stock) return { error: 'Insufficient stock', status: 400 };
    existing.quantity = nextQuantity;
  } else {
    cart.items.push({
      _id: `cart-${userId}-${cart.items.length + 1}-${product._id}`,
      productId: product._id,
      quantity
    });
  }
  return { cart: getCartResponse(userId) };
};

const updateItem = (userId, itemId, quantity) => {
  const cart = getCart(userId);
  const item = cart.items.find(entry => entry._id === itemId);
  if (!item) return { error: 'Cart item not found', status: 404 };
  if (quantity <= 0) {
    cart.items = cart.items.filter(entry => entry._id !== itemId);
  } else {
    const product = findProduct(item.productId);
    if (!product || quantity > product.stock) return { error: 'Insufficient stock', status: 400 };
    item.quantity = quantity;
  }
  return { cart: getCartResponse(userId) };
};

const removeItem = (userId, itemId) => {
  const cart = getCart(userId);
  cart.items = cart.items.filter(entry => entry._id !== itemId);
  return getCartResponse(userId);
};

const applyCoupon = (userId, code) => {
  if (code !== 'FRESH10') return { error: 'Invalid coupon code', status: 404 };
  const data = getCartResponse(userId);
  if (data.subtotal < 299) return { error: 'Minimum order amount is ₹299', status: 400 };
  const discount = Math.min(data.subtotal * 0.10, 150);
  getCart(userId).couponCode = code;
  return { code, discount: Number(discount.toFixed(2)), subtotal: data.subtotal };
};

const wishlistIds = new Map();

const toggleWishlist = (userId, productId) => {
  const product = findProduct(productId);
  if (!product) return { error: 'Product not found', status: 404 };
  const ids = wishlistIds.get(userId) || [];
  const next = ids.includes(productId) || ids.includes(product._id)
    ? ids.filter(id => id !== productId && id !== product._id)
    : [...ids, product._id];
  wishlistIds.set(userId, next);
  return { wishlist: next };
};

const getWishlist = userId => {
  const ids = wishlistIds.get(userId) || [];
  return ids.map(id => findProduct(id)).filter(Boolean);
};

const createOrder = (userId, address) => {
  const cart = getCartResponse(userId);
  if (!cart.items.length) return { error: 'Cart is empty', status: 400 };
  const subtotal = cart.subtotal;
  const discount = cart.couponCode === 'FRESH10' ? Math.min(subtotal * 0.10, 150) : 0;
  const deliveryCharge = subtotal >= 500 ? 0 : 40;
  const orderId = `DF${Date.now().toString().slice(-8)}${Math.random().toString(16).slice(2, 6).toUpperCase()}`;
  const order = {
    orderId,
    user: userId,
    items: cart.items.map(item => ({
      product: item.product,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity
    })),
    address,
    subtotal,
    deliveryCharge,
    discount: Number(discount.toFixed(2)),
    total: Number(Math.max(subtotal + deliveryCharge - discount, 0).toFixed(2)),
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  if (!orders.has(userId)) orders.set(userId, []);
  orders.get(userId).push(order);
  getCart(userId).items = [];
  getCart(userId).couponCode = null;
  return { order };
};

const getOrders = userId => (orders.get(userId) || []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

const getOrder = (userId, orderId) => getOrders(userId).find(order => order.orderId === orderId);

const cancelOrder = (userId, orderId) => {
  const order = getOrder(userId, orderId);
  if (!order) return { error: 'Order not found', status: 404 };
  if (!['Pending', 'Confirmed'].includes(order.status)) return { error: 'This order can no longer be cancelled', status: 400 };
  order.status = 'Cancelled';
  return { order };
};

module.exports = {
  getCartResponse,
  addItem,
  updateItem,
  removeItem,
  applyCoupon,
  toggleWishlist,
  getWishlist,
  createOrder,
  getOrders,
  getOrder,
  cancelOrder
};
