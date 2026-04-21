/**
 * Guilt-Free Plate: Core Orchestrator (Perplexity Style)
 */

import { analyzeSentiment } from './modules/sentiment.js';
import { parseNutrition } from './modules/nutrition.js';
import { appendToSheet } from './modules/sheets.js';
import { scheduleRecoveryEvent } from './modules/calendar.js';

document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    // Auth & Theme
    const authCard = document.getElementById('auth-card');
    const closeAuth = document.getElementById('close-auth');
    const btnGoogleLogin = document.getElementById('btn-google-login');
    const btnSignInNav = document.getElementById('btn-sign-in-nav');
    const btnSignOut = document.getElementById('btn-sign-out');
    const userProfile = document.getElementById('user-profile');
    const btnThemeToggle = document.getElementById('btn-theme-toggle');
    
    // Views
    const viewContainers = document.querySelectorAll('.view-container');
    const emptyState = document.getElementById('empty-state');
    const chatState = document.getElementById('chat-state');
    const feedState = document.getElementById('feed-state');
    const sheetsState = document.getElementById('sheets-state');
    const historyState = document.getElementById('history-state');
    
    // Nav Elements
    const sidebarItems = document.querySelectorAll('.sidebar .nav-group .nav-item');
    const topNavItems = document.querySelectorAll('.top-nav-item');
    const btnNew = document.getElementById('btn-new');
    const topNav = document.getElementById('top-nav');
    
    // Chat Elements
    const chatMessages = document.getElementById('chat-messages');
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const chatActiveForm = document.getElementById('chat-active-form');
    const chatActiveInput = document.getElementById('chat-active-input');
    const emojiBtns = document.querySelectorAll('.emoji-btn');
    const suggChips = document.querySelectorAll('.sugg-chip');
    const suggItems = document.querySelectorAll('.sugg-item');

    // Dynamic Data Containers
    const feedGrid = document.getElementById('feed-grid');
    const feedTitle = document.getElementById('feed-title');
    const sheetsBody = document.getElementById('sheets-body');
    const historyList = document.getElementById('history-list');

    let selectedEmotion = null;

    // --- Mock Data ---
    const mockArticles = {
        'Discover': [
            { icon: '🌟', title: 'Welcome to Guilt-Free Plate', text: 'How our emotional intelligence engine helps you build a better relationship with food.' },
            { icon: '📱', title: 'New Feature: Calendar Sync', text: 'Automatically schedule recovery walks when you log a heavy meal.' },
            { icon: '🥗', title: 'Trending: The 80/20 Rule', text: 'Why aiming for perfection is actually counter-productive for your health.' }
        ],
        'Health': [
            { icon: '🧠', title: 'The Psychology of Guilt-Free Eating', text: 'Understanding the cycle of restriction and binge eating.' },
            { icon: '💪', title: 'Metabolism Myths Busted', text: 'No, eating past 8 PM doesn\'t automatically store as fat.' },
            { icon: '🩸', title: 'Blood Sugar Balance', text: 'How pairing carbs with protein stabilizes your mood.' }
        ],
        'Nutrition': [
            { icon: '🥑', title: 'Fats are Your Friend', text: 'The essential role of dietary fats in hormone regulation.' },
            { icon: '🥩', title: 'Protein Pacing', text: 'Why distributing your protein intake matters more than you think.' },
            { icon: '🍝', title: 'Carbs: The Ultimate Fuel', text: 'Stop fearing carbohydrates. Here is how your brain uses them.' }
        ],
        'Mindfulness': [
            { icon: '🧘‍♀️', title: 'Mindful Chewing', text: 'A 5-minute exercise to appreciate the texture and flavor of your food.' },
            { icon: '🌬️', title: 'Breathe Before You Bite', text: 'Activating the parasympathetic nervous system for better digestion.' },
            { icon: '☕', title: 'The Sacred Morning Coffee', text: 'Turning a daily habit into an anchoring ritual.' }
        ]
    };

    const mockHistoryData = [
        { date: 'Yesterday, 8:30 PM', query: 'I overate pizza and feel terrible.', response: 'Guilt doesn\'t help digestion! You nourished your body, tomorrow is a new day.', tone: 'Gentle Reassurance' },
        { date: 'Yesterday, 1:00 PM', query: 'Healthy chicken salad', response: 'Great job feeding your soul and body.', tone: 'Celebratory' }
    ];

    const mockSheetsData = [
        { date: '2026-04-20 20:30', meal: 'I overate pizza...', sentiment: 'GUILT', cals: 855, macros: '3x pizza' },
        { date: '2026-04-20 13:00', meal: 'Healthy chicken salad', sentiment: 'JOY', cals: 350, macros: '1x chicken salad' }
    ];


    // --- Theme Logic ---
    function toggleTheme() {
        const body = document.body;
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        body.setAttribute('data-theme', newTheme);
        localStorage.setItem('gfp_theme', newTheme);
    }

    if (localStorage.getItem('gfp_theme') === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
    }

    btnThemeToggle.addEventListener('click', toggleTheme);

    // --- Authentication Logic ---
    function checkAuth() {
        if (localStorage.getItem('gfp_auth') === 'true') {
            authCard.style.display = 'none';
            btnSignInNav.classList.add('hidden');
            userProfile.classList.remove('hidden');
            
            // Update profile with Google info if available
            const name = localStorage.getItem('gfp_user_name');
            const initial = localStorage.getItem('gfp_user_initial');
            if (name && initial) {
                document.querySelector('.profile-info span').textContent = name;
                document.querySelector('.profile-info .avatar-sm').textContent = initial;
            }
        } else {
            authCard.style.display = 'flex';
            btnSignInNav.classList.remove('hidden');
            userProfile.classList.add('hidden');
        }
    }

    checkAuth();

    closeAuth.addEventListener('click', () => { authCard.style.display = 'none'; });
    btnSignInNav.addEventListener('click', () => { authCard.style.display = 'flex'; });

    window.handleCredentialResponse = (response) => {
        try {
            const payload = JSON.parse(atob(response.credential.split('.')[1]));
            localStorage.setItem('gfp_auth', 'true');
            localStorage.setItem('gfp_user_name', payload.name);
            localStorage.setItem('gfp_user_initial', payload.name.charAt(0));
            checkAuth();
        } catch (e) {
            console.error("Failed to parse Google JWT", e);
        }
    };

    function initGoogleAuth() {
        if (typeof google === 'undefined' || !google.accounts) {
            setTimeout(initGoogleAuth, 100);
            return;
        }
        
        google.accounts.id.initialize({
            // Note: This is a placeholder Client ID. 
            // For production, replace with your actual Client ID from Google Cloud Console.
            client_id: "87532349882-ne3l0x9jdm5s0p7i2v17lis1vc1halt.apps.googleusercontent.com", 
            callback: handleCredentialResponse
        });

        google.accounts.id.renderButton(
            document.getElementById("google-button-container"),
            { theme: "outline", size: "large", width: "100%", text: "continue_with" }
        );
    }
    
    initGoogleAuth();

    btnSignOut.addEventListener('click', () => {
        localStorage.removeItem('gfp_auth');
        localStorage.removeItem('gfp_user_name');
        localStorage.removeItem('gfp_user_initial');
        checkAuth();
    });

    // --- View Navigation ---
    function hideAllViews() {
        viewContainers.forEach(v => v.classList.add('hidden'));
        topNavItems.forEach(i => i.classList.remove('active'));
        sidebarItems.forEach(i => i.classList.remove('active'));
    }

    // Sidebar Nav
    sidebarItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            hideAllViews();
            item.classList.add('active');
            topNav.classList.remove('hidden'); // Show top nav for Journal
            
            const view = item.dataset.view;
            if (view === 'journal') {
                if (chatMessages.innerHTML.trim() === '') {
                    emptyState.classList.remove('hidden');
                } else {
                    chatState.classList.remove('hidden');
                }
            } else if (view === 'sheets') {
                topNav.classList.add('hidden');
                sheetsState.classList.remove('hidden');
                renderSheets();
            } else if (view === 'history') {
                topNav.classList.add('hidden');
                historyState.classList.remove('hidden');
                renderHistory();
            }
        });
    });

    // Top Nav (Feeds)
    topNavItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            hideAllViews();
            document.getElementById('nav-journal').classList.add('active'); // Keep journal highlighted
            topNavItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            feedState.classList.remove('hidden');
            const category = item.dataset.feed;
            feedTitle.textContent = category;
            renderFeed(category);
        });
    });

    // New Entry Button
    btnNew.addEventListener('click', () => {
        hideAllViews();
        document.getElementById('nav-journal').classList.add('active');
        topNav.classList.remove('hidden');
        chatMessages.innerHTML = ''; // Clear history
        emptyState.classList.remove('hidden');
        searchInput.value = '';
        searchInput.focus();
    });

    // --- Data Renderers ---
    function renderFeed(category) {
        const articles = mockArticles[category] || mockArticles['Discover'];
        feedGrid.innerHTML = articles.map(art => `
            <div class="feed-card">
                <div class="feed-image">${art.icon}</div>
                <div class="feed-content">
                    <div class="feed-tag">${category}</div>
                    <h3>${art.title}</h3>
                    <p>${art.text}</p>
                </div>
            </div>
        `).join('');
    }

    function renderHistory() {
        historyList.innerHTML = mockHistoryData.map(h => `
            <div class="history-item">
                <div class="hist-header">
                    <span style="color: var(--accent); font-weight:600;">${h.tone}</span>
                    <span>${h.date}</span>
                </div>
                <div class="hist-query">"${h.query}"</div>
                <div class="hist-response">${h.response}</div>
            </div>
        `).join('');
    }

    function renderSheets() {
        sheetsBody.innerHTML = mockSheetsData.map(r => `
            <tr>
                <td>${r.date}</td>
                <td>${r.meal}</td>
                <td><span style="font-size: 0.8rem; padding: 2px 8px; background: var(--bg-main); border-radius: 10px;">${r.sentiment}</span></td>
                <td>${r.cals}</td>
                <td style="color: var(--text-muted);">${r.macros}</td>
            </tr>
        `).join('');
    }

    function transitionToChat(text) {
        hideAllViews();
        document.getElementById('nav-journal').classList.add('active');
        topNav.classList.remove('hidden');
        chatState.classList.remove('hidden');
        processMessage(text);
    }

    // --- Input Handling ---
    emojiBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            emojiBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedEmotion = btn.dataset.emotion;
        });
    });

    suggChips.forEach(chip => {
        chip.addEventListener('click', () => {
            searchInput.value = chip.textContent;
            searchInput.focus();
        });
    });

    suggItems.forEach(item => {
        item.addEventListener('click', () => {
            transitionToChat(item.textContent);
        });
    });

    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = searchInput.value.trim();
        if (text) transitionToChat(text);
    });

    chatActiveForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatActiveInput.value.trim();
        if (text) {
            chatActiveInput.value = '';
            processMessage(text);
        }
    });

    // --- Message Processing ---
    async function processMessage(text) {
        // 1. Render User Message
        appendUserMessage(text);
        
        // 2. Render Typing Indicator
        const typingId = appendTypingIndicator();
        
        // Simulate Processing Delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // 3. Process Text
        const sentiment = analyzeSentiment(text);
        if (selectedEmotion) {
            sentiment.detectedEmotion = selectedEmotion;
            emojiBtns.forEach(b => b.classList.remove('active'));
            selectedEmotion = null;
        }
        
        const nutrition = parseNutrition(text);
        
        // 4. Integrations
        let sheetResult = null;
        let calResult = null;
        
        if (localStorage.getItem('gfp_auth') === 'true') {
            sheetResult = await appendToSheet(text, sentiment, nutrition);
            calResult = await scheduleRecoveryEvent(sentiment);
            
            // Add to mock data so it shows up in views
            const now = new Date();
            const dateStr = `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')} ${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
            
            mockSheetsData.unshift({
                date: dateStr,
                meal: text,
                sentiment: sentiment.detectedEmotion,
                cals: nutrition.found ? nutrition.totals.calories : 0,
                macros: nutrition.found ? nutrition.foods.join(', ') : 'N/A'
            });

            mockHistoryData.unshift({
                date: 'Just now',
                query: text,
                response: sentiment.message,
                tone: sentiment.label
            });
        }
        
        // 5. Show Bot Response
        removeElement(typingId);
        appendBotCard(sentiment, nutrition, sheetResult, calResult);
    }

    // --- Render Helpers ---
    function getTimeString() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function appendUserMessage(text) {
        const div = document.createElement('div');
        div.className = `message user-message fade-in`;
        div.innerHTML = `
            ${escapeHTML(text)}
            <span class="msg-timestamp">${getTimeString()}</span>
        `;
        chatMessages.appendChild(div);
        scrollToBottom();
    }

    function appendBotCard(sentiment, nutrition, sheetResult, calResult) {
        const div = document.createElement('div');
        div.className = `message bot-message fade-in`;
        
        let macrosHtml = '';
        if (nutrition.found) {
            macrosHtml = `
                <div class="macros-grid">
                    <div class="macro-card">
                        <span class="macro-value">${nutrition.totals.calories}</span>
                        <span class="macro-label">kcal</span>
                    </div>
                    <div class="macro-card">
                        <span class="macro-value">${nutrition.totals.protein}g</span>
                        <span class="macro-label">protein</span>
                    </div>
                    <div class="macro-card">
                        <span class="macro-value">${nutrition.totals.carbs}g</span>
                        <span class="macro-label">carbs</span>
                    </div>
                    <div class="macro-card">
                        <span class="macro-value">${nutrition.totals.fats}g</span>
                        <span class="macro-label">fat</span>
                    </div>
                </div>
            `;
        }

        let actionsHtml = '';
        if (sheetResult && calResult) {
            actionsHtml = `
                <div class="action-list">
                    <div class="action-pill sheets">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                        Logged to Google Sheets diary
                    </div>
                    ${calResult.scheduled ? `
                    <div class="action-pill calendar">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        ${calResult.message}
                    </div>` : ''}
                </div>
            `;
        } else {
             actionsHtml = `
                <div class="action-list">
                    <div class="action-pill" style="background:var(--bg-input); color:var(--text-muted); border: 1px solid var(--border-color);">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                        Sign in to save diary and schedule events
                    </div>
                </div>
            `;
        }
        
        div.innerHTML = `
            <div class="bot-card">
                <span class="msg-timestamp">${getTimeString()}</span>
                <div class="tone-badge ${sentiment.tone}">${sentiment.label}</div>
                <div class="bot-text">${sentiment.message}</div>
                ${macrosHtml}
                ${actionsHtml}
            </div>
        `;
        
        chatMessages.appendChild(div);
        scrollToBottom();
    }

    function appendTypingIndicator() {
        const id = 'typing-' + Date.now();
        const div = document.createElement('div');
        div.className = `message bot-message fade-in`;
        div.id = id;
        
        div.innerHTML = `
            <div class="bot-card" style="display: flex; gap: 4px; padding-top: 12px; border:none; background:transparent;">
                <span class="dot" style="animation: bounce 1.4s infinite ease-in-out both; background: var(--accent); width: 6px; height: 6px; border-radius: 50%;"></span>
                <span class="dot" style="animation: bounce 1.4s infinite ease-in-out both 0.2s; background: var(--accent); width: 6px; height: 6px; border-radius: 50%;"></span>
                <span class="dot" style="animation: bounce 1.4s infinite ease-in-out both 0.4s; background: var(--accent); width: 6px; height: 6px; border-radius: 50%;"></span>
            </div>
        `;
        
        chatMessages.appendChild(div);
        scrollToBottom();
        return id;
    }

    function removeElement(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
            }[tag] || tag)
        );
    }
});
