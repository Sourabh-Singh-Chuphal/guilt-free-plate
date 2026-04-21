/**
 * Guilt-Free Plate: Google OAuth Mock
 * Simulates the OAuth 2.0 flow for hackathon purposes.
 */

export class GoogleAuth {
    constructor() {
        this.isAuthenticated = false;
    }

    async login() {
        console.log("Initiating Google OAuth flow...");
        
        // Simulate OAuth popup and redirect delay
        return new Promise((resolve) => {
            setTimeout(() => {
                this.isAuthenticated = true;
                console.log("OAuth Success: Tokens received.");
                resolve(true);
            }, 1200);
        });
    }

    isLoggedIn() {
        return this.isAuthenticated;
    }
}
