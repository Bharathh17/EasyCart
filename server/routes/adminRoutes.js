const express = require('express');
const router = express.Router();
const { seedData } = require('../db');

// Admin Analytics Overview
router.get('/analytics', (req, res) => {
  const totalOrders = seedData.orders.length;
  const totalRevenue = seedData.orders.reduce((sum, o) => sum + o.total_amount, 0);
  const totalProducts = seedData.products.length;
  const totalUsers = seedData.users.length;

  res.json({
    success: true,
    stats: {
      totalOrders,
      totalRevenue: totalRevenue.toFixed(2),
      totalProducts,
      totalUsers,
      seniorUsersPercentage: "85%",
      voiceOrderPercentage: "64%"
    }
  });
});

// Store Panel: Manage stock and add products
router.post('/store/products', (req, res) => {
  const { name_en, name_te, name_hi, price, unit, category_id, is_diabetic_friendly } = req.body;
  const newProduct = {
    id: seedData.products.length + 1,
    category_id: parseInt(category_id || 1),
    name_en: name_en || "New Item",
    name_te: name_te || name_en,
    name_hi: name_hi || name_en,
    price: parseFloat(price || 50),
    unit: unit || "1 kg",
    image_url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80",
    description_en: "Store added item",
    description_te: "స్టోర్ సరుకు",
    description_hi: "दुकान का सामान",
    is_diabetic_friendly: !!is_diabetic_friendly,
    in_stock: true
  };
  seedData.products.push(newProduct);
  res.status(201).json({ success: true, product: newProduct });
});

// Delivery Partner Panel: Accept order / Update Delivery Status
router.post('/delivery/update-status', (req, res) => {
  const { orderId, status } = req.body;
  const order = seedData.orders.find(o => o.id === parseInt(orderId));
  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  order.status = status;
  res.json({
    success: true,
    message: `Order #${orderId} status updated to ${status}`,
    order
  });
});

module.exports = router;
