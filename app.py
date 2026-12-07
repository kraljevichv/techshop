from flask import Flask, render_template, redirect, url_for, request, flash, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from werkzeug.security import generate_password_hash, check_password_hash
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = 'mi_clave_secreta_para_luksic_2026'

# Usamos una ruta absoluta para asegurarnos de que la base de datos se cree 
# en la carpeta correcta del proyecto sin importar desde dónde ejecutes el comando.
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(BASE_DIR, "usuarios.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Inicialización de las extensiones vinculadas a la app
db = SQLAlchemy(app)
login_manager = LoginManager(app)
login_manager.login_view = 'login' # Redirecciona aquí si intentan entrar a un sitio protegido

# ==============================================================================
# 1. MODELO DE LA BASE DE DATOS (Estructura de la tabla)
# ==============================================================================
class Usuario(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)

@login_manager.user_loader
def load_user(user_id):
    # En las últimas versiones de SQLAlchemy se recomienda usar session.get() 
    # en lugar de query.get() para evitar advertencias de depreciación.
    return db.session.get(Usuario, int(user_id))

# ==============================================================================
# 2. RUTAS DE AUTENTICACIÓN
# ==============================================================================

@app.route('/registro', methods=['GET', 'POST'])
def registro():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        
        # Validación: Verificar si el usuario ya existe en la BD
        user_exists = Usuario.query.filter_by(username=username).first()
        if user_exists:
            flash('El nombre de usuario ya existe.', 'danger')
            return redirect(url_for('registro'))
            
        # Ciframos la contraseña antes de guardarla (Buena práctica de seguridad)
        hashed_password = generate_password_hash(password, method='scrypt')
        nuevo_usuario = Usuario(username=username, password=hashed_password)
        
        # Insertar en la base de datos y guardar cambios
        db.session.add(nuevo_usuario)
        db.session.commit()
        
        flash('Registro exitoso. Ahora puedes iniciar sesión.', 'success')
        return redirect(url_for('login'))
        
    return render_template('registro.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        
        usuario = Usuario.query.filter_by(username=username).first()
        
        # Verificamos que el usuario exista y la contraseña coincida con el hash
        if usuario and check_password_hash(usuario.password, password):
            login_user(usuario)
            return redirect(url_for('index'))
        else:
            flash('Credenciales incorrectas. Inténtalo de nuevo.', 'danger')
            
    return render_template('login.html')

@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('index'))

# ==============================================================================
# 3. RUTAS DEL E-COMMERCE Y API
# ==============================================================================

@app.route('/')
def index():
    return render_template('index.html')

# API simulada para que tu archivo app.js cargue los productos de forma asíncrona
@app.route('/api/productos')
def api_productos():
    productos = [
        {"id": 1, "nombre": "Notebook Development Pro", "precio": 899990, "imagen": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500"},
        {"id": 2, "nombre": "Teclado Mecánico RGB", "precio": 59990, "imagen": "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=500"},
        {"id": 3, "nombre": "Mouse Ergonómico Wireless", "precio": 39990, "imagen": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500"},
        {"id": 4, "nombre": "Monitor 27\" 4K UHD", "precio": 249990, "imagen": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500"}
    ]
    return jsonify(productos)

# ==============================================================================
# 4. ARRANQUE DE LA APLICACIÓN Y CREACIÓN DE BASE DE DATOS
# ==============================================================================

# Este bloque lee el contexto de la aplicación y fabrica físicamente 
# el archivo 'usuarios.db' con sus respectivas tablas si es que aún no existe.
with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True)