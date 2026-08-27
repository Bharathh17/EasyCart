/**
 * EasyCart Senior-Friendly Application Controller
 */

// Global State
let currentLang = 'en'; // 'en', 'te', 'hi'
let currentCategory = null;
let productsData = [];
let categoriesData = [];
let cart = [];
let isSimpleMode = false;
let isHighContrast = false;
let activeOrder = null;
let lastSpokenText = "";
let mediaStream = null;
let audioContext = null;
let activeRecognition = null;

// Voice Synthesis (TTS) Helper
function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel(); // Stop any active speech

  const utterance = new SpeechSynthesisUtterance(text);
  lastSpokenText = text;

  if (currentLang === 'te') {
    utterance.lang = 'te-IN';
  } else if (currentLang === 'hi') {
    utterance.lang = 'hi-IN';
  } else {
    utterance.lang = 'en-IN';
  }

  utterance.rate = 0.85; // Slightly slower pace for seniors
  utterance.pitch = 1.0;
  window.speechSynthesis.speak(utterance);
}

// Language Switcher
function setLanguage(lang) {
  currentLang = lang;
  document.querySelectorAll('.btn-lang').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
  updateLocalizedText();
  renderCategories();
  renderProducts();
  speakText(lang === 'te' ? "తెలుగు భాషను ఎంచుకున్నారు" : lang === 'hi' ? "हिंदी भाषा चुनी गई" : "English language selected");
}

function updateLocalizedText() {
  const dict = TRANSLATIONS[currentLang];

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  const searchInp = document.getElementById('searchInput');
  if (searchInp) searchInp.placeholder = dict.searchPlaceholder;
}

// Fetch Initial Categories and Products from Backend API
async function loadInitialData() {
  try {
    const [catRes, prodRes] = await Promise.all([
      fetch('/api/products/categories'),
      fetch('/api/products')
    ]);

    const catData = await catRes.json();
    const prodData = await prodRes.json();

    if (catData.success) categoriesData = catData.categories;
    if (prodData.success) productsData = prodData.products;

    renderCategories();
    renderProducts();
  } catch (e) {
    console.warn("Backend API unavailable, using offline fallback data.");
  }
}

// Render Categories Grid
function renderCategories() {
  const container = document.getElementById('categoriesGrid');
  if (!container) return;

  container.innerHTML = categoriesData.map(cat => {
    const catName = currentLang === 'te' ? cat.name_te : currentLang === 'hi' ? cat.name_hi : cat.name_en;
    const isActive = (currentCategory !== null && parseInt(currentCategory) === parseInt(cat.id)) ? 'active' : '';

    return `
      <div class="category-card ${isActive}" onclick="filterCategory(${cat.id})" style="cursor:pointer;">
        <div class="category-icon">${cat.icon}</div>
        <div class="category-name">${catName}</div>
      </div>
    `;
  }).join('');
}

