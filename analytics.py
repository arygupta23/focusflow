from flask import Blueprint, jsonify
from models import db, Task, UserSettings
from sqlalchemy import func
from datetime import date, timedelta
from services.ai_service import get_insights

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/summary', methods=['GET'])
def get_summary():
    today = date.today()
    settings = UserSettings.query.first()
    
    # Daily Stats
    daily_tasks = Task.query.filter_by(due_date=today).all()
    total_daily = len(daily_tasks)
    completed_daily = len([t for t in daily_tasks if t.status == 'Completed'])
    percentage = (completed_daily / total_daily * 100) if total_daily > 0 else 0
    
    # Weekly Stats (last 7 days)
    weekly_data = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_tasks = Task.query.filter_by(due_date=day).all()
        day_total = len(day_tasks)
        day_completed = len([t for t in day_tasks if t.status == 'Completed'])
        weekly_data.append({
            'date': day.isoformat(),
            'total': day_total,
            'completed': day_completed
        })
    
    # AI Insight
    all_tasks = Task.query.all()
    insight = get_insights(all_tasks)
    
    # Status Counts
    total_completed = len([t for t in all_tasks if t.status == 'Completed'])
    total_pending = len([t for t in all_tasks if t.status != 'Completed'])
    # Simplified status logic
    status_counts = {
        'completed': total_completed,
        'pending': total_pending,
        'high_priority_pending': len([t for t in all_tasks if t.status != 'Completed' and t.priority == 'High'])
    }
    
    # Calculate Weekly Avg
    avg_percentage = 0
    if weekly_data:
        total_p = 0
        days_with_tasks = 0
        for day in weekly_data:
            if day['total'] > 0:
                total_p += (day['completed'] / day['total'] * 100)
                days_with_tasks += 1
        if days_with_tasks > 0:
            avg_percentage = total_p / days_with_tasks
        
    return jsonify({
        'daily_percentage': round(percentage, 1),
        'streak': settings.current_streak if settings else 0,
        'longest_streak': settings.longest_streak if settings else 0,
        'weekly_progress': weekly_data,
        'weekly_avg': round(avg_percentage, 1),
        'status_counts': status_counts,
        'daily_tip': "Focus on High Priority tasks first!",
        'ai_insight': insight
        })

@analytics_bp.route('/activity', methods=['GET'])
def get_activity():
    today = date.today()
    start_date = today - timedelta(days=365)
    
    # Query for completed tasks in the last year
    # optimizing with direct SQLAlchemy aggregation would be better for performance, 
    # but for local app with <10k tasks, python iteration is fine and safer for cross-db compatibility (sqlite date handling)
    tasks = Task.query.filter(
        Task.status == 'Completed',
        Task.due_date >= start_date
    ).all()
    
    # Aggregate
    activity = {}
    for task in tasks:
        d_str = task.due_date.isoformat()
        activity[d_str] = activity.get(d_str, 0) + 1
        
    return jsonify(activity)
