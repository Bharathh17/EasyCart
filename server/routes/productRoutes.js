const express = require('express');
const router = express.Router();
const { seedData } = require('../db');

// Get categories
router.get('/categories', (req, res) => {
  res.json({ success: true, categories: seedData.categories });
});

// Get products (with filter/search)
router.get('/', (req, res) => {
  const { category_id, search, diabetic_only, lang = 'en' } = req.query;
  let products = [...seedData.products];

  if (category_id) {
    products = products.filter(p => p.category_id === parseInt(category_id));
  }

  if (diabetic_only === 'true') {
    products = products.filter(p => p.is_diabetic_friendly);
  }

  if (search) {
    const q = search.toLowerCase().trim();
    products = products.filter(p => 
      p.name_en.toLowerCase().includes(q) ||
      p.name_te.toLowerCase().includes(q) ||
      p.name_hi.toLowerCase().includes(q) ||
      p.description_en.toLowerCase().includes(q)
    );
  }

  res.json({ success: true, count: products.length, products });
});

// Get product by ID
router.get('/:id', (req, res) => {
  const product = seedData.products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }
  res.json({ success: true, product });
});

// Image Search API Simulation
router.post('/image-search', (req, res) => {
  // Simulates AI recognition of uploaded product image
  const randomProduct = seedData.products[Math.floor(Math.random() * seedData.products.length)];
  res.json({
    success: true,
    matchedProduct: randomProduct,
    confidence: 0.96,
    message: `Image matched with ${randomProduct.name_en}`
  });
});

module.exports = router;