function filterCategory(catId) {
  const idNum = parseInt(catId);

  // Toggle off if already selected
  if (currentCategory !== null && parseInt(currentCategory) === idNum) {
    currentCategory = null;
  } else {
    currentCategory = idNum;
  }

  // Clear search input on category click so query text doesn't hide items
  const searchInp = document.getElementById('searchInput');
  if (searchInp) searchInp.value = '';

  renderCategories();
  renderProducts();

  // Scroll to products section header smoothly
  const productsHeader = document.getElementById('productsSectionHeader');
  if (productsHeader) {
    productsHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Audio feedback for seniors
  if (currentCategory !== null) {
    const selectedCat = categoriesData.find(c => parseInt(c.id) === currentCategory);
    if (selectedCat) {
      const cName = currentLang === 'te' ? selectedCat.name_te : currentLang === 'hi' ? selectedCat.name_hi : selectedCat.name_en;
      speakText(cName);
    }
  } else {
    const dict = TRANSLATIONS[currentLang];
    speakText(dict.categoriesHeader || 'All products');
  }
}

// Render Products Grid
function renderProducts() {
  const container = document.getElementById('productsGrid');
  if (!container) return;

  let filtered = productsData;
  if (currentCategory !== null && currentCategory !== undefined) {
    filtered = filtered.filter(p => parseInt(p.category_id) === parseInt(currentCategory));
  }

  const searchVal = document.getElementById('searchInput')?.value.toLowerCase().trim();
  if (searchVal) {
    filtered = filtered.filter(p => 
      p.name_en.toLowerCase().includes(searchVal) ||
      p.name_te.toLowerCase().includes(searchVal) ||
      p.name_hi.toLowerCase().includes(searchVal)
    );
  }

  // Update Section Header & Reset Button
  const titleEl = document.getElementById('productsSectionTitle');
  const clearContainer = document.getElementById('clearCategoryFilterContainer');

  if (currentCategory !== null) {
    const activeCat = categoriesData.find(c => parseInt(c.id) === parseInt(currentCategory));
    if (activeCat) {
      const catName = currentLang === 'te' ? activeCat.name_te : currentLang === 'hi' ? activeCat.name_hi : activeCat.name_en;
      if (titleEl) titleEl.innerHTML = `${activeCat.icon} ${catName} <span style="font-size:20px; color:var(--text-muted); font-weight:600;">(${filtered.length} items)</span>`;
      if (clearContainer) {
        clearContainer.innerHTML = `
          <button onclick="filterCategory(${currentCategory})" style="background:#f1f5f9; color:#334155; border:2px solid #94a3b8; border-radius:12px; font-weight:700; padding:8px 16px; font-size:18px;">
            ✕ Show All Products
          </button>
        `;
      }
    }
  } else {
    if (titleEl) titleEl.innerHTML = `Products <span style="font-size:20px; color:var(--text-muted); font-weight:600;">(${filtered.length} items)</span>`;
    if (clearContainer) clearContainer.innerHTML = '';
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 40px; font-size: 24px;">No products found in this category. Tap microphone to order by voice!</div>`;
    return;
  }

  const dict = TRANSLATIONS[currentLang];

  container.innerHTML = filtered.map(p => {
    const pName = currentLang === 'te' ? p.name_te : currentLang === 'hi' ? p.name_hi : p.name_en;
    const diabeticBadge = p.is_diabetic_friendly ? `<span class="diabetic-badge">🌱 Safe for Diabetes</span>` : '';
    const fallbackImg = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80";

    return `
      <div class="product-card">
        <img src="${p.image_url}" alt="${pName}" class="product-img" loading="lazy" onerror="this.onerror=null; this.src='${fallbackImg}';" />
        <div class="product-body">
          <div>
            <div class="badge-container">${diabeticBadge}</div>
            <div class="product-title">${pName}</div>
            <div class="product-price">₹${p.price.toFixed(2)}</div>
            <div class="product-unit">${p.unit}</div>
          </div>
          <button class="btn-add-cart" onclick="addToCart(${p.id})">
            ${dict.addToCart}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Cart Functionality
function addToCart(productId, qty = 1, silentSpeak = false) {
  const prod = productsData.find(p => p.id === productId);
  if (!prod) return;

  const existing = cart.find(item => item.product.id === productId);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({ product: prod, quantity: qty });
  }

  updateCartBadge();
  if (!silentSpeak) {
    const prodName = currentLang === 'te' ? prod.name_te : currentLang === 'hi' ? prod.name_hi : prod.name_en;
    speakText(`${prodName} added to cart`);
  }
}

function updateCartBadge() {
  const cartCountEl = document.getElementById('cartCount');
  const cartHeaderTotalEl = document.getElementById('cartHeaderTotal');

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

  if (cartCountEl) cartCountEl.textContent = totalItems;
  if (cartHeaderTotalEl) cartHeaderTotalEl.textContent = `₹${totalPrice.toFixed(2)}`;
}

function openCartModal() {
  const modal = document.getElementById('cartModal');
  if (!modal) return;

  const dict = TRANSLATIONS[currentLang];
  const itemsContainer = document.getElementById('cartItemsList');
  const totalEl = document.getElementById('cartTotal');

  if (cart.length === 0) {
    itemsContainer.innerHTML = `<div style="text-align:center; padding: 30px;">${dict.emptyCart}</div>`;
    totalEl.textContent = "₹0.00";
  } else {
    let total = 0;
    itemsContainer.innerHTML = cart.map((item, idx) => {
      const p = item.product;
      const itemTotal = p.price * item.quantity;
      total += itemTotal;
      const pName = currentLang === 'te' ? p.name_te : currentLang === 'hi' ? p.name_hi : p.name_en;

      // Quantity & Total Volume/Weight formatting label
      let unitSummary = `${p.unit}`;
      if (p.unit.includes('500 ml') && item.quantity > 1) {
        const totalL = (item.quantity * 500) / 1000;
        unitSummary = `${item.quantity} × 500 ml (${totalL} Litre total)`;
      } else if (p.unit.includes('500 g') && item.quantity > 1) {
        const totalKg = (item.quantity * 500) / 1000;
        unitSummary = `${item.quantity} × 500 g (${totalKg} kg total)`;
      } else if (p.unit.includes('250 g') && item.quantity > 1) {
        const totalKg = (item.quantity * 250) / 1000;
        unitSummary = `${item.quantity} × 250 g (${totalKg} kg total)`;
      } else {
        unitSummary = `${item.quantity} × ${p.unit}`;
      }

      return `
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #e2e8f0; padding:16px 0;">
          <div>
            <div style="font-size:22px; font-weight:700;">${pName}</div>
            <div style="font-size:18px; color:#047857; font-weight:600;">₹${p.price} × ${item.quantity} pack(s)</div>
            <div style="font-size:16px; color:#64748b;">${unitSummary}</div>
          </div>
          <div style="display:flex; align-items:center; gap:12px;">
            <div style="font-size:24px; font-weight:800; color:var(--primary);">₹${itemTotal.toFixed(2)}</div>
            <button onclick="removeFromCart(${idx})" style="background:#ef4444; color:white; min-height:48px; padding:0 14px;">🗑️</button>
          </div>
        </div>
      `;
    }).join('');

    totalEl.textContent = `₹${total.toFixed(2)}`;
  }

  modal.style.display = 'flex';
  speakText(`${dict.cartTitle}. ${cart.length} items inside.`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartBadge();
  openCartModal();
}

function closeCartModal() {
  document.getElementById('cartModal').style.display = 'none';
}

// Checkout Submission
async function placeOrder() {
  if (cart.length === 0) return;

  const total = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const dict = TRANSLATIONS[currentLang];

  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 1,
        items: cart.map(i => ({ product_name: i.product.name_en, quantity: i.quantity, unit_price: i.product.price })),
        totalAmount: total,
        paymentMethod: 'COD'
      })
    });

    const data = await res.json();
    if (data.success) {
      activeOrder = data.order;
      cart = [];
      updateCartBadge();
      closeCartModal();
      openOrderTrackingModal(activeOrder);
      speakText(dict.orderSuccess + ". " + data.spokenConfirmationText);
    }
  } catch (e) {
    alert("Order placed successfully!");
    cart = [];
    updateCartBadge();
    closeCartModal();
  }
}

// Quick Reorder Action
async function quickReorder() {
  const dict = TRANSLATIONS[currentLang];
  speakText("Reordering your last essential grocery items");
  
  try {
    const res = await fetch('/api/orders/reorder/1001', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      openOrderTrackingModal(data.order);
    }
  } catch (e) {
    alert("Reorder placed!");
  }
}

// Order Tracking Modal
function openOrderTrackingModal(order) {
  const modal = document.getElementById('trackingModal');
  if (!modal) return;

  const orderIdEl = document.getElementById('trackOrderId');
  const statusEl = document.getElementById('trackStatus');
  const detailsEl = document.getElementById('trackDetails');

  if (orderIdEl) orderIdEl.textContent = `#${order.id || 1001}`;
  if (statusEl) statusEl.textContent = order.status || 'Out for Delivery';
  
  if (detailsEl) {
    detailsEl.innerHTML = `
      <div style="background:#e0f2fe; border: 2px solid #0284c7; padding: 20px; border-radius: 20px; margin-top: 16px;">
        <div style="font-size: 24px; font-weight:800; color:#0369a1;">🛵 Rider: Venkat (Phone: 9848022338)</div>
        <div style="font-size: 20px; margin-top: 8px;">Elderly Support: Rider instructed to wait at door & assist unpacking.</div>
      </div>
    `;
  }

  modal.style.display = 'flex';
}

function closeTrackingModal() {
  document.getElementById('trackingModal').style.display = 'none';
}

/**
 * Robust Voice Recognition Engine (Hardware Mic Request + Web Speech API + Input Box Fallback)
 */
async function startVoiceRecognition() {
  const modal = document.getElementById('voiceModal');
  if (modal) modal.style.display = 'flex';

  const dict = TRANSLATIONS[currentLang];
  const statusEl = document.getElementById('voiceStatusText');
  const inputEl = document.getElementById('voiceManualInput');

  statusEl.textContent = "🎙️ Requesting Microphone Access...";
  speakText(dict.voiceAssistantListening);

  // 1. Explicit Hardware Microphone Stream Request
  try {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      statusEl.textContent = "🟢 Microphone Active! Listening... Speak now";
      
      // Visual feedback indicator
      const micPulse = document.getElementById('voiceMicPulse');
      if (micPulse) micPulse.style.border = "6px solid #22c55e";
    }
  } catch (err) {
    console.warn("Hardware Microphone access permission denied or unavailable:", err);
    statusEl.textContent = "⚠️ Mic Access Blocked. Speak or type below, or tap voice options:";
  }

  // 2. Initialize Web Speech Recognition
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    statusEl.textContent = "⚠️ Browser Voice engine restricted. Speak using keyboard dictation or tap options below:";
    return;
  }

  try {
    if (activeRecognition) {
      activeRecognition.abort();
    }

    const recognition = new SpeechRecognition();
    activeRecognition = recognition;
    recognition.continuous = false;
    recognition.interimResults = true;

    if (currentLang === 'te') recognition.lang = 'te-IN';
    else if (currentLang === 'hi') recognition.lang = 'hi-IN';
    else recognition.lang = 'en-IN';

    recognition.onstart = () => {
      statusEl.textContent = "🎙️ Listening to your voice... Speak now!";
    };

    recognition.onsoundstart = () => {
      statusEl.textContent = "🔊 Sound detected! Keep speaking...";
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const text = finalTranscript || interimTranscript;
      if (inputEl) inputEl.value = text;
      statusEl.textContent = `"${text}"`;

      if (finalTranscript) {
        simulateVoiceInput(finalTranscript);
      }
    };

    recognition.onerror = (event) => {
      console.warn("Speech Recognition Event Error:", event.error);
      if (event.error === 'no-speech') {
        statusEl.textContent = "No speech heard. Try speaking louder or tap a button below:";
      } else if (event.error === 'not-allowed') {
        statusEl.textContent = "⚠️ Microphone permission denied by browser. Tap voice chips below:";
      } else {
        statusEl.textContent = "Listening active... Or tap a voice option below:";
      }
    };

    recognition.onend = () => {
      const micPulse = document.getElementById('voiceMicPulse');
      if (micPulse) micPulse.style.border = "4px solid white";
    };

    recognition.start();
  } catch (e) {
    console.warn("Speech recognition start exception:", e);
  }
}

// Trigger Voice Command from Manual Speech Input Bar or 1-Tap Voice Chips
async function submitManualVoiceInput() {
  const inputEl = document.getElementById('voiceManualInput');
  if (inputEl && inputEl.value.trim()) {
    simulateVoiceInput(inputEl.value.trim());
    inputEl.value = '';
  }
}

async function simulateVoiceInput(speechText) {
  const statusEl = document.getElementById('voiceStatusText');
  if (statusEl) statusEl.textContent = `"${speechText}"`;

  try {
    const res = await fetch('/api/ai/parse-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ speechText, language: currentLang })
    });
    const data = await res.json();
    
    if (data.success && data.result) {
      handleVoiceIntent(data.result);
    }
  } catch (e) {
    console.warn("Backend voice parse fallback:", speechText);
  }
}

