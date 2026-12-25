// orders.js
const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getSellerOrders, getOrder, updateOrderStatus, getAllOrders } = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/seller', protect, authorize('farmer', 'seed_seller', 'supplier', 'admin'), getSellerOrders);
router.get('/all', protect, authorize('admin'), getAllOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;
