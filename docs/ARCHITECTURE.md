# EasyCart - Architecture & Design Specifications

EasyCart is built specifically for senior citizens and users with low digital literacy. This document outlines the architectural diagrams, database entity relationship diagram, user flow, and system sequence diagrams.

---

## 1. System Architecture Diagram

```mermaid
graph TD
    User["Senior Citizen User"] -->|Touch / Voice| WebApp["EasyCart Mobile Web PWA App"]
    WebApp -->|Voice Audio / Text| VoiceParser["Voice Intent Parser Engine (EN/TE/HI)"]
    WebApp -->|REST HTTP / JSON| Server["Express Node.js Backend"]
    Server -->|SQL Queries| DB[(PostgreSQL Database)]
    Server -->|Recommendations| AIModule["AI Shopping & Budget Planner"]
    Server -->|OCR Recognition| OCRService["OCR Handwritten List Engine"]
    FamilyUser["Family Member / Caregiver"] -->|Remote Link| WebApp
    DeliveryRider["Elderly Partner Rider"] -->|Assistance Alerts| WebApp
```

---

## 2. Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    USERS ||--o{ SHOPPING_LISTS : saves
    USERS ||--o{ FAMILY_LINKS : links
    CATEGORIES ||--|{ PRODUCTS : contains
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : ordered_in
    USERS ||--o{ REMINDERS : triggers

    USERS {
        int id PK
        string name
        string phone
        string preferred_language
        string font_size
        boolean simple_mode
        boolean high_contrast
    }

    PRODUCTS {
        int id PK
        int category_id FK
        string name_en
        string name_te
        string name_hi
        decimal price
        string unit
        boolean is_diabetic_friendly
    }

    ORDERS {
        int id PK
        int user_id FK
        decimal total_amount
        string status
        string payment_method
        boolean elderly_wait_longer
        boolean elderly_help_unpack
        boolean elderly_read_aloud
    }
```

---

## 3. Senior User Flow Diagram

```mermaid
flowchart TD
    Start([Open App]) --> LangSelect{First Launch?}
    LangSelect -->|Yes| ChooseLang[Choose Language: EN / TE / HI]
    ChooseLang --> Home[Accessible Home Screen]
    LangSelect -->|No| Home

    Home --> Choice{Choose Ordering Method}
    Choice -->|Tap Mic| VoiceOrder[Speak Order e.g., '2 kg tomatoes']
    Choice -->|AI Button| AISuggest[Select 1-Week / Diabetic Pack]
    Choice -->|Scan Note| OCRScan[Upload Handwritten List Photo]
    Choice -->|1-Tap Reorder| QuickReorder[Re-order Last Purchases]

    VoiceOrder --> TTSConfirm[TTS Audio Readback Confirmation]
    TTSConfirm --> YesNo{Is order correct?}
    YesNo -->|Yes| Cart[Review Cart & Delivery Instructions]
    YesNo -->|No| VoiceOrder

    AISuggest --> Cart
    OCRScan --> Cart
    QuickReorder --> Track[Track Delivery Live]

    Cart --> Checkout[Confirm COD / UPI]
    Checkout --> Track
```

---

## 4. Sequence Diagram (Voice Order Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Senior as Senior User
    participant App as PWA Frontend
    participant Voice as Web Speech API
    participant Server as Express Backend
    participant TTS as Speech Synthesis Engine

    Senior->>App: Taps Large Microphone Card
    App->>Voice: Start Speech Recognition (te-IN / hi-IN / en-IN)
    Senior->>Voice: "పాలు కావాలి" (I want milk)
    Voice->>App: Speech Text ("పాలు కావాలి")
    App->>Server: POST /api/ai/parse-voice { speechText, language: "te" }
    Server-->>App: { type: "ADD_TO_CART", product: "Pure Cow Milk", confirmMsg: "మీరు పాలు ఎంచుకున్నారు. ఇది సరైనదేనా?" }
    App->>TTS: Speak confirmMsg in Telugu
    TTS-->>Senior: Audio Readback Confirmation
    Senior->>App: Taps "అవును, ఆర్డర్ చేయి" (Yes)
    App->>Server: POST /api/orders
    Server-->>App: Order Confirmed
```
