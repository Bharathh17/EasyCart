const { seedData } = require('./db');

/**
 * Parses package unit string into base numeric values (ml for volume, g for weight)
 */
function parsePackageUnit(unitStr) {
  if (!unitStr) return { type: 'count', valInBase: 1, unitLabel: 'pack' };
  const s = unitStr.toLowerCase().trim();

  // Volume
  if (s.includes('ml')) {
    const num = parseFloat(s.match(/(\d+(\.\d+)?)/)?.[1] || 500);
    return { type: 'volume', valInBase: num, unitLabel: `${num} ml` };
  }
  if (s.includes('litre') || s.includes('liter') || s.includes('ltr') || s.includes(' l')) {
    const num = parseFloat(s.match(/(\d+(\.\d+)?)/)?.[1] || 1);
    return { type: 'volume', valInBase: num * 1000, unitLabel: `${num} L` };
  }

  // Weight
  if (s.includes('kg')) {
    const num = parseFloat(s.match(/(\d+(\.\d+)?)/)?.[1] || 1);
    return { type: 'weight', valInBase: num * 1000, unitLabel: `${num} kg` };
  }
  if (s.includes(' g') || s.endsWith('g') || s.includes('gram')) {
    const num = parseFloat(s.match(/(\d+(\.\d+)?)/)?.[1] || 500);
    return { type: 'weight', valInBase: num, unitLabel: `${num} g` };
  }

  if (s.includes('dozen')) {
    return { type: 'count', valInBase: 1, unitLabel: 'dozen' };
  }

  return { type: 'count', valInBase: 1, unitLabel: unitStr };
}

/**
 * Extracts requested amount and unit from user voice text in English, Telugu, and Hindi
 */
function parseQuantityAndUnitFromSpeech(speechText) {
  if (!speechText) return { quantity: 1, unitType: null, requestedBaseVal: null, requestedUnitLabel: null };
  const t = speechText.toLowerCase().trim();

  // Fraction / Half detection
  let amount = null;
  const isHalf = t.includes('half') || t.includes('1/2') || t.includes('0.5') || 
                 t.includes('అర') || t.includes('సగం') || t.includes('आधा') || t.includes('अद्धा');

  if (isHalf) {
    amount = 0.5;
  } else {
    const digitMatch = t.match(/(\d+(\.\d+)?)/);
    if (digitMatch) {
      amount = parseFloat(digitMatch[1]);
    } else {
      if (t.includes('one') || t.includes('ఒకటి') || t.includes('ఒక') || t.includes('एक')) amount = 1;
      else if (t.includes('two') || t.includes('రెండు') || t.includes('दो')) amount = 2;
      else if (t.includes('three') || t.includes('మూడు') || t.includes('तीन')) amount = 3;
      else if (t.includes('four') || t.includes('నాలుగు') || t.includes('चार')) amount = 4;
      else if (t.includes('five') || t.includes('ఐదు') || t.includes('पांच')) amount = 5;
      else if (t.includes('six') || t.includes('ఆరు') || t.includes('छह')) amount = 6;
      else if (t.includes('seven') || t.includes('ఏడు') || t.includes('सात')) amount = 7;
      else if (t.includes('eight') || t.includes('ఎనిమిది') || t.includes('आठ')) amount = 8;
      else if (t.includes('nine') || t.includes('తొమ్మిది') || t.includes('नौ')) amount = 9;
      else if (t.includes('ten') || t.includes('పది') || t.includes('दस')) amount = 10;
    }
  }

  if (!amount) amount = 1;

  // Unit Detection (Volume vs Weight vs Count)
  const isLitre = t.includes('litre') || t.includes('litres') || t.includes('liter') || t.includes('liters') || 
                  t.includes('ltr') || t.includes(' l ') || t.endsWith(' l') ||
                  t.includes('లీటర్') || t.includes('లీటర్లు') || t.includes('లీటరు') || t.includes('అరలీటరు') ||
                  t.includes('लीटर') || t.includes('लीटरों');

  const isML = t.includes('ml') || t.includes('మి.లీ') || t.includes('మిలీ') || t.includes('एमएल') || t.includes('मिली');

  const isKG = t.includes('kg') || t.includes('kgs') || t.includes('kilo') || t.includes('kilos') || t.includes('kilogram') ||
               t.includes('కేజీ') || t.includes('కేజీలు') || t.includes('కిలో') || t.includes('కిలోలు') || t.includes('అరకిలో') ||
               t.includes('किलो') || t.includes('किलोग्राम');

  const isGram = t.includes('gram') || t.includes('grams') || t.includes(' g ') || t.endsWith(' g') || t.includes('gm') ||
                 t.includes('గ్రాములు') || t.includes('గ్రాం') || t.includes('ग्राम');

  if (isLitre) {
    return {
      quantity: amount,
      unitType: 'volume',
      requestedBaseVal: amount * 1000,
      requestedUnitLabel: amount === 1 ? '1 Litre' : amount === 0.5 ? '500 ml' : `${amount} Litres`
    };
  }

  if (isML) {
    const mlNum = (amount === 1 && t.includes('500')) ? 500 : (amount === 1 && t.includes('250')) ? 250 : amount;
    return {
      quantity: 1,
      unitType: 'volume',
      requestedBaseVal: mlNum,
      requestedUnitLabel: `${mlNum} ml`
    };
  }

  if (isKG) {
    return {
      quantity: amount,
      unitType: 'weight',
      requestedBaseVal: amount * 1000,
      requestedUnitLabel: amount === 1 ? '1 kg' : amount === 0.5 ? '500 g' : `${amount} kg`
    };
  }

  if (isGram) {
    let gramNum = amount;
    if (amount === 1 && t.includes('500')) gramNum = 500;
    else if (amount === 1 && t.includes('250')) gramNum = 250;
    else if (amount === 1 && t.includes('200')) gramNum = 200;
    else if (amount <= 10) gramNum = amount * 1000;

    return {
      quantity: 1,
      unitType: 'weight',
      requestedBaseVal: gramNum,
      requestedUnitLabel: `${gramNum} g`
    };
  }

  return {
    quantity: amount,
    unitType: 'count',
    requestedBaseVal: null,
    requestedUnitLabel: null
  };
}