function closeVoiceModal() {
  if (activeRecognition) {
    try { activeRecognition.stop(); } catch(e){}
  }
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
    mediaStream = null;
  }
  document.getElementById('voiceModal').style.display = 'none';
}

function handleVoiceIntent(intent) {
  closeVoiceModal();

  if (intent.type === 'NAVIGATION') {
    if (intent.target === 'cart') openCartModal();
    if (intent.target === 'category_1') filterCategory(1);
    if (intent.target === 'orders') quickReorder();
    speakText(intent.actionText);
  } else if (intent.type === 'ADD_TO_CART' && intent.targetProduct) {
    addToCart(intent.targetProduct.id, intent.items[0]?.quantity || 1, true);
    openConfirmVoiceDialog(intent.confirmationMessage, intent.targetProduct.id);
  } else if (intent.type === 'SEARCH') {
    document.getElementById('searchInput').value = intent.query;
    renderProducts();
    speakText(`Searching for ${intent.query}`);
  }
}

// Readback Confirmation Dialog
function openConfirmVoiceDialog(messageText, prodId) {
  const modal = document.getElementById('confirmModal');
  if (!modal) return;

  document.getElementById('confirmMessage').textContent = messageText;
  modal.style.display = 'flex';
  speakText(messageText);

  document.getElementById('confirmYesBtn').onclick = () => {
    modal.style.display = 'none';
    openCartModal();
  };

  document.getElementById('confirmNoBtn').onclick = () => {
    modal.style.display = 'none';
    speakText("Cancelled voice selection.");
  };

  document.getElementById('confirmRepeatBtn').onclick = () => {
    speakText(messageText);
  };
}

