import os, logging, uuid, re
from .services import ai_service
from flask import Blueprint, render_template, request, jsonify, flash, redirect, url_for, session, make_response, current_app
from flask_login import login_user, logout_user, login_required, current_user
from .models import User, FavoriteRecipe
from .extensions import db

main = Blueprint('main', __name__)
logger = logging.getLogger(__name__)

def validate_input(val, pattern, min_len=1, max_len=None):
    if not val or len(val) < min_len or (max_len and len(val) > max_len): return False
    return re.match(pattern, val) is not None if pattern else True

def is_valid_username(u): return validate_input(u, r"^[a-zA-Z0-9_.-]+$", 3, 100)
def is_valid_email(e): return validate_input(e, r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")
def is_valid_phone(p): return len(re.sub(r'\D', '', p)) == 10
def is_strong_password(pwd): return (len(pwd) >= 8 and 
    re.search(r"[a-z]", pwd) and re.search(r"[A-Z]", pwd) and 
    re.search(r"\d", pwd) and re.search(r"[@$!%*?&]", pwd))


@main.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username, email, phone = request.form.get('username', '').strip(), request.form.get('email', '').strip(), request.form.get('phone_number', '').strip()
        password = request.form.get('password', '')
        errors = []
        
        if not is_valid_username(username): errors.append('Invalid username: 3-100 chars (letters, numbers, _, -, . only).')
        if not is_valid_email(email): errors.append('Invalid email format.')
        if not is_valid_phone(phone): errors.append('Invalid phone: exactly 10 digits.')
        if not is_strong_password(password): errors.append('Weak password: 8+ chars with upper, lower, number, and @$!%*?&.')
        
        if not errors and (User.query.filter_by(username=username).first() or User.query.filter_by(email=email).first()):
            errors.append('Username or email already registered.')
        
        if errors:
            for msg in errors: flash(msg)
            return render_template('register.html', username=username, email=email, phone_number=phone)
        
        user = User(username=username, email=email, phone_number=re.sub(r'\D', '', phone))
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        flash('Registration successful! Please log in.')
        return redirect(url_for('main.login'))
    return render_template('register.html')



@main.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        user = User.query.filter_by(username=request.form.get('username')).first()
        if user and user.check_password(request.form.get('password')):
            session.clear()
            login_user(user)
            return redirect(url_for('main.dashboard'))
        flash('Invalid username or password.')
        return redirect(url_for('main.login'))
    return render_template('login.html')

@main.route('/logout')
@login_required
def logout():
    logout_user()
    session.clear()
    flash('Logged out.')
    return redirect(url_for('main.index'))

@main.route('/')
def index():
    return render_template('index.html')

@main.route('/dashboard')
@login_required
def dashboard():
    ingredients = session.get('current_ingredients', [])
    recipe_text = session.get('last_generated_recipe', None)
    recipe_title = session.get('last_recipe_title', 'My Generated Recipe')
    
    resp = make_response(render_template('dashboard.html', username=current_user.username, 
                                         ingredients=ingredients, last_recipe=recipe_text, 
                                         last_recipe_title=recipe_title))
    resp.headers.update({'Cache-Control': 'no-cache, no-store, must-revalidate', 
                        'Pragma': 'no-cache', 'Expires': '0'})
    return resp


@main.route('/update_ingredients', methods=['POST'])
@login_required
def update_ingredients():
    data, action, ing = request.json, request.json.get('action'), request.json.get('ingredient', '').strip().lower()
    if not action or not ing: return jsonify({'error': 'Missing action or ingredient'}), 400
    
    ingredients = session.get('current_ingredients', [])
    if action == 'add' and ing not in ingredients: ingredients.append(ing)
    elif action == 'remove' and ing in ingredients: ingredients.remove(ing)
    session['current_ingredients'] = ingredients
    return jsonify({'ingredients': ingredients})

@main.route('/set_language', methods=['POST'])
@login_required
def set_language():
    data = request.json
    language = data.get('language', 'en').lower()
    # Validate language code
    valid_languages = ['en', 'hi', 'ta', 'kn']
    if language in valid_languages:
        session['last_language'] = language
        return jsonify({'status': 'success', 'language': language})
    return jsonify({'status': 'error', 'message': 'Invalid language code'}), 400

@main.route('/generate_recipe', methods=['POST'])
@login_required
def generate_recipe():
    session.pop('last_generated_recipe', None)
    session.pop('last_recipe_title', None)
    payload = request.json or {}
    lang = (payload.get('language') or 'en').lower()
    print(f"DEBUG: Received language in generate_recipe: {lang}")  # Debug logging
    if lang not in ('en','hi','ta','kn'): lang = 'en'

    ingredients = session.get('current_ingredients', []) or [i.strip() for i in (payload.get('ingredients') if payload else []) if i.strip()]
    if not ingredients: return jsonify({'error': 'No ingredients provided.'}), 400

    status, text = ai_service.generate_recipe(ingredients, language=lang)
    if status == 'error': return jsonify({'error': text}), 500
    if status == 'invalid': 
        invalid = text.replace('INVALID_INGREDIENTS:', '').strip()
        return jsonify({'error': f'Invalid items: {invalid}'}), 400

    session['last_generated_recipe'] = text
    session['last_recipe_title'] = ai_service.extract_title(text)
    session['last_language'] = lang

    def _strip_markdown(md: str) -> str:
        """Convert Markdown to plain text for cleaner TTS pronunciation."""
        if not md:
            return ''
        # Remove code fences/backticks
        cleaned = re.sub(r"`{1,3}.*?`{1,3}", " ", md, flags=re.DOTALL)
        # Remove images/links [text](url)
        cleaned = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", cleaned)
        cleaned = re.sub(r"\[[^\]]*\]\([^)]*\)", lambda m: m.group(0).split(']')[0][1:], cleaned)
        # Headings: keep text, drop #'s
        cleaned = re.sub(r"^#{1,6}\s*", "", cleaned, flags=re.MULTILINE)
        # Lists: replace bullets/asterisks with pause
        cleaned = re.sub(r"^[\-*+]\s*", "", cleaned, flags=re.MULTILINE)
        # Emphasis markers * _ ** __
        cleaned = re.sub(r"[*_]{1,3}", "", cleaned)
        # Collapse multiple spaces/newlines
        cleaned = re.sub(r"\n{2,}", "\n", cleaned)
        cleaned = re.sub(r"\s{2,}", " ", cleaned)
        return cleaned.strip()

    def _localize_headings(text: str, language: str) -> str:
        """Replace English section headings with localized equivalents for speech only."""
        if language not in ('hi','ta'):
            return text
        # Map of headings: English -> localized
        mappings = {
            'hi': {
                'Ingredients': 'सामग्री',
                'Instructions': 'विधि',
                'Recipe': 'रेसिपी'
            },
            'ta': {
                'Ingredients': 'பொருட்கள்',
                'Instructions': 'வழிமுறைகள்',
                'Recipe': 'செய்முறை'
            }
        }
        table = mappings.get(language, {})
        def repl(match: re.Match) -> str:
            word = match.group(1)
            return table.get(word, word)
        # Replace standalone heading words (case-sensitive) on their own lines
        localized = re.sub(r"^(Ingredients|Instructions|Recipe)\b", repl, text, flags=re.MULTILINE)
        return localized

    audio_url = None
    # Skip TTS generation for Kannada language
    if lang != 'kn':
        try:
            from app.services.tts_service import get_tts_service
            from app.services.storage import get_storage

            filename = f"{uuid.uuid4().hex}.mp3"
            storage = get_storage(current_app.config['AUDIO_OUTPUT_DIR'])
            audio_path = storage.final_path(filename)
            tts = get_tts_service()
            tts_input = _strip_markdown(text)
            tts_input = _localize_headings(tts_input, lang)
            success, msg = tts.synthesize_text_to_file(tts_input, audio_path, language=lang)
            audio_url = f"/static/tts/{filename}" if success else None
            if not success:
                logger.warning(f"TTS failed: {msg}")
        except Exception as e:
            logger.error(f"TTS error: {e}")
    return jsonify({'recipe': text, 'audio_url': audio_url, 'language': lang})


@main.route('/save_favorite', methods=['POST'])
@login_required
def save_favorite():
    data = request.json
    title = data.get('title')
    content = data.get('content')

    if not title or not content:
        return jsonify({'status': 'error', 'message': 'Missing title or content.'}), 400 # Removed _()

    new_favorite = FavoriteRecipe(title=title, content=content, author=current_user)
    db.session.add(new_favorite)
    db.session.commit()
    return jsonify({'status': 'success', 'message': 'Recipe saved to favorites!'}) # Removed _()

@main.route('/favorites')
@login_required
def favorites():
    fav_recipes = FavoriteRecipe.query.filter_by(user_id=current_user.id).order_by(FavoriteRecipe.id.desc()).all()
    response = make_response(render_template('favorites.html', recipes=fav_recipes))
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response


@main.route('/delete_favorite/<int:recipe_id>', methods=['POST'])
@login_required
def delete_favorite(recipe_id):
    recipe = FavoriteRecipe.query.get_or_404(recipe_id)
    if recipe.author != current_user:
        return jsonify({'status': 'error', 'message': 'Unauthorized action.'}), 403 # Removed _()

    try:
        db.session.delete(recipe)
        db.session.commit()
        return jsonify({'status': 'success', 'message': 'Favorite recipe deleted!'}) # Removed _()
    except Exception as e:
        db.session.rollback()
        print(f"Database error during favorite deletion: {e}")
        return jsonify({'status': 'error', 'message': 'Could not delete recipe due to a server error.'}), 500 # Removed _()