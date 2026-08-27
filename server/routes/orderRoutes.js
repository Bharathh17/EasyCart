const express = require('express');
const router = express.Router();
const { seedData } = require('../db');

// Place new order
router.post('/', (req, res) => {
  const {
    userId = 1,
    items,
    totalAmount,
    paymentMethod = 'COD',
    deliveryAddress = 'Plot 42, Jubilee Hills, Hyderabad',
    elderlyWaitLonger = true,
    elderlyHelpUnpack = true,
    elderlyReadAloud = true
  } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, message: "Cart cannot be empty" });
  }

  const newOrder = {
    id: 1000 + seedData.orders.length + 1,
    user_id: userId,
    user_name: seedData.users.find(u => u.id === userId)?.name || "Senior Customer",
    total_amount: totalAmount,
    status: "Preparing",
    payment_method: paymentMethod,
    payment_status: paymentMethod === 'COD' ? 'Pending' : 'Paid',
    delivery_address: deliveryAddress,
    elderly_wait_longer: elderlyWaitLonger,
    elderly_help_unpack: elderlyHelpUnpack,
    elderly_read_aloud: elderlyReadAloud,
    items,
    created_at: new Date().toISOString()
  };

  seedData.orders.unshift(newOrder);

  res.status(201).json({
    success: true,
    message: "Order placed successfully!",
    order: newOrder,
    spokenConfirmationText: `Order #${newOrder.id} confirmed. Total amount is ₹${totalAmount}. Delivery partner is instructed to wait longer and assist.`
  });
});

// Get user orders
router.get('/', (req, res) => {
  const userId = parseInt(req.query.userId || 1);
  const userOrders = seedData.orders.filter(o => o.user_id === userId);
  res.json({ success: true, count: userOrders.length, orders: userOrders });
});

// Get single order / track
router.get('/:id', (req, res) => {
  const orderId = parseInt(req.params.id);
  const order = seedData.orders.find(o => o.id === orderId);
  
  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  // Simulated live map delivery status step
  const elapsedMinutes = Math.floor((Date.now() - new Date(order.created_at).getTime()) / 60000);
  let currentStatus = "Preparing";
  if (elapsedMinutes > 2) currentStatus = "Packed";
  if (elapsedMinutes > 5) currentStatus = "Out for Delivery";
  if (elapsedMinutes > 15) currentStatus = "Delivered";

  order.status = currentStatus;

  res.json({
    success: true,
    order,
    deliveryPartner: {
      name: "Venkat (Rider)",
      phone: "9848022338",
      vehicle: "TS 09 AB 1234",
      rating: 4.9,
      noteToPartner: "Customer is senior citizen. Please wait 3 minutes after ringing bell and assist unpacking if requested."
    }
  });
});

// 1-Tap Reorder
router.post('/reorder/:id', (req, res) => {
  const oldOrderId = parseInt(req.params.id);
  const oldOrder = seedData.orders.find(o => o.id === oldOrderId);

  if (!oldOrder) {
    return res.status(404).json({ success: false, message: "Previous order not found" });
  }

  const reorder = {
    id: 1000 + seedData.orders.length + 1,
    user_id: oldOrder.user_id,
    user_name: oldOrder.user_name,
    total_amount: oldOrder.total_amount,
    status: "Preparing",
    payment_method: oldOrder.payment_method,
    payment_status: "Pending",
    delivery_address: oldOrder.delivery_address,
    elderly_wait_longer: true,
    elderly_help_unpack: true,
    elderly_read_aloud: true,
    items: [...oldOrder.items],
    created_at: new Date().toISOString()
  };

  seedData.orders.unshift(reorder);

  res.json({
    success: true,
    message: "Reorder placed successfully!",
    order: reorder
  });
});

module.exports = router;