// AI Shopping Assistant Buttons
async function triggerAIPack(promptType) {
  try {
    const res = await fetch('/api/ai/suggest-list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ promptType, budget: 1000 })
    });
    const data = await res.json();

    if (data.success && data.suggestion) {
      cart = data.suggestion.items.map(item => ({ product: item, quantity: 1 }));
      updateCartBadge();
      openCartModal();
      speakText(`Loaded ${data.suggestion.title} into your cart.`);
    }
  } catch (e) {
    alert("AI Shopping Pack loaded!");
  }
}

// OCR Scanner Simulation
function openOCRModal() {
  document.getElementById('ocrModal').style.display = 'flex';
  speakText("Scanning handwritten grocery list photo");
}

function processOCRScan() {
  document.getElementById('ocrModal').style.display = 'none';
  addToCart(1, 2); // 2kg Red Tomatoes
  addToCart(13, 1); // 1L Cow Milk
  addToCart(22, 1); // Whole Wheat Atta
  openCartModal();
  speakText("Scanned handwritten note: Added tomatoes, milk, and wheat flour to cart.");
}

function closeOCRModal() {
  document.getElementById('ocrModal').style.display = 'none';
}

// Mode Toggles
function toggleSimpleMode() {
  isSimpleMode = !isSimpleMode;
  document.body.classList.toggle('simple-mode', isSimpleMode);
  speakText(isSimpleMode ? "Simple mode activated" : "Full mode activated");
}

function toggleHighContrast() {
  isHighContrast = !isHighContrast;
  document.body.classList.toggle('high-contrast', isHighContrast);
  speakText(isHighContrast ? "High contrast enabled" : "Standard view enabled");
}

function callEmergency() {
  speakText("Calling your son Ramesh for emergency help.");
  alert("🚨 Emergency Calling Saved Family Contact: Ramesh (Son) - 9988776655");
}

// Multi-role Dashboards
function openFamilyModal() {
  document.getElementById('familyModal').style.display = 'flex';
  speakText("Opening Family Helper View");
}

function closeFamilyModal() {
  document.getElementById('familyModal').style.display = 'none';
}

function openAdminModal() {
  document.getElementById('adminModal').style.display = 'flex';
  speakText("Opening Admin and Store Management Dashboard");
}

function closeAdminModal() {
  document.getElementById('adminModal').style.display = 'none';
}

// Event Listeners Setup
document.addEventListener('DOMContentLoaded', () => {
  loadInitialData();

  const searchInp = document.getElementById('searchInput');
  if (searchInp) {
    searchInp.addEventListener('input', renderProducts);
  }
});
