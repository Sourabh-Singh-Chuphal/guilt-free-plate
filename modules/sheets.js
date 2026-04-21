/**
 * Guilt-Free Plate: Google Sheets Integration
 * Appends meal data to the user's permanent diary.
 */

export async function appendToSheet(mealText, sentimentData, nutritionData) {
    console.log("Simulating Google Sheets API call...");
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const rowData = [
        new Date().toISOString(),
        mealText,
        sentimentData.detectedEmotion,
        sentimentData.label,
        nutritionData.totals.calories,
        nutritionData.foods.join(", ")
    ];
    
    console.log("Appended Row to Google Sheets:", rowData);
    
    return {
        success: true,
        message: "Logged to Google Sheets Diary",
        link: "https://docs.google.com/spreadsheets/d/mock-sheet-id/edit"
    };
}
