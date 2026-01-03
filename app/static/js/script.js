document.addEventListener('DOMContentLoaded', () => {
    // Check which page we're on and run the specific JS
    if (document.querySelector('.dashboard-grid')) {
        initDashboard();
    }
    if (document.querySelector('.favorites-grid')) {
        initFavorites();
    }
});

/**
 * Simple i18n dictionary for JS-controlled UI text (EN / HI / KN).
 * Add or adjust translations as needed.
 */
const I18N = {
    en: {
        pantry_empty: "Your pantry is empty!",
        add_at_least_one: "Please add at least one ingredient to your pantry.",
        saved_success: "Saved successfully",
        save_failed: "Failed to save",
        save_error: "Failed to save recipe.",
        read_error: "Could not read recipe aloud.",
        error_updating: "Error updating ingredients:",
        delete_confirm: "Are you sure you want to delete this favorite recipe?",
        unexpected_error: "An unexpected error occurred. Please try again later.",
        generate_label: "Generate Recipe",
        save_label: "Save to Favorites",
        read_label: "Read Aloud",
        stop_label: "Stop Reading",
        toast_ok: "OK",
        hello_title: "Hello",
        pantry_subtitle: "Add the ingredients you have on hand.",
        language_label: "Language:",
        logout_label: "Logout",
        input_placeholder: "e.g., chicken, eggs, tomatoes..."
    },
    hi: {
        pantry_empty: "आपकी पैंट्री खाली है!",
        add_at_least_one: "कृपया अपनी पैंट्री में कम से कम एक सामग्री जोड़ें।",
        saved_success: "सफलतापूर्वक सहेजा गया",
        save_failed: "सहेजा नहीं जा सका",
        save_error: "रेसिपी सहेजने में विफल।",
        read_error: "रेसिपी पढ़ने में त्रुटि हुई।",
        error_updating: "सामग्री अद्यतन में त्रुटि:",
        delete_confirm: "क्या आप वाकई इस पसंदीदा रेसिपी को हटाना चाहते हैं?",
        unexpected_error: "एक अप्रत्याशित त्रुटि हुई। कृपया बाद में पुनः प्रयास करें।",
        generate_label: "रेसिपी जनरेट करें",
        save_label: "पसंद में सहेजें",
        read_label: "पढ़कर सुनाएँ",
        stop_label: "पढ़ना बंद करें",
        toast_ok: "ठीक है",
        hello_title: "नमस्ते",
        pantry_subtitle: "अपनी उपलब्ध सामग्री यहाँ जोड़ें।",
        language_label: "भाषा:",
        logout_label: "लॉगआउट",
        input_placeholder: "उदा., चिकन, अंडे, टमाटर..."
    },
    ta: {
        pantry_empty: "உங்கள் பேன்ட்ரி காலியாக உள்ளது!",
        add_at_least_one: "தயவுசெய்து குறைந்தது ஒரு பொருளையாவது பேன்ட்ரியில் சேர்க்கவும்.",
        saved_success: "வெற்றிகரமாக சேமிக்கப்பட்டது",
        save_failed: "சேமிக்க முடியவில்லை",
        save_error: "ரெசிபியை சேமிக்க முடியவில்லை.",
        read_error: "ரெசிபியை உரக்கப் படிக்க முடியவில்லை.",
        error_updating: "பொருட்களை புதுப்பிப்பதில் பிழை:",
        delete_confirm: "இந்த விருப்பமான ரெசிபியை நிச்சயமாக அழிக்க விரும்புகிறீர்களா?",
        unexpected_error: "எதிர்பாராத பிழை ஏற்பட்டது. தயவுசெய்து பின்னர் முயற்சிக்கவும்.",
        generate_label: "ரெசிபி உருவாக்கு",
        save_label: "விருப்பங்களில் சேமிக்கவும்",
        read_label: "உரக்கப் படிக்கவும்",
        stop_label: "படிப்பதை நிறுத்தவும்",
        toast_ok: "சரி",
        hello_title: "வணக்கம்",
        pantry_subtitle: "உங்களிடம் உள்ள பொருட்களை இங்கே சேர்க்கவும்.",
        language_label: "மொழி:",
        logout_label: "வெளியேறு",
        input_placeholder: "எ.கா., கோழி, முட்டை, தக்காளி..."
    },
    kn: {
        pantry_empty: "ನಿಮ್ಮ ಪಾಂಟ್ರಿ ಖಾಲಿಯಾಗಿದೆ!",
        add_at_least_one: "ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ಒಂದು ಪದಾರ್ಥವನ್ನು ಪಾಂಟ್ರಿಗೆ ಸೇರಿಸಿ.",
        saved_success: "ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ",
        save_failed: "ಉಳಿಸಲಿಲ್ಲ",
        save_error: "ರೆಸಿಪಿಯನ್ನು ಉಳಿಸಲು ವಿಫಲವಾಗಿದೆ.",
        read_error: "ರೆಸಿಪಿಯನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
        error_updating: "ದಿನಾಂಕಾಹರಣೆಯಲ್ಲಿ ದೋಷ:",
        delete_confirm: "ನೀವು ಖಂಡಿತವಾಗಿ ಈ ಇಷ್ಟದ ರೆಸಿಪಿಯನ್ನು ಅಳಿಸಲು ಬಯಸುವಿರಾ?",
        unexpected_error: "ಅನಿರೀಕ್ಷಿತ ದೋಷ ಸಂಭವಿಸಿದೆ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ.",
        generate_label: "ರೆಸಿಪಿ ರಚಿಸು",
        save_label: "ಪ್ರಿಯಗಳಲ್ಲಿ ಉಳಿಸಿ",
        read_label: "ಓದಿ ಕೇಳಿಸು",
        stop_label: "ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ",
        toast_ok: "ಒಕೇ",
        hello_title: "ನಮಸ್ಕಾರ",
        pantry_subtitle: "ನೀವು ಹೊಂದಿರುವ ಪದಾರ್ಥಗಳನ್ನು ಇಲ್ಲಿ ಸೇರಿಸಿ.",
        language_label: "ಭಾಷೆ:",
        logout_label: "ಲಾಗ್‌ಔಟ್",
        input_placeholder: "ಉದಾ., ಕೋಳಿ, ಮೊಟ್ಟೆ, ಟೊಮ್ಯಾಟೊ..."
    }
};

