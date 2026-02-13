from flask import Blueprint, request, jsonify
from models import db, Task, UserSettings
from datetime import datetime, date, timedelta

tasks_bp = Blueprint('tasks', __name__)
# Allow requests with or without trailing slash
@tasks_bp.before_request
def clear_trailing():
    rp = request.path
    if rp != '/' and rp.endswith('/'):
        return None


@tasks_bp.route('/', methods=['GET'])
def get_tasks():
    life_area_id = request.args.get('life_area_id')
    date_str = request.args.get('date')
    
    query = Task.query.filter_by(is_deleted=False)
    
    if date_str:
        try:
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            query = query.filter_by(due_date=target_date)
        except ValueError:
            return jsonify({'error': 'Invalid date format'}), 400
            
    if life_area_id:
        query = query.filter_by(life_area_id=life_area_id)
        
    tasks = query.all()
    
    return jsonify([task.to_dict() for task in tasks])

@tasks_bp.route('/', methods=['POST'])
def add_task():
    data = request.json
    try:
        new_task = Task(
            title=data['title'],
            description=data.get('description', ''),
            priority=data.get('priority', 'Medium'),
            due_date=datetime.strptime(data['due_date'], '%Y-%m-%d').date(),
            due_time=datetime.strptime(data['due_time'], '%H:%M').time() if data.get('due_time') else None,
            life_area_id=data.get('life_area_id')
        )
        db.session.add(new_task)
        db.session.commit()
        return jsonify(new_task.to_dict()), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@tasks_bp.route('/<int:id>', methods=['PUT'])
def update_task(id):
    task = Task.query.get_or_404(id)
    data = request.json
    
    if 'status' in data:
        # Check for streak update if completing
        if task.status != 'Completed' and data['status'] == 'Completed':
            update_streak(task.due_date)
        task.status = data['status']
        
    if 'title' in data: task.title = data['title']
    if 'description' in data: task.description = data['description']
    if 'priority' in data: task.priority = data['priority']
    
    db.session.commit()
    return jsonify(task.to_dict())

@tasks_bp.route('/<int:id>', methods=['DELETE'])
def delete_task(id):
    task = Task.query.get_or_404(id)
    task.is_deleted = True
    db.session.commit()
    return jsonify({'message': 'Task moved to bin'})

def update_streak(task_date):
    settings = UserSettings.query.first()
    if not settings:
        settings = UserSettings(current_streak=0, longest_streak=0, last_completed_date=None)
        db.session.add(settings)
    
    today = date.today()
    # Only update streak if the task completed is for today (or retroactively? usually streaks imply doing it ON the day)
    # Let's assume you must complete a task due today (or earlier?) to keep streak.
    # Simple logic: If you complete a task today, and you haven't yet, check yesterday.
    
    if task_date <= today: # Completing a past task might count if done today? Usually streak is "Did I use the app today/finish a task today?"
        # The prompt says "Track consecutive days of task completion".
        # This implies: Day 1: Completed a task. Day 2: Completed a task. Streak = 2.
        # It usually cares about the *action* date, not the task *due* date.
        # But for a planner, completing a task DUE today on today counts.
        # I will stick to: If you complete a task today, we update the streak based on the last time you completed a task.
        
        # Actually, let's look at `last_completed_date`.
        current_streak_date = settings.last_completed_date
        
        if current_streak_date == today:
            return # Already counted for today
            
        yesterday = today - timedelta(days=1)
        
        if current_streak_date == yesterday:
            settings.current_streak += 1
        else:
            settings.current_streak = 1 # Reset or start new
            
        settings.last_completed_date = today
        if settings.current_streak > settings.longest_streak:
            settings.longest_streak = settings.current_streak
            
        db.session.commit()
