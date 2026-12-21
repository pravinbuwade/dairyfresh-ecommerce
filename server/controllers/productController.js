const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');

exports.listProducts = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 12, 48);
  const filter = { isActive: true };
  if (req.query.category) {
    let category = await Category.findOne({ slug: req.query.category });
    if (!category && /^[0-9a-fA-F]{24}$/.test(req.query.category)) {
      category = await Category.findById(req.query.category);
    }
    if (category) filter.category = category._id;
  }
  if (req.query.search) filter.$text = { $search: req.query.search };
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }
  const sortMap = { priceAsc: { price: 1 }, priceDesc: { price: -1 }, popularity: { bestSeller: -1, reviewCount: -1 }, newest: { createdAt: -1 } };
  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(sortMap[req.query.sort] || { createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter)
  ]);
  res.json({ products, pagination: { page, pages: Math.ceil(total / limit), total, limit } });
};
exports.getProduct = async (req, res) => {
  const product = await Product.findOne({ $or: [{ _id: req.params.id }, { slug: req.params.id }], isActive: true }).populate('category', 'name slug');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const reviews = await Review.find({ product: product._id }).populate('user', 'name').sort('-createdAt');
  res.json({ product, reviews });
};
exports.relatedProducts = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const products = await Product.find({ category: product.category, _id: { $ne: product._id }, isActive: true }).limit(4);
  res.json({ products });
};
exports.addReview = async (req, res) => {
  const { rating, title, comment } = req.body;
  if (!rating || !comment) return res.status(400).json({ message: 'Rating and comment are required' });
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const review = await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    { rating, title, comment }, { upsert: true, new: true, runValidators: true }
  );
  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: '$product', rating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);
  if (stats[0]) {
    product.rating = Number(stats[0].rating.toFixed(1));
    product.reviewCount = stats[0].count;
    await product.save();
  }
  res.status(201).json({ review });
};
exports.listCategories = async (req, res) => {
  res.json({ categories: await Category.find({ isActive: true }).sort('name') });
};
