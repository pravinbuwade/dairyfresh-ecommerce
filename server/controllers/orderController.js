const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

const crypto = require('crypto');
const fallbackCommerce = require('../data/fallbackCommerce');
exports.createOrder = async (req, res) => {
  if (!process.env.MONGODB_URI) {
    const address = req.body.address;
    if (!address?.fullName || !address?.phone || !address?.street || !address?.city || !address?.state || !address?.pinCode) {
      return res.status(400).json({ message: 'Complete delivery address is required' });
    }
    const result = fallbackCommerce.createOrder(req.user._id, address);
    if (result.error) return res.status(result.status).json({ message: result.error });
    return res.status(201).json(result);
  }
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || !cart.items.length) return res.status(400).json({ message: 'Cart is empty' });
  const address = req.body.address;
  if (!address?.fullName || !address?.phone || !address?.street || !address?.city || !address?.state || !address?.pinCode) {
    return res.status(400).json({ message: 'Complete delivery address is required' });
  }
  let subtotal = 0;
  const items = [];
  for (const item of cart.items) {
    const product = await Product.findOne({ _id: item.product._id, isActive: true });
    if (!product || product.stock < item.quantity) return res.status(400).json({ message: `${item.product?.name || 'Product'} has insufficient stock` });
    subtotal += product.price * item.quantity;
    items.push({ product: product._id, name: product.name, price: product.price, quantity: item.quantity });
  }
  let discount = 0;
  if (cart.couponCode) {
    const coupon = await Coupon.findOne({ code: cart.couponCode, isActive: true });
    if (coupon && (!coupon.expiresAt || coupon.expiresAt >= new Date()) && subtotal >= coupon.minOrderAmount) {
      discount = coupon.type === 'percentage' ? subtotal * coupon.value / 100 : coupon.value;
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    }
  }
  const deliveryCharge = subtotal >= 500 ? 0 : 40;
  const total = Math.max(subtotal + deliveryCharge - discount, 0);
  const order = await Order.create({
    orderId: `DF${Date.now().toString().slice(-8)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    user: req.user._id, items, address, subtotal, deliveryCharge, discount: Number(discount.toFixed(2)), total,
    paymentMethod: 'COD'
  });
  for (const item of items) await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
  cart.items = [];
  cart.couponCode = undefined;
  await cart.save();
  res.status(201).json({ order });
};
exports.myOrders = async (req, res) => {
  if (!process.env.MONGODB_URI) return res.json({ orders: fallbackCommerce.getOrders(req.user._id) });
  const orders = await Order.find({ user: req.user._id }).populate('items.product', 'name slug images').sort('-createdAt');
  res.json({ orders });
};
exports.getOrder = async (req, res) => {
  if (!process.env.MONGODB_URI) {
    const order = fallbackCommerce.getOrder(req.user._id, req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json({ order });
  }
  const order = await Order.findOne({ orderId: req.params.id, user: req.user._id }).populate('items.product', 'name slug images');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({ order });
};
exports.cancelOrder = async (req, res) => {
  if (!process.env.MONGODB_URI) {
    const result = fallbackCommerce.cancelOrder(req.user._id, req.params.id);
    if (result.error) return res.status(result.status).json({ message: result.error });
    return res.json(result);
  }
  const order = await Order.findOne({ orderId: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (!['Pending', 'Confirmed'].includes(order.status)) return res.status(400).json({ message: 'This order can no longer be cancelled' });
  order.status = 'Cancelled';
  await order.save();
  for (const item of order.items) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
  res.json({ order });
};
