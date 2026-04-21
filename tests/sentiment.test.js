import { analyzeSentiment } from '../modules/sentiment.js';

console.log("--- Running Sentiment Tests ---");

const testCases = [
    "I know I shouldn't have but I ate a whole biryani and three gulab jamuns... it was my cousin's wedding okay",
    "I feel terrible. I ate way too much pizza.",
    "That chicken salad was absolutely delicious and amazing!",
    "Had a normal apple for a snack."
];

testCases.forEach((text, i) => {
    console.log(`\nTest ${i + 1}: "${text}"`);
    const result = analyzeSentiment(text);
    console.log(`Detected: ${result.detectedEmotion}`);
    console.log(`Tone Label: ${result.label}`);
    console.log(`Message: ${result.message}`);
});

console.log("\n--- Sentiment Tests Complete ---");
