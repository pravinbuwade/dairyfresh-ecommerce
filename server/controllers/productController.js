const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const fallback = require('../data/fallbackCatalog');

const fallbackResponse = (req) => {
  const limit = Math.min(parseInt(req.query.limit) || 12, 48);
  let products = [...fallback.products];
  if (req.query.category) products = products.filter(product => product.category.slug === req.query.category);
  if (req.query.search) {
    const search = req.query.search.toLowerCase();
    products = products.filter(product => `${product.name} ${product.category.name}`.toLowerCase().includes(search));
  }
  if (req.query.sort === 'popularity') products.sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller) || b.reviewCount - a.reviewCount);
  if (req.query.sort === 'newest') products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const paged = products.slice(0, limit);
  return { products: paged, pagination: { page: 1, pages: 1, total: products.length, limit } };
};

exports.listProducts = async (req, res) => {
  if (!process.env.MONGODB_URI) return res.json(fallbackResponse(req));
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
  if (!process.env.MONGODB_URI) {
    const product = fallback.products.find(item => item._id === req.params.id || item.slug === req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json({ product, reviews: [] });
  }
  const lookup = /^[0-9a-fA-F]{24}$/.test(req.params.id)
    ? { _id: req.params.id }
    : { slug: req.params.id };
  const product = await Product.findOne({ ...lookup, isActive: true }).populate('category', 'name slug');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const reviews = await Review.find({ product: product._id }).populate('user', 'name').sort('-createdAt');
  res.json({ product, reviews });
};
exports.relatedProducts = async (req, res) => {
  if (!process.env.MONGODB_URI) {
    const product = fallback.products.find(item => item._id === req.params.id || item.slug === req.params.id);
    const products = product
      ? fallback.products.filter(item => item.category.slug === product.category.slug && item._id !== product._id).slice(0, 4)
      : [];
    return res.json({ products });
  }
  const lookup = /^[0-9a-fA-F]{24}$/.test(req.params.id)
    ? { _id: req.params.id }
    : { slug: req.params.id };
  const product = await Product.findOne(lookup);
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
  if (!process.env.MONGODB_URI) return res.json({ categories: fallback.categories });
  res.json({ categories: await Category.find({ isActive: true }).sort('name') });
};
