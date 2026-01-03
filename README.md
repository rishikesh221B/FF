# Fork & Formula

Minimal Flask application that generates AI-driven recipes from pantry ingredients and provides optional text-to-speech (TTS) audio. Now supports multilingual recipe generation and audio in:

* English (en)
* Hindi (hi)
* Kannada (kn)

## Features
* Ingredient list management (session-based)
* Gemini model recipe generation with validation phase
* Per-language localized prompts (English, Hindi, Kannada)
* ElevenLabs TTS with per-language voice mapping (fallback to default voice)
* Save favorite recipes
* Simple synchronous architecture (no Celery/Redis)

## Environment Variables
Create a `.env` file (or set via OS) containing:

```
GOOGLE_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash   # optional override
ELEVENLABS_API_KEY=your_eleven_labs_key

# Default voice (used when language-specific voice not set)
TTS_VOICE=alloy

# Optional per-language voices (recommended to ensure proper accent/pronunciation)
TTS_VOICE_EN=alloy
TTS_VOICE_HI=<elevenlabs_hindi_voice_id>
TTS_VOICE_KN=<elevenlabs_kannada_voice_id>

SECRET_KEY=replace_with_secure_random_value
```

If a specific language voice is missing, the app falls back to `TTS_VOICE`.

## Running
1. Install dependencies:
	```
	pip install -r requirements.txt
	```
2. Export / set environment variables or create `.env` (use python-dotenv if included).
3. Start the Flask app (example):
	```
	python run.py
	```
4. Log in / register, add ingredients, choose a language from the dropdown, and click Generate.

## Multilingual Behavior
* Validation phrase (invalid ingredient list) always returned with `INVALID_INGREDIENTS:` prefix for consistent parsing.
* Headings (`### Ingredients`, `### Instructions`) are kept in English for structural consistency; lists/instructions localize.
* Session stores `last_language` so dashboard defaults to previously used language.

## Voice Mapping Notes
ElevenLabs voices require valid voice IDs. Test a voice quickly with a small curl request or through their dashboard. If you see repeated 404 errors, verify the voice ID or permissions.

## Future Improvements (Suggestions)
* Add basic rate limiting on generation endpoint.
* Expand language coverage (e.g., Spanish, Tamil) by adding prompt blocks and voice IDs.
* Client-side persistence of language already implemented; could add user profile field for preferred language.
* Markdown sanitization / allow-list rendering for additional security.

## License
Proprietary / Internal Use (adjust as needed).
