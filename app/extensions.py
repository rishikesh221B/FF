from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager

# Future: add migrate, limiter, etc.

db = SQLAlchemy()
login_manager = LoginManager()
login_manager.login_view = 'main.login'


def init_extensions(app):
    """Initialize all Flask extensions with the app."""
    db.init_app(app)
    login_manager.init_app(app)