/**
 * Calculates auto-updating quantity (e.g. 1 Litre requested -> two 500ml packets)
 */
function calculateAutoQuantity(product, speechParsed) {
  const pkgUnit = parsePackageUnit(product.unit);

  if (speechParsed.unitType && speechParsed.unitType === pkgUnit.type && speechParsed.requestedBaseVal) {
    const reqBase = speechParsed.requestedBaseVal;
    const pkgBase = pkgUnit.valInBase;

    let packets = Math.round(reqBase / pkgBase);
    if (packets < 1) packets = 1;

    const isConverted = (reqBase !== pkgBase);

    return {
      packets,
      isConverted,
      requestedLabel: speechParsed.requestedUnitLabel,
      pkgLabel: pkgUnit.unitLabel,
      totalBaseVal: packets * pkgBase
    };
  }

  return {
    packets: speechParsed.quantity || 1,
    isConverted: false,
    requestedLabel: null,
    pkgLabel: pkgUnit.unitLabel,
    totalBaseVal: (speechParsed.quantity || 1) * pkgUnit.valInBase
  };
}

/**
 * Intelligent Voice Command Parser for English, Telugu, and Hindi
 */
function parseVoiceCommand(speechText, language = 'en') {
  if (!speechText) return { success: false, message: "No speech recognized" };

  const textLower = speechText.toLowerCase().trim();

  // Navigation Intents
  if (textLower.includes('home') || textLower.includes('హోమ్') || textLower.includes('होम')) {
    return { type: 'NAVIGATION', target: 'home', actionText: 'Navigating to Home' };
  }
  if (textLower.includes('cart') || textLower.includes('కార్ట్') || textLower.includes('సంచి') || textLower.includes('कार्ट')) {
    return { type: 'NAVIGATION', target: 'cart', actionText: 'Opening Shopping Cart' };
  }
  if (textLower.includes('vegetable') || textLower.includes('కూరగాయలు') || textLower.includes('सब्जियां')) {
    return { type: 'NAVIGATION', target: 'category_1', actionText: 'Showing Vegetables' };
  }
  if (textLower.includes('track') || textLower.includes('order') || textLower.includes('ఆర్డర్') || textLower.includes('ऑर्डर')) {
    return { type: 'NAVIGATION', target: 'orders', actionText: 'Opening Order Tracking' };
  }

  // Multi-Language Synonyms Mapping for All 32 Daily Groceries
  const synonymMap = [
    { keywords: ['tomato', 'tomatoes', 'టమోటా', 'టమోటాలు', 'టమాటో', 'टमाटर'], id: 1 },
    { keywords: ['potato', 'potatoes', 'aloo', 'alu', 'బంగాళాదుంప', 'బంగాళాదుంపలు', 'ఆలూ', 'आलू'], id: 2 },
    { keywords: ['onion', 'onions', 'pyaaz', 'pyaj', 'ఉల్లిపాయలు', 'ఉల్లి', 'ఉల్లిపాయ', 'प्याज'], id: 3 },
    { keywords: ['spinach', 'palak', 'పాలకూర', 'పాల కూర', 'पालक'], id: 4 },
    { keywords: ['lady finger', 'okra', 'bhendi', 'bhindi', 'బెండకాయలు', 'బెండకాయ', 'భిండి', 'भिंडी'], id: 5 },
    { keywords: ['brinjal', 'eggplant', 'baingan', 'vankaya', 'వంకాయలు', 'వంకాయ', 'बैंगन'], id: 6 },
    { keywords: ['carrot', 'carrots', 'క్యారెట్', 'క్యారట్లు', 'గాజర్', 'गाजर'], id: 7 },
    { keywords: ['chilli', 'chillies', 'mirchi', 'ginger', 'adrak', 'పచ్చిమిర్చి', 'అల్లం', 'अदरक', 'हरी मिर्च'], id: 8 },
    { keywords: ['banana', 'bananas', 'kela', 'అరటి', 'అరటిపండ్లు', 'కేలా', 'केले', 'केला'], id: 9 },
    { keywords: ['apple', 'apples', 'seab', 'యాపిల్', 'యాపిల్స్', 'సేబ్', 'सेब'], id: 10 },
    { keywords: ['orange', 'oranges', 'santra', 'కమలా', 'కమలా పండ్లు', 'संतरे', 'संतरा'], id: 11 },
    { keywords: ['papaya', 'బొప్పాయి', 'బొప్పాయి పండు', 'पपीता'], id: 12 },
    { keywords: ['milk', 'paalu', 'palu', 'doodh', 'పాలు', 'दूध'], id: 13 },
    { keywords: ['curd', 'dahi', 'perugu', 'పెరుగు', 'దహి', 'दही'], id: 14 },
    { keywords: ['paneer', 'పనీర్', 'పనీరు', 'पनीर'], id: 15 },
    { keywords: ['ghee', 'neyyi', 'నెయ్యి', 'घी'], id: 16 },
    { keywords: ['bread', 'రొట్టె', 'బ్రెడ్', 'ब्रेड'], id: 17 },
    { keywords: ['biscuit', 'biscuits', 'బిస్కెట్', 'బిస్కెట్లు', 'बिस्किट'], id: 18 },
    { keywords: ['multivitamin', 'medicine', 'tablet', 'మందులు', 'మాత్రలు', 'దవా', 'दवा'], id: 19 },
    { keywords: ['balm', 'pain relief', 'బామ్', 'బాల్మ్', 'बाम'], id: 20 },
    { keywords: ['rice', 'biyyam', 'chawal', 'బియ్యం', 'బియ్యము', 'చావల్', 'चावल'], id: 21 },
    { keywords: ['atta', 'flour', 'wheat', 'గోధుమ', 'ఆటా', 'పిండి', 'आटा'], id: 22 },
    { keywords: ['toor dal', 'kandi pappu', 'dal', 'కందిపప్పు', 'దాల్', 'दाल', 'तूर दाल'], id: 23 },
    { keywords: ['moong dal', 'pesara pappu', 'పెసరపప్పు', 'మూంగ్ दाल', 'मूंग दाल'], id: 24 },
    { keywords: ['oil', 'nunne', 'నూనె', 'తెల', 'तेल'], id: 25 },
    { keywords: ['salt', 'uppu', 'namak', 'ఉప్పు', 'నమక్', 'नमक'], id: 26 },
    { keywords: ['sugar', 'jaggery', 'chakkera', 'bellam', 'చక్కెర', 'బెల్లం', 'పటికబెల్లం', 'चीनी', 'गुड़'], id: 27 },
    { keywords: ['tea', 'chai', 'టీ', 'టీ పొడి', 'చాయ్', 'चाय'], id: 28 },
    { keywords: ['snack', 'murukku', 'janthikalu', 'జంతికలు', 'మురుకులు', 'नमकीन'], id: 29 },
    { keywords: ['chana', 'శనగలు', 'సెనగలు', 'चना'], id: 30 },
    { keywords: ['dishwash', 'soap', 'సబ్బు', 'సాబున్', 'साबुन'], id: 31 },
    { keywords: ['dettol', 'bath soap', 'స్నానపు సబ్బు', 'డెట్టాల్', 'डेटॉल'], id: 32 }
  ];

  const speechParsed = parseQuantityAndUnitFromSpeech(textLower);
  const matchedProducts = [];

  for (const mapping of synonymMap) {
    for (const kw of mapping.keywords) {
      if (textLower.includes(kw.toLowerCase())) {
        const prod = seedData.products.find(p => p.id === mapping.id);
        if (prod) {
          const qtyCalculation = calculateAutoQuantity(prod, speechParsed);
          matchedProducts.push({
            product: prod,
            quantity: qtyCalculation.packets,
            isConverted: qtyCalculation.isConverted,
            requestedLabel: qtyCalculation.requestedLabel,
            pkgLabel: qtyCalculation.pkgLabel
          });
          break;
        }
      }
    }
  }

  if (matchedProducts.length > 0) {
    const mainMatch = matchedProducts[0];
    const prod = mainMatch.product;
    const pkts = mainMatch.quantity;
    let spokenConfirmation = "";

    const pName = language === 'te' ? prod.name_te : language === 'hi' ? prod.name_hi : prod.name_en;

    const reqLabelLocalized = (language === 'te')
      ? (mainMatch.requestedLabel ? mainMatch.requestedLabel.replace('Litres', 'లీటర్లు').replace('Litre', 'లీటర్').replace('kg', 'కేజీ') : '')
      : (language === 'hi')
      ? (mainMatch.requestedLabel ? mainMatch.requestedLabel.replace('Litres', 'लीटर').replace('Litre', 'लीटर').replace('kg', 'किलो') : '')
      : mainMatch.requestedLabel;

    if (mainMatch.isConverted) {
      if (language === 'te') {
        spokenConfirmation = `మీరు ${reqLabelLocalized} ${pName} అడిగారు. ఇది ${mainMatch.pkgLabel} ప్యాకెట్లలో లభిస్తుంది, కాబట్టి స్వయంచాలకంగా ${pkts} ప్యాకెట్లు (మొత్తం ${reqLabelLocalized}) మీ కార్ట్‌కు జోడించబడ్డాయి. ఇది సరైనదేనా?`;
      } else if (language === 'hi') {
        spokenConfirmation = `आपने ${reqLabelLocalized} ${pName} मांगा। क्योंकि यह ${mainMatch.pkgLabel} के पैकेट में आता है, इसलिए ${pkts} पैकेट (कुल ${reqLabelLocalized}) आपके कार्ट में जोड़े गए हैं। क्या यह सही है?`;
      } else {
        spokenConfirmation = `You asked for ${reqLabelLocalized} of ${pName}. As it comes in ${mainMatch.pkgLabel} packets, ${pkts} packets (${reqLabelLocalized} total) have been automatically added to your cart. Is this correct?`;
      }
    } else {
      if (language === 'te') {
        spokenConfirmation = `మీరు ${pkts} ప్యాకెట్ (${mainMatch.pkgLabel}) ${pName} ఎంచుకున్నారు. ఇది సరైనదేనా?`;
      } else if (language === 'hi') {
        spokenConfirmation = `आपने ${pkts} पैकेट (${mainMatch.pkgLabel}) ${pName} चुने हैं। क्या यह सही है?`;
      } else {
        spokenConfirmation = `You selected ${pkts} pack(s) (${mainMatch.pkgLabel}) of ${pName}. Is that correct?`;
      }
    }

    return {
      type: 'ADD_TO_CART',
      items: matchedProducts,
      confirmationMessage: spokenConfirmation,
      targetProduct: prod
    };
  }

  return {
    type: 'SEARCH',
    query: speechText,
    actionText: `Searching for "${speechText}"`
  };
}

