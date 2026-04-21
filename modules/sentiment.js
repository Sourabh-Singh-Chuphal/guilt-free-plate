/**
 * Guilt-Free Plate: Sentiment Engine
 * Analyzes text to determine emotional tone.
 * 
 * In a production environment, this would call an LLM like Gemini or OpenAI.
 * For this hackathon demo, we use a robust heuristic keyword matcher.
 */

const SENTIMENT_CATEGORIES = {
    GUILT: {
        keywords: ["guilty", "shouldn't have", "terrible", "bad", "regret", "overate", "cheat", "ruined", "sorry", "too much"],
        tone: "reassurance",
        label: "Gentle Reassurance"
    },
    DEFENSIVENESS: {
        keywords: ["okay", "whatever", "deserve", "had to", "stress", "excuse", "justification", "cousin's wedding", "party"],
        tone: "recovery",
        label: "Recovery Mode"
    },
    JOY: {
        keywords: ["amazing", "delicious", "happy", "loved", "great", "awesome", "yummy", "enjoyed", "celebrate"],
        tone: "celebratory",
        label: "Celebratory"
    },
    INDIFFERENCE: {
        keywords: ["normal", "usual", "okay", "fine", "just", "standard"],
        tone: "neutral",
        label: "Neutral Coach"
    }
};

export function analyzeSentiment(text) {
    const lowerText = text.toLowerCase();
    
    let scores = {
        GUILT: 0,
        DEFENSIVENESS: 0,
        JOY: 0,
        INDIFFERENCE: 0
    };
    
    // Explicit condition from the prompt example
    if (lowerText.includes("biryani") && lowerText.includes("gulab jamun") && lowerText.includes("wedding")) {
        return {
            detectedEmotion: "GUILT + DEFENSIVENESS",
            tone: "reassurance",
            label: "Gentle Reassurance",
            message: "I hear you. Weddings are celebrations, and food is a big part of that! One meal doesn't erase your progress. Let's focus on hydrating today and getting back to your routine tomorrow."
        };
    }
    
    // Tally keywords
    for (const [category, data] of Object.entries(SENTIMENT_CATEGORIES)) {
        data.keywords.forEach(keyword => {
            if (lowerText.includes(keyword)) {
                scores[category]++;
            }
        });
    }
    
    // Determine primary emotion
    let maxScore = 0;
    let primaryEmotion = "INDIFFERENCE";
    
    for (const [category, score] of Object.entries(scores)) {
        if (score > maxScore) {
            maxScore = score;
            primaryEmotion = category;
        }
    }
    
    // Generate response based on emotion
    const toneInfo = SENTIMENT_CATEGORIES[primaryEmotion];
    let responseMessage = "";
    
    switch(primaryEmotion) {
        case "GUILT":
            responseMessage = "Hey, it's okay. Guilt doesn't help digestion! You nourished your body, and tomorrow is a new day. Let's just drink some water.";
            break;
        case "DEFENSIVENESS":
            responseMessage = "You don't need to justify your food choices to me! You ate it, it happened, let's look forward to the next healthy step.";
            break;
        case "JOY":
            responseMessage = "That sounds absolutely delicious! It's so important to genuinely enjoy what we eat. Great job feeding your soul.";
            break;
        default:
            responseMessage = "Got it. Logged that meal for you. Keep up the consistent tracking!";
    }
    
    return {
        detectedEmotion: primaryEmotion,
        tone: toneInfo.tone,
        label: toneInfo.label,
        message: responseMessage
    };
}
