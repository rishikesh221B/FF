import os
import logging
from typing import Optional, Type
from flask import Flask
from dotenv import load_dotenv

from .config import Config
from .extensions import init_extensions, db, login_manager

load_dotenv()

def create_app(config_class: Optional[Type[Config]] = None):
    """Simplified application factory using a single Config class."""
    app = Flask(__name__)
    app.config.from_object(config_class or Config)

    # Configure logging
    log_level_name = app.config.get('LOG_LEVEL', 'INFO').upper()
    log_level = getattr(logging, log_level_name, logging.INFO)
    logging.basicConfig(level=log_level, format='[%(asctime)s] %(levelname)s in %(module)s: %(message)s')
    logging.getLogger('google.generativeai').setLevel(logging.WARNING)

    # Initialize extensions
    init_extensions(app)

    # Register blueprints
    from .routes import main as main_blueprint
    app.register_blueprint(main_blueprint)

    # User loader for login manager
    @login_manager.user_loader
    def load_user(user_id):
        from .models import User
        return User.query.get(int(user_id))

    return app