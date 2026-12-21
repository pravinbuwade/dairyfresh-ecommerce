const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const User = require('../models/User');

const getValidatedCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) return { items: [], subtotal: 0, couponCode: null };
  const validItems = cart.items.filter(i => i.product?.isActive);
  const subtotal = validItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  return { cart, items: validItems, subtotal, couponCode: cart.couponCode };
};
exports.getCart = async (req, res) => {
  const data = await getValidatedCart(req.user._id);
  res.json(data);
};
exports.addItem = async (req, res) => {
  const quantity = Math.max(parseInt(req.body.quantity) || 1, 1);
  const product = await Product.findById(req.body.productId);
  if (!product || !product.isActive) return res.status(404).json({ message: 'Product not found' });
  if (product.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });
  let cart = await Cart.findOne({ user: req.user._id }) || await Cart.create({ user: req.user._id, items: [] });
  const item = cart.items.find(i => i.product.toString() === product._id.toString());
  const nextQuantity = item ? item.quantity + quantity : quantity;
  if (nextQuantity > product.stock) return res.status(400).json({ message: 'Insufficient stock' });
  if (item) item.quantity = nextQuantity;
  else cart.items.push({ product: product._id, quantity });
  await cart.save();
  res.status(201).json(await getValidatedCart(req.user._id));
};
exports.updateItem = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });
  const item = cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Cart item not found' });
  const quantity = parseInt(req.body.quantity);
  if (quantity <= 0) cart.items.pull(item._id);
  else {
    const product = await Product.findById(item.product);
    if (!product || quantity > product.stock) return res.status(400).json({ message: 'Insufficient stock' });
    item.quantity = quantity;
  }
  await cart.save();
  res.json(await getValidatedCart(req.user._id));
};
exports.removeItem = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) { cart.items.pull(req.params.itemId); await cart.save(); }
  res.json(await getValidatedCart(req.user._id));
};
exports.applyCoupon = async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const coupon = await Coupon.findOne({ code, isActive: true });
  if (!coupon) return res.status(404).json({ message: 'Invalid coupon code' });
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return res.status(400).json({ message: 'Coupon has expired' });
  const data = await getValidatedCart(req.user._id);
  if (data.subtotal < coupon.minOrderAmount) return res.status(400).json({ message: `Minimum order amount is ₹${coupon.minOrderAmount}` });
  let discount = coupon.type === 'percentage' ? data.subtotal * coupon.value / 100 : coupon.value;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) { cart.couponCode = code; await cart.save(); }
  res.json({ code, discount: Number(discount.toFixed(2)), subtotal: data.subtotal });
};
exports.toggleWishlist = async (req, res) => {
  const user = await User.findById(req.user._id);
  const id = req.params.productId;
  if (!await Product.exists({ _id: id })) return res.status(404).json({ message: 'Product not found' });
  const exists = user.wishlist.some(p => p.toString() === id);
  if (exists) user.wishlist.pull(id); else user.wishlist.push(id);
  await user.save();
  res.json({ wishlist: user.wishlist });
};
exports.getWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist');
  res.json({ wishlist: user.wishlist });
};