/**
 * AI Recommendation Generator
 */
function generateAISuggestion(promptType, budget = 1000) {
  const allProducts = seedData.products;

  if (promptType === 'weekly_groceries') {
    return {
      title: "1-Week Essential Grocery Bundle",
      description: "Carefully curated weekly list for a balanced healthy diet.",
      items: allProducts.filter(p => [1, 3, 13, 14, 21, 22, 23, 25].includes(p.id)),
      totalPrice: 946.00
    };
  }

  if (promptType === 'diabetic_friendly') {
    return {
      title: "Diabetic-Friendly Health Pack",
      description: "Low-glycemic index foods and essentials safe for blood sugar control.",
      items: allProducts.filter(p => p.is_diabetic_friendly).slice(0, 6),
      totalPrice: 650.00
    };
  }

  if (promptType === 'budget_planner') {
    let currentTotal = 0;
    const selected = [];
    for (const p of allProducts) {
      if (currentTotal + p.price <= budget) {
        selected.push(p);
        currentTotal += p.price;
      }
    }
    return {
      title: `Smart Shopping List under ₹${budget}`,
      description: `Maximum essentials fitted within your ₹${budget} budget limit.`,
      items: selected,
      totalPrice: currentTotal
    };
  }

  return {
    title: "Daily Essentials Pack",
    items: allProducts.slice(0, 4),
    totalPrice: 132.00
  };
}

/**
 * OCR Parser for scanned handwritten lists
 */
function parseOCRHandwrittenList(rawText) {
  const lines = rawText.split('\n').filter(l => l.trim().length > 0);
  const detectedItems = [];

  for (const line of lines) {
    const parsed = parseVoiceCommand(line, 'en');
    if (parsed.type === 'ADD_TO_CART' && parsed.targetProduct) {
      detectedItems.push(parsed.targetProduct);
    }
  }

  if (detectedItems.length === 0) {
    return [seedData.products[0], seedData.products[12], seedData.products[21]];
  }

  return detectedItems;
}

module.exports = {
  parseVoiceCommand,
  generateAISuggestion,
  parseOCRHandwrittenList
};
