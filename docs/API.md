# EasyCart REST API Specification

All REST endpoints return standard JSON responses with HTTP status codes.

---

## 1. Authentication & Preferences

### POST `/api/auth/login`
Logs in or creates a senior customer or caregiver user.

**Request:**
```json
{
  "phone": "9876543210",
  "role": "customer"
}
```

**Response:**
```json
{
  "success": true,
  "token": "easycart_token_1_1722518400000",
  "user": {
    "id": 1,
    "name": "Savitri Amma",
    "phone": "9876543210",
    "preferred_language": "te"
  }
}
```

---

## 2. Voice & AI Processing

### POST `/api/ai/parse-voice`
Parses spoken commands into UI actions or product selections.

**Request:**
```json
{
  "speechText": "I want 2 kg tomatoes",
  "language": "en"
}
```

**Response:**
```json
{
  "success": true,
  "result": {
    "type": "ADD_TO_CART",
    "confirmationMessage": "You selected 2 kg of Fresh Tomatoes. Is that correct?",
    "targetProduct": {
      "id": 1,
      "name_en": "Fresh Tomatoes",
      "price": 35.00
    }
  }
}
```

### POST `/api/ai/suggest-list`
Generates curated AI packs (1-week groceries, diabetic-friendly, budget planner).

**Request:**
```json
{
  "promptType": "diabetic_friendly"
}
```

---

## 3. Products & Categories

### GET `/api/products/categories`
Returns all product category cards with localized names.

### GET `/api/products`
Retrieves products with optional parameters: `category_id`, `search`, `diabetic_only`.

---

## 4. Orders & Reordering

### POST `/api/orders`
Places a new order with elderly partner delivery options.

**Request:**
```json
{
  "userId": 1,
  "totalAmount": 102.00,
  "paymentMethod": "COD",
  "elderlyWaitLonger": true,
  "elderlyHelpUnpack": true,
  "elderlyReadAloud": true,
  "items": [
    { "product_name": "Fresh Tomatoes", "quantity": 2, "unit_price": 35.00 }
  ]
}
```

### POST `/api/orders/reorder/:id`
1-tap quick reorder of previous purchases.
