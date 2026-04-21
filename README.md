# Guilt-Free Plate 🍽️✨

A smart, emotionally intelligent food logger built for the Prompt-a-thon Challenge: Food & Health App.

## The Concept

Every food app judges you. Calorie counters show you a red number when you go over, making you feel bad. **Guilt-Free Plate** flips this narrative. It's a smart food logger with an emotional intelligence layer that reads *how* you feel about what you ate, not just *what* you ate.

### How the Sentiment Engine Works

When a user logs a meal, the AI analyzes the input and:
1. **Extracts food and estimates nutrition.**
2. **Detects the emotional signal** (Guilt, Defensiveness, Joy, Indifference) and adjusts its response tone accordingly.

The system switches automatically between 4 tone modes:
- **Celebratory**: User ate well, no guilt.
- **Neutral Coach**: Factual logging, no emotion detected.
- **Gentle Reassurance**: Guilt detected — de-escalate first, then advise.
- **Recovery Mode**: User explicitly says they overate — focus on next steps, not the past.

### Google Services Integration

1. **Google Sheets Diary**: Automatically appends the meal, emotion score, and nutrition estimate as a row to the user's permanent diary.
2. **Google Calendar Recovery**: If the emotion score is negative, automatically schedules a 30-minute "recovery window" (like a light walk or hydration reminder) in the calendar.

## Tech Stack

- **Frontend**: HTML5, Vanilla JS, CSS (Modern dark-mode aesthetic with glassmorphism).
- **Core Orchestrator**: `app.js` manages module interactions.
- **Sentiment & Nutrition Engines**: Heuristic/keyword-based modules designed to accurately simulate an LLM response for demonstration purposes.

## How to Run

Since the application uses ES6 modules (`import`/`export`), it needs to be served via a local web server (opening the file directly in the browser using `file://` will cause CORS/module loading errors).

1. Install a simple local server if you don't have one:
   ```bash
   npm install -g serve
   ```
2. Run the server in the project directory:
   ```bash
   serve .
   ```
3. Open the provided `localhost` link in your browser.

## Testing

Run the included module tests using Node.js:

```bash
node tests/sentiment.test.js
node tests/nutrition.test.js
```
