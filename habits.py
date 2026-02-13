from flask import Blueprint, request, jsonify
from models import db, Habit, HabitLog
from datetime import datetime


habits_bp = Blueprint('habits', __name__)

@habits_bp.route('/', methods=['GET'])
def get_habits():
    habits = Habit.query.all()
    # Can filter by life_area or goal via query params if needed
    return jsonify([habit.to_dict() for habit in habits])

@habits_bp.route('/', methods=['POST'])
def create_habit():
    data = request.get_json()
    title = data.get('title')
    
    if not title:
        return jsonify({'error': 'Title is required'}), 400
        
    new_habit = Habit(
        title=title,
        frequency=data.get('frequency', 'Daily'),
        life_area_id=data.get('life_area_id'),
        goal_id=data.get('goal_id'),
        streak=0
    )
    
    db.session.add(new_habit)
    db.session.commit()
    return jsonify(new_habit.to_dict()), 201

@habits_bp.route('/<int:id>', methods=['PUT'])
def update_habit(id):
    habit = Habit.query.get_or_404(id)
    data = request.get_json()
    
    habit.title = data.get('title', habit.title)
    habit.frequency = data.get('frequency', habit.frequency)
    habit.life_area_id = data.get('life_area_id', habit.life_area_id)
    habit.goal_id = data.get('goal_id', habit.goal_id)
    
    # Manually updating streak might be rare via PUT, usually auto-calced
    if 'streak' in data:
        habit.streak = data['streak']
        
    db.session.commit()
    return jsonify(habit.to_dict())

@habits_bp.route('/<int:id>', methods=['DELETE'])
def delete_habit(id):
    habit = Habit.query.get_or_404(id)
    # Cascade delete logs? Or manual handle. SQLAlchemy usually cascades if configured, but let's be safe
    HabitLog.query.filter_by(habit_id=id).delete()
    db.session.delete(habit)
    db.session.commit()
    return jsonify({'message': 'Habit deleted'})

@habits_bp.route('/<int:id>/log', methods=['POST'])
def toggle_habit_log(id):
    habit = Habit.query.get_or_404(id)
    data = request.get_json()
    date_str = data.get('date')
    
    if not date_str:
        return jsonify({'error': 'Date is required'}), 400
        
    log_date = datetime.strptime(date_str, '%Y-%m-%d').date()
    
    existing_log = HabitLog.query.filter_by(habit_id=id, date=log_date).first()
    
    if existing_log:
        db.session.delete(existing_log)
        action = 'removed'
    else:
        new_log = HabitLog(habit_id=id, date=log_date, status='Completed')
        db.session.add(new_log)
        action = 'added'
        
    # Recalculate streak (Simple version: consecutive days ending today/yesterday)
    # For now, just simplistic increment logic or fully recalc? 
    # Let's keep streak simple in model or recalc here.
    # Recalc logic is complex, let's skip deep streak recalc for this iteration 
    # and rely on the grid to show truth.
    
    db.session.commit()
    return jsonify({'message': f'Log {action}', 'action': action, 'habit': habit.to_dict()})

@habits_bp.route('/grid', methods=['GET'])
def get_habit_grid():
    habits = Habit.query.all()
    # Return habits with their logs
    result = []
    for h in habits:
        h_dict = h.to_dict()
        h_dict['logs'] = {log.date.isoformat(): log.status for log in h.logs}
        result.append(h_dict)
    return jsonify(result)
