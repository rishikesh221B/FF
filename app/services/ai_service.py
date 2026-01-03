import os, re, logging
import google.generativeai as genai
from typing import List, Tuple

logger = logging.getLogger(__name__)
_model = None

def _get_model():
    global _model
    if _model: return _model
    api_key = os.environ.get("GOOGLE_API_KEY")
    if not api_key: logger.warning("GOOGLE_API_KEY not set"); return None
    try:
        genai.configure(api_key=api_key)
        _model = genai.GenerativeModel(os.environ.get('GEMINI_MODEL', 'gemini-2.5-flash'))
    except Exception as e: logger.error(f"Gemini config failed: {e}"); _model = None
    return _model

BASE_PROMPT_EN = """You are 'Fork & Formula', an AI chef assistant. Validate ingredients then generate a recipe in English.

User's Items: {ingredients}

PHASE 1: VALIDATION
1. Check if all items are food ingredients.
2. If any are NOT food items: STOP and respond ONLY with: `INVALID_INGREDIENTS: [list them]`
3. If all are valid, proceed to Phase 2.

PHASE 2: RECIPE (Only if Phase 1 passed)
1. Title starting with `## ` using only validated ingredients.
2. List all ingredients under `### Ingredients`.
3. Provide clear step-by-step instructions under `### Instructions`.
4. Use Markdown. Keep content concise and culinary accurate.
"""

BASE_PROMPT_HI = """आप 'Fork & Formula' एक AI शेफ सहायक हैं। सामग्री जाँचें और फिर हिन्दी में रेसिपी बनाएँ।

उपयोगकर्ता की सामग्री: {ingredients}

चरण 1: सत्यापन
1. जाँचें कि सभी मद खाने योग्य सामग्री हैं।
2. यदि कोई आइटम भोजन नहीं है: केवल यह लौटाएँ `INVALID_INGREDIENTS: [सूची]`
3. यदि सब वैध हैं तो चरण 2 पर जाएँ।

चरण 2: रेसिपी (केवल यदि चरण 1 सफल हो)
1. `## ` से शुरू होने वाला शीर्षक (validated सामग्री से)।
2. सामग्री सूची `### Ingredients` शीर्षक के अंतर्गत (शीर्षक अंग्रेज़ी हेडर रखें, सूची हिंदी में)।
3. निर्देश `### Instructions` के अंतर्गत क्रमबद्ध चरणों में।
4. Markdown प्रयोग करें। स्पष्ट और संक्षिप्त रहें।
"""

BASE_PROMPT_TA = """நீங்கள் 'Fork & Formula' எனும் AI சமையல் உதவியாளர். பொருட்களை சரிபார்த்து பின்னர் தமிழில் ரெசிபி உருவாக்குங்கள்.

பயனரின் பொருட்கள்: {ingredients}

நிலை 1: சரிபார்ப்பு
1. அனைத்து பொருட்களும் உணவுப் பொருட்கள் என்பதை சரிபார்க்கவும்.
2. ஏதேனும் உணவு அல்லாத பொருள் இருந்தால்: `INVALID_INGREDIENTS: [பட்டியல்]` மட்டும் திரும்ப அனுப்பவும்.
3. அனைத்தும் சரியாக இருந்தால் நிலை 2க்கு செல்லவும்.

நிலை 2: ரெசிபி (நிலை 1 வெற்றியானால் மட்டும்)
1. `## ` இல் தொடங்கும் தலைப்பு (சரிபார்க்கப்பட்ட பொருட்களை மட்டும் பயன்படுத்தி).
2. `### Ingredients` கீழ் பொருட்கள் பட்டியல் (தலைப்பு ஆங்கிலத்தில், பட்டியல் தமிழில்).
3. `### Instructions` கீழ் வரிசையான தெளிவான படிகள்.
4. Markdown பயன்படுத்தவும். தெளிவாகவும் சுருக்கமாகவும் இருக்கவும்.
"""

