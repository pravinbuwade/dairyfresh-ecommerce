const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const Contact = require('../models/Contact');

exports.stats = async (req, res) => {
  const [products, customers, orders, sales] = await Promise.all([
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }])
  ]);
  res.json({ stats: { products, customers, orders, sales: sales[0]?.total || 0 } });
};
exports.createProduct = async (req, res) => res.status(201).json({ product: await Product.create(req.body) });
exports.updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ product });
};
exports.deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product archived' });
};
exports.customers = async (req, res) => res.json({ customers: await User.find({ role: 'customer' }).select('-password').sort('-createdAt') });
exports.orders = async (req, res) => res.json({ orders: await Order.find().populate('user', 'name email').sort('-createdAt') });
exports.updateOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const allowed = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid order status' });
  order.status = req.body.status;
  await order.save();
  res.json({ order });
};
exports.categories = async (req, res) => {
  if (req.method === 'POST') return res.status(201).json({ category: await Category.create(req.body) });
  res.json({ categories: await Category.find().sort('name') });
};
exports.coupons = async (req, res) => {
  if (req.method === 'POST') return res.status(201).json({ coupon: await Coupon.create(req.body) });
  res.json({ coupons: await Coupon.find().sort('-createdAt') });
};
exports.contacts = async (req, res) => res.json({ contacts: await Contact.find().sort('-createdAt') });
