import os

class Config:
    """Single configuration class for the application.
    Set environment variables as needed; avoids multi-env complexity."""
    SECRET_KEY = os.environ.get('FLASK_SECRET_KEY') or 'dev-insecure-key'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'sqlite:///forkandformula.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    DEBUG = os.environ.get('FLASK_DEBUG', '0') in ('1', 'true', 'True')
    TESTING = False
    LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO')
    GEMINI_MODEL = os.environ.get('GEMINI_MODEL', 'gemini-2.5-flash')
    GEMINI_API_KEY = os.environ.get('GOOGLE_API_KEY')
    ELEVENLABS_API_KEY = os.environ.get('ELEVENLABS_API_KEY')
    TTS_VOICE = os.environ.get('TTS_VOICE', 'alloy')
    AUDIO_OUTPUT_DIR = os.environ.get('AUDIO_OUTPUT_DIR', 'app/static/tts')