BASE_PROMPT_KN = """ನೀವು 'Fork & Formula' ಎಂಬ AI ಅಡುಗೆ ಸಹಾಯಕ. ಪದಾರ್ಥಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ರೆಸಿಪಿಯನ್ನು ರಚಿಸಿ.

ಬಳಕೆದಾರರ ಪದಾರ್ಥಗಳು: {ingredients}

ಹಂತ 1: ಪರಿಶೀಲನೆ
1. ಎಲ್ಲಾ ವಸ್ತುಗಳು ಆಹಾರ ಪದಾರ್ಥಗಳು ಎಂದು ಪರಿಶೀಲಿಸಿ.
2. ಯಾವುದೇ ಅಲ್ಲದಿದ್ದಲ್ಲಿ: `INVALID_INGREDIENTS: [ಪಟ್ಟಿ]` ಮಾತ್ರ ಮರಳಿಸಿ.
3. ಎಲ್ಲಾ ಸರಿಯಿದ್ದಲ್ಲಿ ಹಂತ 2ಕ್ಕೆ ಹೋಗಿ.

ಹಂತ 2: ರೆಸಿಪಿ (ಹಂತ 1 ಯಶಸ್ವಿಯಾದಲ್ಲಿ ಮಾತ್ರ)
1. `## ` ನೊಂದಿಗೆ ಶೀರ್ಷಿಕೆ (ಪರಿಶೀಲಿಸಿದ ಪದಾರ್ಥಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ).
2. `### Ingredients` ಅಡಿಯಲ್ಲಿ ಪದಾರ್ಥಗಳ ಪಟ್ಟಿ (ಶೀರ್ಷಿಕೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ, ಪಟ್ಟಿ ಕನ್ನಡದಲ್ಲಿ).
3. `### Instructions` ಅಡಿಯಲ್ಲಿ ಕ್ರಮವಾರು ಸ್ಪಷ್ಟ ಹಂತಗಳು.
4. Markdown ಬಳಸಿ. ಸ್ಪಷ್ಟವಾಗಿ ಮತ್ತು ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಇರಿ.
"""

LANG_PROMPTS = {
    'en': BASE_PROMPT_EN,
    'hi': BASE_PROMPT_HI,
    'ta': BASE_PROMPT_TA,
    'kn': BASE_PROMPT_KN,
}

def generate_recipe(ingredients: List[str], language: str = 'en') -> Tuple[str, str]:
    model = _get_model()
    if not model: return 'error', 'AI model not configured.'

    lang = (language or 'en').lower()
    print(f"DEBUG: AI service received language: {lang}")  # Debug logging
    if lang not in LANG_PROMPTS: 
        print(f"DEBUG: Language {lang} not found in LANG_PROMPTS, falling back to 'en'")  # Debug logging
        lang = 'en'  # fallback

    cleaned = [ing.strip() for ing in ingredients if ing.strip()]
    if not cleaned: return 'error', 'No valid ingredients provided.'

    prompt = LANG_PROMPTS[lang].format(ingredients=", ".join(cleaned)) + "\nBegin Phase 1."  # end signal
    print(f"DEBUG: Using prompt for language {lang}: {prompt[:200]}...")  # Debug logging (first 200 chars)
    try:
        resp = model.generate_content(prompt)
        text = (resp.parts[0].text if hasattr(resp, 'parts') and resp.parts else resp.text).strip()
        if not text: return 'error', 'Empty response from AI.'
        return ('invalid', text) if text.startswith('INVALID_INGREDIENTS:') else ('ok', text)
    except Exception:
        logger.exception("Gemini failed"); return 'error', 'Failed to generate content.'

def extract_title(recipe: str) -> str:
    try:
        match = re.search(r"^## (.*)$", recipe, re.MULTILINE)
        return match.group(1).strip() if match else 'Generated Recipe'
    except: return 'Generated Recipe'