function getI18nString(key) {
    const lang = getCurrentLanguage();
    return (I18N[lang] && I18N[lang][key]) ? I18N[lang][key] : I18N['en'][key] || key;
}

function getCurrentLanguage() {
    // Priority: language select value -> localStorage -> default 'en'
    const select = document.getElementById('language-select');
    if (select && select.value) return select.value;
    try {
        const ls = localStorage.getItem('last_language');
        if (ls) return ls;
    } catch (e) {}
    return 'en';
}

/**
 * Initializes all functionality for the Dashboard page
 */
function initDashboard() {
    console.log("Initializing Dashboard...");

    const ingredientInput = document.getElementById('ingredient-input');
    const addIngredientBtn = document.getElementById('add-ingredient-btn');
    const ingredientsContainer = document.getElementById('ingredients-list-container');
    const generateBtn = document.getElementById('generate-btn');
    const recipeOutput = document.getElementById('recipe-output');
    const placeholder = document.querySelector('.recipe-placeholder');
    const loadingAnimation = document.getElementById('loading-animation');

    // language select
    const langSelect = document.getElementById('language-select');

    // --- Check for recipe loaded from session ---
    const recipeContentWrapper = document.getElementById('recipe-content-wrapper');
    const recipeMarkdownElement = document.getElementById('recipe-markdown-from-session');
    const recipeTitleElement = document.getElementById('recipe-title-from-session');

    if (recipeContentWrapper && recipeMarkdownElement && recipeTitleElement) {
        console.log("Found session recipe elements in HTML.");
        const recipeMarkdown = recipeMarkdownElement.value;
        const recipeTitle = recipeTitleElement.value;
        const recipeContentDiv = recipeContentWrapper.querySelector('.recipe-card-content');

        if (recipeContentDiv) {
            try {
                recipeContentDiv.innerHTML = marked.parse(recipeMarkdown);
            } catch(e) { console.error("Error parsing session markdown:", e); }
        } else { console.warn("Could not find '.recipe-card-content' div..."); }

        const saveBtn = recipeContentWrapper.querySelector('#save-favorite-btn');
        const readBtn = recipeContentWrapper.querySelector('#read-recipe-btn');

        if (saveBtn) saveBtn.addEventListener('click', () => saveRecipe(recipeTitle, recipeMarkdown));
        if (readBtn) {
            // Hide read button for Kannada language
            if (getCurrentLanguage() === 'kn') {
                readBtn.style.display = 'none';
            } else {
                readBtn.addEventListener('click', () => toggleReadAloud(readBtn, recipeMarkdown));
            }
        }
        
        if(placeholder) placeholder.classList.add('hidden');
    } else {
        console.log("No session recipe elements found. Showing placeholder.");
        if(placeholder) placeholder.classList.remove('hidden');
    }
    // --- END Check for session recipe ---


    // --- 1. Ingredient Update Logic (Client <-> Server) ---
    const renderIngredientsFromServer = (ingredientsList) => {
        ingredientsContainer.innerHTML = '';
        if (!ingredientsList || ingredientsList.length === 0) {
            ingredientsContainer.innerHTML = `<p class="empty-list-text">${getI18nString('pantry_empty')}</p>`;
            return;
        }
        ingredientsList.forEach((ingredient) => {
            const tag = document.createElement('div');
            tag.className = 'ingredient-tag';
            tag.innerHTML = `
                <span>${escapeHtml(ingredient)}</span>
                <button class="remove-ingredient-btn" data-ingredient="${escapeHtml(ingredient)}" title="Remove ${escapeHtml(ingredient)}">&times;</button>
            `;
            ingredientsContainer.appendChild(tag);
        });
    };

    const updateIngredientsOnServer = async (action, ingredient) => {
        try {
            const response = await fetch('/update_ingredients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, ingredient }),
            });
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            const data = await response.json();
            renderIngredientsFromServer(data.ingredients || []);
        } catch (error) {
            console.error(`Failed to ${action} ingredient:`, error);
            showToast(`${getI18nString('error_updating')} ${error.message}`, 'error');
        }
    };

    addIngredientBtn.addEventListener('click', () => {
        const ingredient = ingredientInput.value.trim().toLowerCase();
        if (ingredient) {
            updateIngredientsOnServer('add', ingredient);
            ingredientInput.value = '';
        }
        ingredientInput.focus();
    });

    ingredientInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const ingredient = ingredientInput.value.trim().toLowerCase();
            if (ingredient) {
                updateIngredientsOnServer('add', ingredient);
                ingredientInput.value = '';
            }
            ingredientInput.focus();
        }
    });

    ingredientsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-ingredient-btn')) {
            const ingredientToRemove = e.target.dataset.ingredient;
            if (ingredientToRemove) {
                updateIngredientsOnServer('remove', ingredientToRemove);
            }
        }
    });
    // --- End Ingredient Update Logic ---


    // --- 2. Voice Recognition Logic (Add voice button if missing) ---
    // We'll create a voice button next to the ingredient input wrapper if none exists.
    const ingredientWrapper = document.querySelector('.ingredient-input-wrapper');
    let voiceBtn = document.getElementById('voice-input-btn');

    if (!voiceBtn && ingredientWrapper) {
        voiceBtn = document.createElement('button');
        voiceBtn.id = 'voice-input-btn';
        voiceBtn.type = 'button';
        voiceBtn.title = 'Speak ingredient';
        voiceBtn.className = 'btn-voice';
        voiceBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
        ingredientWrapper.appendChild(voiceBtn);
    }

    let recognition = null;
    let recognizing = false;

    const setupSpeechRecognition = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            if (voiceBtn) voiceBtn.style.display = 'none';
            return null;
        }
        const r = new SpeechRecognition();
        r.lang = getCurrentLanguage() || 'en-US';
        r.interimResults = false;
        r.maxAlternatives = 1;
        return r;
    };

    const updateRecognitionLang = () => {
        if (!recognition) recognition = setupSpeechRecognition();
        if (recognition) {
            // map quick language codes to speech recognition locales if needed
            const lang = getCurrentLanguage();
            if (lang === 'hi') recognition.lang = 'hi-IN';
            else if (lang === 'kn') recognition.lang = 'kn-IN';
            else recognition.lang = 'en-US';
        }
    };

    updateRecognitionLang();

    if (voiceBtn) {
        voiceBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // initialize recognition if necessary
            if (!recognition) recognition = setupSpeechRecognition();
            if (!recognition) {
                showToast('Voice input not supported in this browser.', 'error');
                return;
            }

            if (recognizing) {
                recognition.stop();
                return;
            }

            recognition.start();
            recognizing = true;
            voiceBtn.classList.add('listening');
            voiceBtn.innerHTML = '<i class="fa-solid fa-microphone-lines"></i>';

            recognition.onresult = (event) => {
                const transcript = (event.results && event.results[0] && event.results[0][0] && event.results[0][0].transcript) ? event.results[0][0].transcript.trim() : '';
                if (transcript) {
                    // Insert transcript into input and add immediately
                    const normalized = transcript.toLowerCase();
                    ingredientInput.value = normalized;
                    // Add to server
                    updateIngredientsOnServer('add', normalized);
                    ingredientInput.value = '';
                }
            };

            recognition.onerror = (event) => {
                console.warn('Speech recognition error', event);
                showToast(getI18nString('unexpected_error'), 'error');
            };

            recognition.onend = () => {
                recognizing = false;
                if (voiceBtn) {
                    voiceBtn.classList.remove('listening');
                    voiceBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
                }
            };
        });
    }
    // --- End Voice Recognition Logic ---


    // --- 3. Generate Recipe Logic (MODIFIED; sends language to backend) ---
    if (langSelect) {
        // Persist selection change to server session and localStorage
        langSelect.addEventListener('change', async () => {
            const newLang = langSelect.value;
            try {
                // Save to localStorage for immediate JS usage
                try { localStorage.setItem('last_language', newLang); } catch (e) {}
                // Optional: tell server session about language preference
                await fetch('/set_language', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ language: newLang })
                });
                // Update recognition language if voice is enabled
                updateRecognitionLang();
                // Optionally update some UI labels immediately
                updateUILabels();
                showToast(getI18nString('toast_ok'), 'success');
            } catch (e) {
                console.warn('Failed to set language on server:', e);
            }
        });
    }

    // update UI labels based on language
    function updateUILabels() {
        try {
            const currentLang = getCurrentLanguage();
            const username = document.querySelector('.pantry-title')?.textContent?.split(',')[0]?.replace('Hello', '').replace('नमस्ते', '').replace('வணக்கம்', '').replace('ನಮಸ್ಕಾರ', '').trim() || '';
            
            // Update pantry title
            const pantryTitle = document.querySelector('.pantry-title');
            if (pantryTitle && username) {
                pantryTitle.textContent = `${getI18nString('hello_title')}, ${username}!`;
            }
            
            // Update pantry subtitle
            const pantrySubtitle = document.querySelector('.pantry-subtitle');
            if (pantrySubtitle) {
                pantrySubtitle.textContent = getI18nString('pantry_subtitle');
            }
            
            // Update language label
            const languageLabel = document.querySelector('.language-label');
            if (languageLabel) {
                languageLabel.textContent = getI18nString('language_label');
            }
            
            // Update input placeholder
            const ingredientInput = document.getElementById('ingredient-input');
            if (ingredientInput) {
                ingredientInput.placeholder = getI18nString('input_placeholder');
            }
            
            // Update logout button text
            const logoutBtn = document.querySelector('.btn-logout');
            if (logoutBtn) {
                const icon = '<i class="fa-solid fa-right-from-bracket"></i>';
                logoutBtn.innerHTML = `${icon} ${getI18nString('logout_label')}`;
            }
            
            // Update existing read aloud button visibility based on language
            const existingReadBtn = document.getElementById('read-recipe-btn');
            if (existingReadBtn) {
                if (currentLang === 'kn') {
                    existingReadBtn.style.display = 'none';
                } else {
                    existingReadBtn.style.display = 'inline-block';
                    existingReadBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i> ${getI18nString('read_label')}`;
                }
            }
            
            // placeholder / empty text
            const emptyNodes = document.querySelectorAll('.empty-list-text');
            emptyNodes.forEach(n => n.textContent = getI18nString('pantry_empty'));
            
            // generate button
            if (generateBtn) {
                // keep icon, change text
                const icon = '<i class="fa-solid fa-wand-magic-sparkles"></i>';
                generateBtn.innerHTML = `${icon} ${getI18nString('generate_label')}`;
            }
        } catch (e) { 
            console.warn('Error updating UI labels:', e); 
        }
    }
    updateUILabels();

    generateBtn.addEventListener('click', async () => {
        const currentTags = ingredientsContainer.querySelectorAll('.ingredient-tag span');
        const ingredientsToSend = Array.from(currentTags).map(span => span.textContent);
        console.log("Ingredients collected for generation:", ingredientsToSend);

        if (ingredientsToSend.length === 0) {
            alert(getI18nString('add_at_least_one'));
            return;
        }

        if(placeholder) placeholder.classList.add('hidden');
        recipeOutput.innerHTML = '';
        loadingAnimation.classList.remove('hidden');
        recipeOutput.appendChild(loadingAnimation);

        try {
            const selectedLanguage = getCurrentLanguage();
            console.log("Selected language for recipe generation:", selectedLanguage);
            const response = await fetch('/generate_recipe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ingredients: ingredientsToSend, language: selectedLanguage }),
            });

            const data = await response.json();
            loadingAnimation.classList.add('hidden');

            if (data.error) {
                recipeOutput.innerHTML = `<div class="recipe-placeholder"><div class="placeholder-icon"><i class="fa-solid fa-circle-exclamation"></i></div><h2>Error</h2><p>${escapeHtml(data.error)}</p></div>`;
                 if(placeholder) placeholder.classList.remove('hidden');
            } else {
                const recipeHtml = marked.parse(data.recipe);
                let title = 'My Generated Recipe';
                try {
                     const titleMatchH2 = data.recipe.match(/^## (.*)$/m);
                     const titleMatchH1 = data.recipe.match(/^# (.*)$/m);
                     if (titleMatchH2) title = titleMatchH2[1].trim();
                     else if (titleMatchH1) title = titleMatchH1[1].trim();
                } catch(e) { console.error("Error extracting title:", e); }

                // Build recipe HTML - conditionally show Read Aloud button for non-Kannada languages
                const currentLanguage = getCurrentLanguage();
                const readAloudButton = currentLanguage !== 'kn' ? 
                    `<button id="read-recipe-btn" class="btn btn-secondary"><i class="fa-solid fa-volume-high"></i> ${getI18nString('read_label')}</button>` : '';
                
                recipeOutput.innerHTML = `
                    <div id="recipe-content-wrapper">
                        <div class="recipe-card-content">
                            ${recipeHtml}
                        </div>
                        <div class="recipe-card-footer">
                            <button id="save-favorite-btn" class="btn btn-primary"><i class="fa-solid fa-bookmark"></i> ${getI18nString('save_label')}</button>
                            ${readAloudButton}
                        </div>
                    </div>
                `;

                const saveBtn = document.getElementById('save-favorite-btn');
                const readBtn = document.getElementById('read-recipe-btn');
                const rawText = data.recipe;

                // persist language info from server if returned
                if (data.language) {
                    try { localStorage.setItem('last_language', data.language); } catch(e) {}
                }

                if (saveBtn) saveBtn.addEventListener('click', () => saveRecipe(title, rawText));
                if (readBtn) {
                    // If server provides pre-rendered audio URL, use that first
                    if (data.audio_url) {
                        const serverAudio = new Audio(data.audio_url);
                        serverAudio.preload = 'auto';
                        let originalLabel = readBtn.innerHTML;
                        const playingLabel = `<i class="fa-solid fa-stop-circle"></i> ${getI18nString('stop_label')}`;

                        const resetButton = () => {
                            if (readBtn) {
                                readBtn.innerHTML = originalLabel;
                                readBtn.classList.remove('active');
                            }
                        };

                        serverAudio.addEventListener('ended', resetButton);
                        serverAudio.addEventListener('pause', () => {
                            if (serverAudio.currentTime < serverAudio.duration) {
                                resetButton();
                            }
                        });
                        serverAudio.addEventListener('error', (e) => {
                            console.warn('Audio playback error, falling back to Web Speech API', e);
                            resetButton();
                            toggleReadAloud(readBtn, rawText);
                        });

                        readBtn.addEventListener('click', () => {
                            if (!serverAudio) return;
                            if (!serverAudio.paused && !serverAudio.ended) {
                                serverAudio.pause();
                                serverAudio.currentTime = 0;
                                resetButton();
                            } else {
                                serverAudio.play().then(() => {
                                    originalLabel = `<i class="fa-solid fa-volume-high"></i> ${getI18nString('read_label')}`;
                                    readBtn.innerHTML = playingLabel;
                                    readBtn.classList.add('active');
                                }).catch(err => {
                                    console.warn('Failed to play audio, fallback to speech synthesis:', err);
                                    toggleReadAloud(readBtn, rawText);
                                });
                            }
                        });
                    } else {
                        readBtn.addEventListener('click', () => toggleReadAloud(readBtn, rawText));
                    }
                }
            }
        } catch (error) {
            loadingAnimation.classList.add('hidden');
            console.error("Error during recipe generation fetch:", error);
            recipeOutput.innerHTML = `<div class="recipe-placeholder"><div class="placeholder-icon"><i class="fa-solid fa-server"></i></div><h2>Error</h2><p>${getI18nString('unexpected_error')}</p></div>`;
            if(placeholder) placeholder.classList.remove('hidden');
        }
    });
    // --- End Generate Recipe Logic ---


    // --- 4. Save Recipe Function (Unchanged but i18n-aware) ---
    const saveRecipe = async (title, content) => {
        try {
            const response = await fetch('/save_favorite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content }),
            });
            const result = await response.json();
            showToast(result.message || (response.ok ? getI18nString('saved_success') : getI18nString('save_failed')), response.ok ? 'success' : 'error');
        } catch (error) {
            console.error("Error saving favorite:", error);
            showToast(getI18nString('save_error'), 'error');
        }
    };
    // --- End Save ---


    // --- 5. Read Aloud Toggle Function (i18n-aware) ---
    const toggleReadAloud = (readBtn, rawText) => {
         if (!readBtn || !rawText) return;
         const readAloudText = getI18nString('read_label');
         const stopReadingText = getI18nString('stop_label');

         if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            readBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i> ${readAloudText}`;
            readBtn.classList.remove('active');
        } else {
            const cleanText = rawText
                .replace(/## (.*)/g, '$1.')
                .replace(/### (.*)/g, '$1.')
                .replace(/\* (.*)/g, '$1.')
                .replace(/\d+\. (.*)/g, '$1.');

            const utterance = new SpeechSynthesisUtterance(cleanText);

            // Set utterance language to match UI preference where possible
            const lang = getCurrentLanguage();
            if (lang === 'hi') utterance.lang = 'hi-IN';
            else if (lang === 'kn') utterance.lang = 'kn-IN';
            else utterance.lang = 'en-US';

            utterance.onend = () => {
                if(document.body.contains(readBtn)){
                    readBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i> ${readAloudText}`;
                    readBtn.classList.remove('active');
                }
            };
            utterance.onerror = (event) => {
                console.error('Speech synthesis error:', event.error);
                showToast(getI18nString('read_error'), 'error');
                 if(document.body.contains(readBtn)){
                    readBtn.innerHTML = `<i class="fa-solid fa-volume-high"></i> ${readAloudText}`;
                    readBtn.classList.remove('active');
                 }
            };

            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);

            readBtn.innerHTML = `<i class="fa-solid fa-stop-circle"></i> ${stopReadingText}`;
            readBtn.classList.add('active');
        }
    };
    // --- End Read Aloud ---


    // Set initial UI language from session/localStorage if available
    (function syncInitialLanguage() {
        try {
            const preferred = localStorage.getItem('last_language');
            if (preferred && langSelect) {
                langSelect.value = preferred;
            }
            updateUILabels();
            updateRecognitionLang();
        } catch (e) {}
    })();

} // End of initDashboard


/**
 * Initializes all functionality for the Favorites page (Unchanged, i18n-aware)
 */
function initFavorites() {
    const recipeBodies = document.querySelectorAll('.recipe-body');
    recipeBodies.forEach(body => {
        const markdown = body.dataset.markdownContent;
        const contentWithoutTitle = markdown.substring(markdown.indexOf('\n') + 1);
        try {
             body.innerHTML = marked.parse(contentWithoutTitle);
        } catch (e) {
            console.error("Error parsing markdown for favorite:", e);
            body.innerHTML = `<p style='color: red;'>${getI18nString('unexpected_error')}</p>`;
        }
    });

    const deleteButtons = document.querySelectorAll('.delete-favorite-btn');
    deleteButtons.forEach(button => {
        button.addEventListener('click', async function() {
            const recipeId = this.dataset.recipeId;
            const card = this.closest('.recipe-card');

            if (!recipeId || !card) {
                console.error("Could not find recipe ID or card element for deletion.");
                showToast(getI18nString('unexpected_error'), "error");
                return;
            }

            if (confirm(getI18nString('delete_confirm'))) {
                try {
                    const response = await fetch(`/delete_favorite/${recipeId}`, { method: 'POST' });

                    if (!response.ok) {
                        let errorMsg = `Server responded with status: ${response.status}`;
                        try { const errorData = await response.json(); errorMsg = errorData.message || errorMsg; } catch (e) {}
                        throw new Error(errorMsg);
                    }

                    const result = await response.json();

                    if (result.status === 'success') {
                        card.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
                        card.style.transform = 'scale(0.9)';
                        card.style.opacity = '0';
                        setTimeout(() => card.remove(), 300);
                        showToast(result.message || getI18nString('saved_success'));
                    } else {
                        showToast(result.message || getI18nString('unexpected_error'), 'error');
                    }
                } catch (error) {
                    console.error("Error during favorite deletion fetch:", error);
                    showToast(`${getI18nString('unexpected_error')} ${error.message}`, 'error');
                }
            }
        });
    });
} // End of initFavorites


/**
 * Helper function to show a non-blocking toast notification (i18n-aware)
 */
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-times-circle'}"></i> ${escapeHtml(message)}`;
    document.body.appendChild(toast);

    setTimeout(() => { toast.classList.add('show'); }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => { if (document.body.contains(toast)) { document.body.removeChild(toast); } }, 500);
    }, 3000);
}

/**
 * Small helper to escape HTML when injecting user/server strings
 */
function escapeHtml(unsafe) {
    if (!unsafe && unsafe !== 0) return '';
    return String(unsafe)
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}
