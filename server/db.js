let Pool = null;
let pool = null;
let isPostgresAvailable = false;

try {
  const pg = require('pg');
  Pool = pg.Pool;
} catch (e) {
  // pg driver not installed, running in zero-dependency standalone mode
}

// Comprehensive Daily Required Groceries Dataset
const seedData = {
  users: [
    {
      id: 1,
      name: "Savitri Amma",
      phone: "9876543210",
      role: "customer",
      preferred_language: "te",
      font_size: "xlarge",
      simple_mode: true,
      high_contrast: false,
      voice_speed: 0.8,
      address: "Plot 42, Jubilee Hills, Hyderabad",
      emergency_contact_name: "Ramesh (Son)",
      emergency_contact_phone: "9988776655"
    },
    {
      id: 2,
      name: "Ramesh Kumar",
      phone: "9988776655",
      role: "family",
      preferred_language: "en",
      address: "Cyber Towers, Hitech City, Hyderabad"
    }
  ],
  categories: [
    { id: 1, name_en: "Vegetables", name_te: "కూరగాయలు", name_hi: "सब्जियां", icon: "🥦", color: "#e8f5e9" },
    { id: 2, name_en: "Fruits", name_te: "పండ్లు", name_hi: "फल", icon: "🍎", color: "#fff3e0" },
    { id: 3, name_en: "Milk & Dairy", name_te: "పాలు & పెరుగు", name_hi: "दूध और डेयरी", icon: "🥛", color: "#e3f2fd" },
    { id: 4, name_en: "Bakery", name_te: "రొట్టెలు & బిస్కెట్లు", name_hi: "बेकरी और बिस्किट", icon: "🍞", color: "#fff8e1" },
    { id: 5, name_en: "Medicines", name_te: "మందులు", name_hi: "दवाइयां", icon: "💊", color: "#ffebee" },
    { id: 6, name_en: "Groceries & Pulses", name_te: "కిరాణా & పప్పుధాన్యాలు", name_hi: "किराना और दालें", icon: "🌾", color: "#f3e5f5" },
    { id: 7, name_en: "Snacks", name_te: "స్నాక్స్", name_hi: "స్నాక్స్", icon: "🍪", color: "#efebe9" },
    { id: 8, name_en: "Household Essentials", name_te: "ఇంటి అవసరాలు", name_hi: "घरेलू सामान", icon: "🧹", color: "#e0f2f1" }
  ],
  products: [
    // 🥦 Category 1: Vegetables
    {
      id: 1, category_id: 1,
      name_en: "Fresh Red Tomatoes", name_te: "తాజా ఎర్రటి టమోటాలు", name_hi: "ताजा लाल टमाटर",
      price: 35.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80",
      description_en: "Farm fresh juicy red tomatoes.", description_te: "పొలం నుండి తాజా ఎర్రటి టమోటాలు.", description_hi: "खेत से ताजे लाल टमाटर।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 2, category_id: 1,
      name_en: "Fresh Potatoes (Aloo)", name_te: "బంగాళాదుంపలు", name_hi: "आलू",
      price: 30.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80",
      description_en: "Cleaned quality potatoes.", description_te: "తాజా బంగాళాదుంపలు.", description_hi: "ताजे आलू।",
      is_diabetic_friendly: false, in_stock: true
    },
    {
      id: 3, category_id: 1,
      name_en: "Red Onions (Pyaaz)", name_te: "ఉల్లిపాయలు", name_hi: "प्याज",
      price: 40.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&q=80",
      description_en: "Crisp red onions essential for everyday cooking.", description_te: "మంచి నాణ్యత గల ఉల్లిపాయలు.", description_hi: "ताजा लाल प्याज।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 4, category_id: 1,
      name_en: "Green Spinach (Palak)", name_te: "తాజా పాలకూర", name_hi: "ताजा पालक",
      price: 25.00, unit: "1 bunch",
      image_url: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80",
      description_en: "Organic fresh spinach, highly nutritious.", description_te: "పోషకాలతో కూడిన తాజా పాలకూర.", description_hi: "जैविक ताजा पालक।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 5, category_id: 1,
      name_en: "Lady Finger (Bhendi)", name_te: "బెండకాయలు", name_hi: "भिंडी",
      price: 45.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1628773822503-930a84358682?w=400&q=80",
      description_en: "Tender fresh okra / bhendi.", description_te: "లేత బెండకాయలు.", description_hi: "ताजी मुलायम भिंडी।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 6, category_id: 1,
      name_en: "Brinjal (Vankaya / Baingan)", name_te: "వంకాయలు", name_hi: "बैंगन",
      price: 35.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&q=80",
      description_en: "Fresh purple brinjal for curry.", description_te: "తాజా వంకాయలు.", description_hi: "ताजा बैंगन।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 7, category_id: 1,
      name_en: "Fresh Carrots", name_te: "క్యారెట్లు", name_hi: "गाजर",
      price: 50.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1598170845058-12ef4a457939?w=400&q=80",
      description_en: "Sweet crunchy carrots rich in Vitamin A.", description_te: "తీపి క్యారెట్లు.", description_hi: "मीठी ताजी गाजर।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 8, category_id: 1,
      name_en: "Green Chillies & Ginger Pack", name_te: "పచ్చిమిర్చి & అల్లం ప్యాక్", name_hi: "हरी मिर्च और अदरक",
      price: 30.00, unit: "250 g",
      image_url: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400&q=80",
      description_en: "Spicy chillies & fresh ginger combo.", description_te: "పచ్చిమిర్చి మరియు అల్లం ప్యాక్.", description_hi: "हरी मिर्च और अदरक।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 33, category_id: 1,
      name_en: "Fresh Green Peas (Matar)", name_te: "పచ్చి బఠానీలు", name_hi: "ताजा हरे मटर",
      price: 40.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=400&q=80",
      description_en: "Sweet farm fresh green peas.", description_te: "తీపి పచ్చి బఠానీలు.", description_hi: "मीठे ताजे हरे मटर।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 34, category_id: 1,
      name_en: "Fresh Cauliflower (Gobi)", name_te: "కాలీఫ్లవర్", name_hi: "फूलगोभी",
      price: 35.00, unit: "1 pc",
      image_url: "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400&q=80",
      description_en: "Crisp white whole cauliflower florets.", description_te: "తాజా కాలీఫ్లవర్.", description_hi: "ताजा फूलगोभी।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 35, category_id: 1,
      name_en: "Green Capsicum (Simla Mirch)", name_te: "బెంగళూరు మిర్చి", name_hi: "शिमला मिर्च",
      price: 40.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80",
      description_en: "Fresh green bell peppers.", description_te: "తాజా బెంగళూరు మిర్చి.", description_hi: "ताजा शिमला मिर्च।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 36, category_id: 1,
      name_en: "Coriander & Mint Pack", name_te: "కొత్తిమీర & పుదీనా", name_hi: "हरा धनिया और पुदीना",
      price: 20.00, unit: "1 bunch",
      image_url: "https://images.unsplash.com/photo-1608797178974-15b35a6405bb?w=400&q=80",
      description_en: "Fresh aromatic green herbs combo.", description_te: "తాజా కొత్తిమీర మరియు పుదీనా.", description_hi: "ताजा हरा धनिया व पुदीना।",
      is_diabetic_friendly: true, in_stock: true
    },

    // 🍎 Category 2: Fruits
    {
      id: 9, category_id: 2,
      name_en: "Sweet Bananas (Kela)", name_te: "తీపి అరటిపండ్లు", name_hi: "मीठे केले",
      price: 50.00, unit: "1 dozen",
      image_url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80",
      description_en: "Ripe golden bananas.", description_te: "తీపి అరటి పండ్లు.", description_hi: "పకే ముయే మీఠే కేలే।",
      is_diabetic_friendly: false, in_stock: true
    },
    {
      id: 10, category_id: 2,
      name_en: "Kashmiri Red Apples", name_te: "యాపిల్ పండ్లు", name_hi: "लाल सेब",
      price: 180.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&q=80",
      description_en: "Crisp sweet red Kashmir apples.", description_te: "రుచికరమైన ఎర్రటి యాపిల్స్.", description_hi: "मीठे लाल सेब।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 11, category_id: 2,
      name_en: "Juicy Oranges (Santra)", name_te: "కమలా పండ్లు", name_hi: "संतरे",
      price: 90.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1547514701-42782101795e?w=400&q=80",
      description_en: "Vitamin C rich fresh oranges.", description_te: "విటమిన్ సి నిండిన కమలా పండ్లు.", description_hi: "ताजे रसीले संतरे।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 12, category_id: 2,
      name_en: "Fresh Papaya", name_te: "బొప్పాయి పండు", name_hi: "पपीता",
      price: 60.00, unit: "1 pc (1.2 kg)",
      image_url: "https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=400&q=80",
      description_en: "Sweet ripe papaya great for digestion.", description_te: "జీర్ణక్రియకు మంచి బొప్పాయి పండు.", description_hi: "पाचन के लिए उत्तम पपीता।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 37, category_id: 2,
      name_en: "Sweet Pomegranate (Anar)", name_te: "దానిమ్మ పండ్లు", name_hi: "अनार",
      price: 160.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&q=80",
      description_en: "Rich ruby red pomegranate seeds.", description_te: "ఆరోగ్యకరమైన దానిమ్మ పండ్లు.", description_hi: "ताजा अनार।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 38, category_id: 2,
      name_en: "Green Guava (Amrood)", name_te: "జామ పండ్లు", name_hi: "अमरूद",
      price: 60.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1536511154848-c1b690196886?w=400&q=80",
      description_en: "Crisp guava high in dietary fiber.", description_te: "తీపి జామ పండ్లు.", description_hi: "ताजा अमरूद।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 39, category_id: 2,
      name_en: "Sweet Muskmelon (Kharbuja)", name_te: "కర్బూజ పండు", name_hi: "खरबूजा",
      price: 50.00, unit: "1 pc (1 kg)",
      image_url: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80",
      description_en: "Hydrating sweet summer muskmelon.", description_te: "కర్బూజ పండు.", description_hi: "मीठा खरबूजा।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 40, category_id: 2,
      name_en: "Fresh Green Grapes (Angoor)", name_te: "ద్రాక్ష పండ్లు", name_hi: "अंगूर",
      price: 80.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1596368708380-502c597e2d93?w=400&q=80",
      description_en: "Seedless juicy green grapes.", description_te: "తీపి ద్రాక్ష పండ్లు.", description_hi: "ताजे हरे अंगूर।",
      is_diabetic_friendly: true, in_stock: true
    },

    // 🥛 Category 3: Milk & Dairy
    {
      id: 13, category_id: 3,
      name_en: "Pure Cow Milk", name_te: "మేలైన ఆవు పాలు", name_hi: "शुद्ध गाय का दूध",
      price: 34.00, unit: "500 ml",
      image_url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80",
      description_en: "Pasteurized fresh cow milk.", description_te: "తాజా ఆవు పాలు.", description_hi: "शुद्ध गाय का दूध।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 14, category_id: 3,
      name_en: "Fresh Curd / Dahi", name_te: "తాజా గడ్డ పెరుగు", name_hi: "ताजा गाढ़ा दही",
      price: 42.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80",
      description_en: "Thick creamy probiotic curd.", description_te: "చిక్కటి తాజా పెరుగు.", description_hi: "गाढ़ा ताजा दही।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 15, category_id: 3,
      name_en: "Fresh Malai Paneer", name_te: "తాజా పనీర్", name_hi: "ताजा मलाई पनीर",
      price: 110.00, unit: "200 g",
      image_url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80",
      description_en: "Soft high-protein cottage cheese.", description_te: "మెత్తటి తాజా పనీర్.", description_hi: "नरम ताजा मलाई पनीर।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 16, category_id: 3,
      name_en: "Pure Desi Cow Ghee", name_te: "స్వచ్ఛమైన ఆవు నెయ్యి", name_hi: "शुद्ध देसी गाय का घी",
      price: 320.00, unit: "500 ml",
      image_url: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80",
      description_en: "Aromatic pure desi ghee.", description_te: "కమ్మని స్వచ్ఛమైన నెయ్యి.", description_hi: "सुगंधित शुद्ध देसी घी।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 41, category_id: 3,
      name_en: "Fresh Salted Butter", name_te: "తాజా వెన్న", name_hi: "ताजा मक्खन",
      price: 55.00, unit: "100 g",
      image_url: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80",
      description_en: "Rich creamy table butter.", description_te: "కమ్మని వెన్న.", description_hi: "ताजा टेबल मक्खन।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 42, category_id: 3,
      name_en: "Spiced Masala Buttermilk (Majjiga)", name_te: "మసాలా మజ్జిగ", name_hi: "मसाला छाछ",
      price: 20.00, unit: "500 ml",
      image_url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80",
      description_en: "Cooling spiced digestive buttermilk.", description_te: "చల్లని మసాలా మజ్జిగ.", description_hi: "ठंडी मसाला छाछ।",
      is_diabetic_friendly: true, in_stock: true
    },

    // 🍞 Category 4: Bakery & Biscuits
    {
      id: 17, category_id: 4,
      name_en: "100% Whole Wheat Bread", name_te: "గోధుమ రొట్టె (Bread)", name_hi: "होल व्हीट ब्रेड",
      price: 50.00, unit: "400 g",
      image_url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80",
      description_en: "Fiber-rich wheat bread loaf.", description_te: "గోధుమ రొట్టె.", description_hi: "स्वास्थ्यवर्धक ब्रेड।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 18, category_id: 4,
      name_en: "Marie Gold Sugar-Free Biscuits", name_te: "మేరీ గోల్డ్ బిస్కెట్లు", name_hi: "मारी गोल्ड बिस्किट",
      price: 35.00, unit: "250 g",
      image_url: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80",
      description_en: "Crispy tea biscuit safe for seniors.", description_te: "టీ బిస్కెట్లు.", description_hi: "चाय के लिए मारी बिस्किट।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 45, category_id: 4,
      name_en: "Multi-Grain Digestive Rusks", name_te: "రస్క్ బిస్కెట్లు", name_hi: "सूजी रस्क",
      price: 45.00, unit: "300 g",
      image_url: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80",
      description_en: "Crunchy tea dunking rusks.", description_te: "టీ రస్కులు.", description_hi: "चाय के रस्क।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 46, category_id: 4,
      name_en: "Sugar-Free Oats Cookies", name_te: "ఓట్స్ కుకీస్", name_hi: "शुगर फ्री ओट्स कुकीज़",
      price: 65.00, unit: "200 g",
      image_url: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80",
      description_en: "Healthy oats cookies for elders.", description_te: "ఆరోగ్యకరమైన ఓట్స్ బిస్కెట్లు.", description_hi: "हेल्दी ओट्स बिस्किट।",
      is_diabetic_friendly: true, in_stock: true
    },

    // 💊 Category 5: Medicines & Senior Health
    {
      id: 19, category_id: 5,
      name_en: "BP & Heart Multivitamin Tablet", name_te: "బిపి & గుండె ఆరోగ్య మాత్రలు", name_hi: "बीपी और हृदय मल्टीविटामिन",
      price: 160.00, unit: "1 strip (10 tabs)",
      image_url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80",
      description_en: "Daily elder health supplement.", description_te: "వృద్ధుల ఆరోగ్య రక్షణ మాత్రలు.", description_hi: "बुजुर्गों के लिए हेल्थ टैबलेट।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 20, category_id: 5,
      name_en: "Ayurvedic Joint Pain Relief Balm", name_te: "కీళ్ల నప్పుల లేపనం (Balm)", name_hi: "जोड़ों के दर्द का बाम",
      price: 95.00, unit: "50 g jar",
      image_url: "https://images.unsplash.com/photo-1608248597261-865774a2b25a?w=400&q=80",
      description_en: "Fast relief herbal balm for knees & back.", description_te: "మోకాళ్ల నొప్పుల నివారణ బామ్.", description_hi: "दर्द निवारक बाम।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 48, category_id: 5,
      name_en: "Sugar Free Sweetener Drops", name_te: "షుగర్ ఫ్రీ డ్రాప్స్", name_hi: "शुगर फ्री ड्रॉप्स",
      price: 110.00, unit: "100 drops",
      image_url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80",
      description_en: "Diabetic friendly tea & coffee sweetener.", description_te: "చక్కెర లేని స్వీట్నర్ డ్రాప్స్.", description_hi: "शुगर फ्री लिक्विड।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 49, category_id: 5,
      name_en: "Chyawanprash Immunity Booster", name_te: "చ్యవన్ ప్రాష్", name_hi: "च्यवनप्राश",
      price: 210.00, unit: "500 g jar",
      image_url: "https://images.unsplash.com/photo-1608248597261-865774a2b25a?w=400&q=80",
      description_en: "Traditional herbal immunity tonic for seniors.", description_te: "ఆరోగ్యకరమైన చ్యవన్ ప్రాష్.", description_hi: "इम्युनिटी बूस्टर च्यवनप्राश।",
      is_diabetic_friendly: true, in_stock: true
    },

    // 🌾 Category 6: Groceries & Pulses (Pantry Essentials)
    {
      id: 21, category_id: 6,
      name_en: "Sona Masoori Rice (Aged)", name_te: "పాత సోనా మసూరి బియ్యం", name_hi: "पुराना सोना मसूरी चावल",
      price: 330.00, unit: "5 kg bag",
      image_url: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80",
      description_en: "Light & easy to digest daily rice.", description_te: "సులువుగా జీర్ణమయ్యే మంచి బియ్యం.", description_hi: "सुपाच्य पुराना चावल।",
      is_diabetic_friendly: false, in_stock: true
    },
    {
      id: 22, category_id: 6,
      name_en: "100% Whole Wheat Chakki Atta", name_te: "స్వచ్ఛమైన గోధుమ పిండి", name_hi: "100% चक्की गेहूं का आटा",
      price: 245.00, unit: "5 kg bag",
      image_url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80",
      description_en: "Soft rotis whole wheat flour.", description_te: "మెత్తని రొట్టెల గోధుమ పిండి.", description_hi: "मुलायम रोटी के लिए आटा।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 23, category_id: 6,
      name_en: "Yellow Toor Dal (Kandi Pappu)", name_te: "కందిపప్పు", name_hi: "अरहर / तूर दाल",
      price: 85.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1585992629288-80126317026d?w=400&q=80",
      description_en: "High protein unpolished toor dal.", description_te: "నాణ్యమైన కందిపప్పు.", description_hi: "शुद्ध अरहर दाल।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 24, category_id: 6,
      name_en: "Moong Dal (Pesara Pappu)", name_te: "పెసరపప్పు", name_hi: "मूंग दाल",
      price: 75.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1585992629288-80126317026d?w=400&q=80",
      description_en: "Easy to digest split yellow moong.", description_te: "సులువుగా అరిగే పెసరపప్పు.", description_hi: "हल्की सुपाच्य मूंग दाल।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 25, category_id: 6,
      name_en: "Refined Sunflower Cooking Oil", name_te: "సన్ ఫ్లవర్ వంట నూనె", name_hi: "रिफाइंड सनफ्लावर कुकिंग ऑयल",
      price: 135.00, unit: "1 Litre pouch",
      image_url: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80",
      description_en: "Heart-healthy light cooking oil.", description_te: "ఆరోగ్యకరమైన వంట నూనె.", description_hi: "लाइट सनफ्लावर ऑयल।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 26, category_id: 6,
      name_en: "Iodized Crystal Sea Salt", name_te: "అయోడిన్ ఉప్పు", name_hi: "आयोडीन युक्त नमक",
      price: 25.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1518110168401-f2841ee59280?w=400&q=80",
      description_en: "Pure iodized cooking salt.", description_te: "అయోడిజ్డ్ వంట ఉప్పు.", description_hi: "शुद्ध आयोडीन नमक।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 27, category_id: 6,
      name_en: "Pure Refined Sugar / Jaggery", name_te: "చక్కెర / బెల్లం", name_hi: "चीनी / गुड़",
      price: 48.00, unit: "1 kg",
      image_url: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=80",
      description_en: "Sweetening essential.", description_te: "చక్కెర లేదా బెల్లం.", description_hi: "चीनी / शुद्ध गुड़।",
      is_diabetic_friendly: false, in_stock: true
    },
    {
      id: 28, category_id: 6,
      name_en: "Strong Assam Tea Powder", name_te: "టీ పొడి", name_hi: "चाय पत्ती",
      price: 120.00, unit: "250 g pack",
      image_url: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&q=80",
      description_en: "Aromatic morning chai tea powder.", description_te: "ఉదయపు కమ్మని టీ పొడి.", description_hi: "कड़क चाय पत्ती।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 51, category_id: 6,
      name_en: "Chana Dal (Senaga Pappu)", name_te: "శనగపప్పు", name_hi: "चना दाल",
      price: 65.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1585992629288-80126317026d?w=400&q=80",
      description_en: "High protein Bengal gram dal.", description_te: "శనగపప్పు.", description_hi: "शुद्ध चना दाल।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 52, category_id: 6,
      name_en: "Urad Dal Whole (Minapappu)", name_te: "మినపప్పు", name_hi: "उड़द दाल",
      price: 80.00, unit: "500 g",
      image_url: "https://images.unsplash.com/photo-1585992629288-80126317026d?w=400&q=80",
      description_en: "Essential for idli & dosa batter.", description_te: "ఇడ్లీ దోస మినపప్పు.", description_hi: "इडली डोसा के लिए उड़द।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 53, category_id: 6,
      name_en: "Cumin Seeds (Jeera)", name_te: "జీలకర్ర", name_hi: "जीरा",
      price: 50.00, unit: "100 g",
      image_url: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80",
      description_en: "Aromatic digestive cumin seeds.", description_te: "జీర్ణక్రియకు మంచి జీలకర్ర.", description_hi: "सुगंधित जीरा।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 54, category_id: 6,
      name_en: "Turmeric Powder (Pasupu / Haldi)", name_te: "పసుపు పొడి", name_hi: "हल्दी पाउडर",
      price: 45.00, unit: "200 g",
      image_url: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&q=80",
      description_en: "Pure antiseptic turmeric powder.", description_te: "స్వచ్ఛమైన పసుపు పొడి.", description_hi: "शुद्ध हल्दी पाउडर।",
      is_diabetic_friendly: true, in_stock: true
    },

    // 🍪 Category 7: Snacks
    {
      id: 29, category_id: 7,
      name_en: "South Masala Murukku / Janthikalu", name_te: "జంతికలు / మురుకులు", name_hi: "मसाला मुरुकु",
      price: 60.00, unit: "200 g pack",
      image_url: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&q=80",
      description_en: "Crunchy traditional tea snack.", description_te: "కరకరలాడే జంతికలు.", description_hi: "पारंपरिक नमकीन।",
      is_diabetic_friendly: false, in_stock: true
    },
    {
      id: 30, category_id: 7,
      name_en: "Roasted Salted Chana", name_te: "వేయించిన శనగలు", name_hi: "भ भुना चना",
      price: 55.00, unit: "250 g pack",
      image_url: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&q=80",
      description_en: "Healthy protein snack for elders.", description_te: "ఆరోగ్యకరమైన వేయించిన శనగలు.", description_hi: "हेल्दी भुना चना।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 55, category_id: 7,
      name_en: "Roasted Almonds & Cashews", name_te: "జీడిపప్పు & బాదం", name_hi: "काजू बादाम मिक्स",
      price: 180.00, unit: "200 g pack",
      image_url: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&q=80",
      description_en: "Nutritious dry fruits combo.", description_te: "జీడిపప్పు బాదం ప్యాక్.", description_hi: "ड्राई फ्रूट्स मिक्स।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 56, category_id: 7,
      name_en: "Baked Wheat Oats Khakhra", name_te: "ఓట్స్ ఖాఖ్రా", name_hi: "ओट्स खाखरा",
      price: 45.00, unit: "200 g pack",
      image_url: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&q=80",
      description_en: "Crispy low oil roasted snack.", description_te: "కరకరలాడే ఖాఖ్రా.", description_hi: "रोस्टेड खाखरा।",
      is_diabetic_friendly: true, in_stock: true
    },

    // 🧹 Category 8: Household Essentials
    {
      id: 31, category_id: 8,
      name_en: "Dishwash Bar & Scrub", name_te: "పాత్రలు తోమే సబ్బు", name_hi: "बर्तन धोने की साबुन",
      price: 30.00, unit: "300 g pack",
      image_url: "https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=400&q=80",
      description_en: "Lemon grease removal bar.", description_te: "పాత్రలు తోమే సబ్బు.", description_hi: "बर्तन सफाई साबुन।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 32, category_id: 8,
      name_en: "Dettol Antiseptic Bathing Soap", name_te: "డెట్టాల్ స్నానపు సబ్బు", name_hi: "डेटॉल नहाने का साबुन",
      price: 45.00, unit: "125 g",
      image_url: "https://images.unsplash.com/photo-1607006482172-8d76d498c81c?w=400&q=80",
      description_en: "Germ protection bathing soap.", description_te: "రక్షణ ఇచ్చే స్నానపు సబ్బు.", description_hi: "डेटॉल साबुन।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 58, category_id: 8,
      name_en: "Neem Floor Cleaner Liquid", name_te: "ఫ్లోర్ క్లీనర్", name_hi: "फर्श फिनाइल",
      price: 95.00, unit: "1 Litre bottle",
      image_url: "https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=400&q=80",
      description_en: "Disinfectant fragrance floor cleaner.", description_te: "ఇంటిని శుభ్రపరిచే ఫ్లోర్ క్లీనర్.", description_hi: "फिनाइल लिक्विड।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 59, category_id: 8,
      name_en: "Soft Toilet Tissue Rolls", name_te: "టిష్యూ పేపర్లు", name_hi: "टॉयलेट रोल",
      price: 85.00, unit: "4 rolls pack",
      image_url: "https://images.unsplash.com/photo-1584556812952-905ffd0c611a?w=400&q=80",
      description_en: "Soft 2-ply bathroom tissue rolls.", description_te: "మెత్తని టిష్యూ పేపర్లు.", description_hi: "टॉयलेट रोल।",
      is_diabetic_friendly: true, in_stock: true
    },
    {
      id: 60, category_id: 8,
      name_en: "Mosquito Repellent Liquid", name_te: "దోమల నివారణ లిక్విడ్", name_hi: "मच्छर लिक्विड",
      price: 75.00, unit: "1 refill",
      image_url: "https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=400&q=80",
      description_en: "Effective mosquito protection refill.", description_te: "దోమల నివారణ లిక్విడ్.", description_hi: "मच्छर भगाने वाला ऑलआउट।",
      is_diabetic_friendly: true, in_stock: true
    }
  ],
  orders: [
    {
      id: 1001,
      user_id: 1,
      user_name: "Savitri Amma",
      total_amount: 102.00,
      status: "Out for Delivery",
      payment_method: "COD",
      payment_status: "Pending",
      delivery_address: "Plot 42, Jubilee Hills, Hyderabad",
      elderly_wait_longer: true,
      elderly_help_unpack: true,
      elderly_read_aloud: true,
      items: [
        { product_name: "Fresh Red Tomatoes", quantity: 2, unit_price: 35.00 },
        { product_name: "Pure Cow Milk", quantity: 1, unit_price: 32.00 }
      ],
      created_at: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  reminders: [
    {
      id: 1,
      user_id: 1,
      title_en: "Milk refill due today",
      title_te: "ఈరోజు పాలు ఆర్డర్ చేయాలి",
      title_hi: "आज दूध ऑर्डर करना है",
      status: "Pending"
    },
    {
      id: 2,
      user_id: 1,
      title_en: "BP Medicine restock needed in 2 days",
      title_te: "2 రోజుల్లో BP మందులు తీస్కోవాలి",
      title_hi: "2 दिनों में बीपी की दवा लें",
      status: "Pending"
    }
  ]
};

try {
  pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'easycart',
    password: process.env.DB_PASSWORD || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432')
  });
} catch (e) {
  console.log("PostgreSQL driver initialized in fallback mode.");
}

module.exports = {
  seedData,
  query: async (text, params) => {
    if (pool && isPostgresAvailable) {
      return pool.query(text, params);
    }
    return { rows: [] };
  }
};
