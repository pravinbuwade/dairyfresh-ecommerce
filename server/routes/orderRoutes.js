const router = require('express').Router();
const controller = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
router.use(protect);
router.post('/', controller.createOrder);
router.get('/', controller.myOrders);
router.get('/:id', controller.getOrder);
router.put('/:id/cancel', controller.cancelOrder);
module.exports = router;
