const router = require('express').Router();
const Category = require('../models/Category');
router.get('/', async (req, res) => res.json({ categories: await Category.find({ isActive: true }).sort('name') }));
router.get('/:slug', async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true });
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json({ category });
});
module.exports = router;
