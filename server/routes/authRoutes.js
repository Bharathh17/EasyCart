const express = require('express');
const router = express.Router();
const { seedData } = require('../db');

// Login or Register user with phone number (OTP simulation)
router.post('/login', (req, res) => {
  const { phone, role = 'customer' } = req.body;
  
  let user = seedData.users.find(u => u.phone === phone);
  if (!user) {
    user = {
      id: seedData.users.length + 1,
      name: role === 'family' ? 'Family Member' : 'Senior Customer',
      phone,
      role,
      preferred_language: 'en',
      font_size: 'large',
      simple_mode: false,
      high_contrast: false,
      voice_speed: 0.9,
      address: 'Hyderabad, India',
      emergency_contact_name: 'Emergency Contact',
      emergency_contact_phone: '9988776655'
    };
    seedData.users.push(user);
  }

  res.json({
    success: true,
    token: `easycart_token_${user.id}_${Date.now()}`,
    user
  });
});

// Update user preferences (Language, Font Size, Simple Mode, High Contrast)
router.put('/preferences/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = seedData.users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  const { preferred_language, font_size, simple_mode, high_contrast, voice_speed, emergency_contact_name, emergency_contact_phone } = req.body;

  if (preferred_language !== undefined) user.preferred_language = preferred_language;
  if (font_size !== undefined) user.font_size = font_size;
  if (simple_mode !== undefined) user.simple_mode = simple_mode;
  if (high_contrast !== undefined) user.high_contrast = high_contrast;
  if (voice_speed !== undefined) user.voice_speed = voice_speed;
  if (emergency_contact_name !== undefined) user.emergency_contact_name = emergency_contact_name;
  if (emergency_contact_phone !== undefined) user.emergency_contact_phone = emergency_contact_phone;

  res.json({ success: true, user });
});

// Family Mode Link check
router.get('/family-link/:parentId', (req, res) => {
  const parentId = parseInt(req.params.parentId);
  const parentUser = seedData.users.find(u => u.id === parentId);
  const pendingOrders = seedData.orders.filter(o => o.user_id === parentId);

  res.json({
    success: true,
    parent: parentUser || seedData.users[0],
    activeOrders: pendingOrders
  });
});

module.exports = router;
