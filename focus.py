from flask import Blueprint, request, jsonify
from models import db, FocusSession
from datetime import date, datetime
from sqlalchemy import func

focus_bp = Blueprint('focus', __name__)

@focus_bp.route('/', methods=['POST'])
def log_session():
    data = request.json
    try:
        session = FocusSession(
            duration_minutes=data.get('duration_minutes'),
            type=data.get('type', 'Focus'),
            task_id=data.get('task_id')
        )
        db.session.add(session)
        db.session.commit()
        return jsonify(session.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@focus_bp.route('/stats', methods=['GET'])
def get_stats():
    today = date.today()
    # Filter sessions for today
    sessions = FocusSession.query.filter(
        func.date(FocusSession.completed_at) == today,
        FocusSession.type == 'Focus'
    ).all()
    
    total_minutes = sum(s.duration_minutes for s in sessions)
    count = len(sessions)
    
    return jsonify({
        'today_minutes': total_minutes,
        'today_sessions': count
    })
