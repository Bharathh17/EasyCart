const express = require('express');
const router = express.Router();
const { seedData } = require('../db');

// Get reminders
router.get('/reminders', (req, res) => {
  res.json({ success: true, reminders: seedData.reminders });
});

// Dismiss / complete reminder
router.post('/reminders/:id/complete', (req, res) => {
  const remId = parseInt(req.params.id);
  const reminder = seedData.reminders.find(r => r.id === remId);
  if (reminder) {
    reminder.status = "Completed";
  }
  res.json({ success: true, reminder });
});

// Emergency Contact Endpoint
router.get('/emergency', (req, res) => {
  const user = seedData.users[0];
  res.json({
    success: true,
    familyContact: {
      name: user.emergency_contact_name,
      phone: user.emergency_contact_phone,
      relation: "Son"
    },
    customerSupport: {
      name: "EasyCart Senior HelpDesk",
      phone: "1800-EASY-CART",
      tollFree: "1800-327-9227"
    }
  });
});

module.exports = router;
