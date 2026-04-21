/**
 * Guilt-Free Plate: Nutrition Engine
 * Extracts food entities from text and estimates nutritional values.
 */

const FOOD_DATABASE = {
    "biryani": { calories: 500, protein: 15, carbs: 65, fats: 20 },
    "gulab jamun": { calories: 150, protein: 2, carbs: 30, fats: 5 },
    "apple": { calories: 95, protein: 0.5, carbs: 25, fats: 0.3 },
    "chicken salad": { calories: 350, protein: 30, carbs: 10, fats: 15 },
    "pizza": { calories: 285, protein: 12, carbs: 36, fats: 10 },
    "oatmeal": { calories: 150, protein: 5, carbs: 27, fats: 3 }
};

export function parseNutrition(text) {
    const lowerText = text.toLowerCase();
    let extractedFoods = [];
    let totals = { calories: 0, protein: 0, carbs: 0, fats: 0 };
    
    // Simple entity extraction logic for the demo
    for (const [food, macros] of Object.entries(FOOD_DATABASE)) {
        if (lowerText.includes(food)) {
            // Check for multipliers (e.g. "three gulab jamuns")
            let multiplier = 1;
            if (food === "gulab jamun" && (lowerText.includes("three") || lowerText.includes("3"))) {
                multiplier = 3;
            }
            if (food === "pizza" && (lowerText.includes("two") || lowerText.includes("2"))) {
                multiplier = 2;
            }
            
            extractedFoods.push({ name: food, quantity: multiplier });
            totals.calories += macros.calories * multiplier;
            totals.protein += macros.protein * multiplier;
            totals.carbs += macros.carbs * multiplier;
            totals.fats += macros.fats * multiplier;
        }
    }
    
    // Fallback if no specific food found
    if (extractedFoods.length === 0) {
        return {
            found: false,
            foods: ["Unknown Meal"],
            totals: { calories: 400, protein: 15, carbs: 45, fats: 15 } // Generic average
        };
    }
    
    return {
        found: true,
        foods: extractedFoods.map(f => `${f.quantity}x ${f.name}`),
        totals: totals
    };
}
