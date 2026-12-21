const router = require('express').Router();
const controller = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
router.get('/', controller.listProducts);
router.get('/categories', controller.listCategories);
router.get('/:id', controller.getProduct);
router.get('/:id/related', controller.relatedProducts);
router.post('/:id/reviews', protect, controller.addReview);
module.exports = router;
