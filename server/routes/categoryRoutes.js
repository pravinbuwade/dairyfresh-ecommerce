const router = require('express').Router();
const Category = require('../models/Category');
const fallback = require('../data/fallbackCatalog');
router.get('/', async (req, res) => {
  if (!process.env.MONGODB_URI) return res.json({ categories: fallback.categories });
  res.json({ categories: await Category.find({ isActive: true }).sort('name') });
});
router.get('/:slug', async (req, res) => {
  if (!process.env.MONGODB_URI) {
    const category = fallback.categories.find(item => item.slug === req.params.slug);
    return category ? res.json({ category }) : res.status(404).json({ message: 'Category not found' });
  }
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json({ category });
});
module.exports = router;
