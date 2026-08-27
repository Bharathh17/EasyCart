const express = require('express');
const router = express.Router();
const { parseVoiceCommand, generateAISuggestion, parseOCRHandwrittenList } = require('../aiService');

// Parse Voice Command
router.post('/parse-voice', (req, res) => {
  const { speechText, language = 'en' } = req.body;
  const result = parseVoiceCommand(speechText, language);
  res.json({ success: true, result });
});

// AI Smart Shopping Assistant (Weekly list, Diabetic pack, ₹1000 Budget list)
router.post('/suggest-list', (req, res) => {
  const { promptType, budget } = req.body;
  const suggestion = generateAISuggestion(promptType, budget);
  res.json({ success: true, suggestion });
});

// OCR Handwritten Grocery List Scanning API
router.post('/ocr-scan', (req, res) => {
  const { rawText = "2kg Tomatoes\n1L Milk\n5kg Rice" } = req.body;
  const detectedProducts = parseOCRHandwrittenList(rawText);
  res.json({
    success: true,
    scannedText: rawText,
    count: detectedProducts.length,
    products: detectedProducts
  });
});

module.exports = router;
