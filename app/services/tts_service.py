import os, time, logging, requests
from typing import Tuple, Optional, Dict

logger = logging.getLogger(__name__)

class TTSService:
    def __init__(self, api_key: str, default_voice: str = 'alloy', voice_map: Optional[Dict[str, str]] = None):
        self.api_key = api_key
        self.default_voice = default_voice
        self.voice_map = voice_map or {}
        if not self.api_key:
            logger.warning("ELEVENLABS_API_KEY not set")

    def _voice_for_language(self, language: str) -> str:
        lang = (language or '').lower()
        return self.voice_map.get(lang) or self.default_voice

    def synthesize_text_to_file(self, text: str, out_path: str, language: str = 'en', retries: int = 3, backoff: float = 1.0) -> Tuple[bool, str]:
        if not self.api_key: return False, "API key missing"
        text = text.strip()
        if not text: return False, "Empty text"

        voice = self._voice_for_language(language)
        if language.lower() != 'en' and voice == self.default_voice and language.lower() not in self.voice_map:
            logger.warning(f"TTS fallback: no specific voice for language='{language}', using default='{voice}'")
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice}"
        headers = {'xi-api-key': self.api_key, 'Content-Type': 'application/json'}
        # Use multilingual model for non-English languages when possible
        model_id = 'eleven_turbo_v2' if language.lower() == 'en' else 'eleven_multilingual_v2'
        payload = {
            'text': text,
            'model_id': model_id,
            'voice_settings': {'stability': 0.5, 'similarity_boost': 0.5}
        }
        if language and language.lower() != 'en':
            payload['language_code'] = language.lower()

        for attempt in range(1, retries + 1):
            try:
                resp = requests.post(url, json=payload, headers=headers, timeout=60)
                if resp.status_code == 200:
                    with open(out_path, 'wb') as f:
                        f.write(resp.content)
                    logger.info(f"TTS success: language={language} voice={voice} model={model_id} bytes={len(resp.content)}")
                    return True, "ok"
                logger.warning(f"TTS attempt {attempt} failed (voice={voice}): {resp.status_code} {resp.text[:120]}")
            except Exception as e:
                logger.exception(f"TTS attempt {attempt} (voice={voice}): {e}")
            time.sleep(backoff * attempt)
        return False, "Failed after retries"

_tts_instance = None

def get_tts_service() -> TTSService:
    global _tts_instance
    if _tts_instance is None:
        voice_map = {
            'en': os.environ.get('TTS_VOICE_EN_ID') or os.environ.get('TTS_VOICE_EN') or os.environ.get('TTS_VOICE_ID') or os.environ.get('TTS_VOICE'),
            'hi': os.environ.get('TTS_VOICE_HI_ID') or os.environ.get('TTS_VOICE_HI'),
            'ta': os.environ.get('TTS_VOICE_TA_ID') or os.environ.get('TTS_VOICE_TA'),
            'kn': os.environ.get('TTS_VOICE_KN_ID') or os.environ.get('TTS_VOICE_KN'),
        }
        voice_map = {k: v for k, v in voice_map.items() if v}
        default_voice = os.environ.get('TTS_VOICE', 'alloy')
        api_key = os.environ.get('ELEVENLABS_API_KEY') or os.environ.get('ELEVEN_LABS_API_KEY')
        _tts_instance = TTSService(
            api_key,
            default_voice,
            voice_map=voice_map
        )
        logger.info(f"TTS initialized: default_voice={default_voice}, voice_map={voice_map}")
    return _tts_instance
