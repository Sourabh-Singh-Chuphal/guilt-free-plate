import { parseNutrition } from '../modules/nutrition.js';

console.log("--- Running Nutrition Tests ---");

const testCases = [
    "I know I shouldn't have but I ate a whole biryani and three gulab jamuns... it was my cousin's wedding okay",
    "I feel terrible. I ate way too much pizza.",
    "That chicken salad was absolutely delicious and amazing!",
    "Had an apple for a snack."
];

testCases.forEach((text, i) => {
    console.log(`\nTest ${i + 1}: "${text}"`);
    const result = parseNutrition(text);
    console.log(`Found foods: ${result.found}`);
    console.log(`Items: ${result.foods.join(', ')}`);
    console.log(`Totals: ${JSON.stringify(result.totals)}`);
});

console.log("\n--- Nutrition Tests Complete ---");
