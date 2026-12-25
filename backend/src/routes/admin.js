const express = require('express');
const router = express.Router();
const { getDashboardStats, getUsers, updateUser, deleteUser, getPendingProducts, approveProduct, broadcastNotification } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const adminOnly = [protect, authorize('admin')];

router.get('/stats', ...adminOnly, getDashboardStats);
router.get('/users', ...adminOnly, getUsers);
router.put('/users/:id', ...adminOnly, updateUser);
router.delete('/users/:id', ...adminOnly, deleteUser);
router.get('/products/pending', ...adminOnly, getPendingProducts);
router.put('/products/:id/approve', ...adminOnly, approveProduct);
router.post('/notify', ...adminOnly, broadcastNotification);

module.exports = router;
