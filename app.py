from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from models import db
from routes.tasks import tasks_bp
from routes.notes import notes_bp
from routes.analytics import analytics_bp
from routes.export import export_bp
from routes.bin import bin_bp
from routes.life_areas import life_areas_bp
from routes.goals import goals_bp
from routes.habits import habits_bp
from routes.reflections import reflections_bp
from routes.focus import focus_bp

def create_app():
    app = Flask(__name__, static_url_path='', static_folder='static')
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///planner.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    CORS(app, resources={r"/*": {"origins": "*"}})
    db.init_app(app)
    
    app.register_blueprint(tasks_bp, url_prefix='/api/tasks')
    app.register_blueprint(notes_bp, url_prefix='/api/notes')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(export_bp, url_prefix='/api/export')
    app.register_blueprint(bin_bp, url_prefix='/api/bin')
    app.register_blueprint(life_areas_bp, url_prefix='/api/life-areas')
    app.register_blueprint(goals_bp, url_prefix='/api/goals')
    app.register_blueprint(habits_bp, url_prefix='/api/habits')
    app.register_blueprint(reflections_bp, url_prefix='/api/reflections')
    app.register_blueprint(focus_bp, url_prefix='/api/focus')

    
    with app.app_context():
        db.create_all()
        
    @app.route('/')
    def index():
        return render_template('index.html')

    @app.errorhandler(404)
    def not_found(e):
        if request.path.startswith('/api'):
            return jsonify({'error': 'Not Found', 'path': request.path}), 404
        return "404 Not Found", 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({'error': 'Internal Server Error', 'details': str(e)}), 500
        
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=8000, debug=True)
