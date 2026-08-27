const assert = require('assert');
const { parseVoiceCommand, generateAISuggestion } = require('./aiService');
const { seedData } = require('./db');

console.log("---------------------------------------------");
console.log("🧪 RUNNING EASYCART AUTOMATED TEST SUITE");
console.log("---------------------------------------------");

try {
  // Test 1: Products and Categories data seed presence
  assert(seedData.products.length > 0, "Products dataset should not be empty");
  assert(seedData.categories.length === 8, "8 initial senior categories expected");
  console.log("✅ Test 1 Passed: Database seed verified.");

  // Test 2: Voice Command Parser (English - Auto-convert 1 Litre Milk to two 500ml packets)
  const voiceResEn = parseVoiceCommand("I want 1 litre of milk", "en");
  assert.strictEqual(voiceResEn.type, "ADD_TO_CART", "Voice parser should identify ADD_TO_CART intent");
  assert(voiceResEn.items[0].product.name_en.includes("Milk"), "Should match Milk product");
  assert.strictEqual(voiceResEn.items[0].quantity, 2, "1 Litre milk must autoupdate to two 500ml packets");
  assert(voiceResEn.confirmationMessage.includes("2 packets"), "Confirmation text should mention 2 packets");
  console.log("✅ Test 2 Passed: English 1 Litre -> 2x 500ml Milk autoupdate verified.");

  // Test 3: Voice Command Parser (Telugu - Auto-convert 1 Litre Milk to two 500ml packets)
  const voiceResTe = parseVoiceCommand("1 లీటర్ పాలు కావాలి", "te");
  assert.strictEqual(voiceResTe.type, "ADD_TO_CART", "Telugu voice parser should detect milk item");
  assert.strictEqual(voiceResTe.items[0].quantity, 2, "Telugu 1 Litre milk must autoupdate to 2 packets");
  assert(voiceResTe.confirmationMessage.includes("2 ప్యాకెట్లు"), "Telugu response text expected");
  console.log("✅ Test 3 Passed: Telugu 1 Litre -> 2x 500ml Milk autoupdate verified.");

  // Test 4: Voice Command Parser (Hindi - Auto-convert 1 Litre Milk to two 500ml packets)
  const voiceResHi = parseVoiceCommand("1 लीटर दूध चाहिए", "hi");
  assert.strictEqual(voiceResHi.type, "ADD_TO_CART", "Hindi voice parser should detect milk item");
  assert.strictEqual(voiceResHi.items[0].quantity, 2, "Hindi 1 Litre milk must autoupdate to 2 packets");
  assert(voiceResHi.confirmationMessage.includes("2 पैकेट"), "Hindi response text expected");
  console.log("✅ Test 4 Passed: Hindi 1 Litre -> 2x 500ml Milk autoupdate verified.");

  // Test 5: Voice Command Parser (1 kg Bhendi -> 2x 500g packets, 1 kg Chana -> 4x 250g packets)
  const bhendiRes = parseVoiceCommand("1 kg bhendi", "en");
  assert.strictEqual(bhendiRes.items[0].quantity, 2, "1 kg bhendi should autoupdate to 2x 500g packets");
  
  const chanaRes = parseVoiceCommand("1 kg chana", "en");
  assert.strictEqual(chanaRes.items[0].quantity, 4, "1 kg chana should autoupdate to 4x 250g packets");
  console.log("✅ Test 5 Passed: 1kg Bhendi (2x 500g) & 1kg Chana (4x 250g) autoupdates verified.");

  // Test 6: AI Assistant Suggestion (Diabetic Friendly Pack)
  const diabeticPack = generateAISuggestion("diabetic_friendly");
  assert(diabeticPack.items.every(i => i.is_diabetic_friendly), "All items must be diabetic friendly");
  console.log("✅ Test 6 Passed: AI Diabetic-Friendly recommendation engine verified.");

  // Test 7: AI Assistant Suggestion (Budget Planner ₹1000)
  const budgetPack = generateAISuggestion("budget_planner", 1000);
  assert(budgetPack.totalPrice <= 1000, "Total price should be under ₹1000");
  console.log("✅ Test 7 Passed: AI Grocery Budget planner verified.");

  console.log("---------------------------------------------");
  console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! (7/7)");
  console.log("---------------------------------------------");
  process.exit(0);
} catch (err) {
  console.error("❌ Test Failed:", err.message);
  process.exit(1);
}

