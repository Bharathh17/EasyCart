# EasyCart 🛒
### Accessible, Voice-First Grocery & Food Ordering for Senior Citizens

EasyCart is a cross-platform grocery, food, and medicine ordering application inspired by Swiggy, specifically engineered for senior citizens, low-digital-literacy users, rural populations, and people with visual or hearing impairment.

---

## 🌟 Key Features

1. **Voice-First Interaction (English, Telugu, Hindi)**:
   - Floating Microphone available on every screen.
   - Voice orders (e.g., *"I want 2 kg tomatoes"*, *"పాలు పంపు"*, *"टमाटर चाहिए"*).
   - Audio Readback (TTS) confirmation dialogs with Yes / No / Repeat buttons.

2. **Senior-First Accessible UI**:
   - **Extra-Large Fonts** (22px-32px body text).
   - **60px+ Tap Targets** for easy pressing without misclicks.
   - **High Contrast & Dark Mode** toggle.
   - **Simple Mode**: Hides clutter, focusing strictly on Home, Search, Voice Order, Cart, and Orders.

3. **AI Shopping Assistant**:
   - **1-Week Groceries Pack**: Automatically populates essential weekly groceries.
   - **Diabetic-Friendly List**: Filters diabetic-safe items (spinach, milk, wheat flour, multivitamins).
   - **Smart Grocery Budget Planner**: Auto-builds optimal item lists within a ₹1000 limit.

4. **OCR Handwritten List Scanner**:
   - Allows seniors to upload or capture photos of handwritten paper grocery lists and automatically parses them into cart items.

5. **Caregiver & Family Helper Mode**:
   - Children can remotely monitor parent's cart, approve payments, and track live deliveries.

6. **Elderly Partner Delivery Options**:
   - Automatic partner instructions: *"Wait at door (3+ minutes)"*, *"Help unpack groceries"*, *"Read order items aloud on arrival"*.

7. **Multi-Role Interfaces**:
   - Customer Accessible Web/PWA View.
   - Family Helper View.
   - Admin & Store Management Dashboard.
   - Delivery Rider View.

---

## 🚀 Quick Start Guide

### 1. Install & Run Locally

```bash
# Navigate to easy cart folder
cd "easy cart"

# Start application server
npm start
```
Open **`http://localhost:5000`** in your browser!

### 2. Run Automated Test Suite

```bash
npm test
```

### 3. Docker Deployment

```bash
docker-compose up --build
```

---

## 📁 Project Structure

```
easy cart/
├── server/
│   ├── server.js          # Express app entry & routing
│   ├── db.js              # PostgreSQL driver & standalone fallback dataset
│   ├── schema.sql         # Full PostgreSQL database schema
│   ├── aiService.js       # Voice NLP parser, AI Assistant & OCR parser
│   ├── test.js            # Automated test suite
│   └── routes/            # REST API modules (auth, products, orders, ai, admin)
├── public/
│   ├── index.html         # Senior-accessible HTML template
│   ├── styles.css         # Accessible CSS (High Contrast, 60px buttons)
│   ├── app.js             # Client SPA controller, Web Speech API & TTS
│   ├── translations.js    # Multilingual i18n dictionary (EN, TE, HI)
│   └── sw.js              # Service Worker for offline PWA support
├── docs/
│   ├── ARCHITECTURE.md    # Mermaid System, ER, User Flow & Sequence Diagrams
│   ├── API.md             # REST Endpoint Specifications
│   └── TESTING.md         # Automated Test Suite & WCAG AAA Checklist
├── Dockerfile
├── docker-compose.yml
└── package.json
```

---

## 📄 License
MIT License. Built for universal digital inclusion and senior independence.
