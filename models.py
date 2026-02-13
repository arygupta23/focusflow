from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.sql import func
from datetime import datetime

db = SQLAlchemy()

class LifeArea(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False) # e.g., Health, Career
    color = db.Column(db.String(20), default='#10B981') # Hex code
    icon = db.Column(db.String(50), default='activity') # Feather icon name
    
    # Relationships
    goals = db.relationship('Goal', backref='life_area', lazy=True)
    habits = db.relationship('Habit', backref='life_area', lazy=True)
    tasks = db.relationship('Task', backref='life_area', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'color': self.color,
            'icon': self.icon,
            'task_count': len(self.tasks)
        }

class Goal(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    target_date = db.Column(db.Date, nullable=True)
    status = db.Column(db.String(20), default='Active') # Active, Completed, Archived
    life_area_id = db.Column(db.Integer, db.ForeignKey('life_area.id'), nullable=True)
    
    habits = db.relationship('Habit', backref='goal', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'target_date': self.target_date.isoformat() if self.target_date else None,
            'status': self.status,
            'life_area_id': self.life_area_id
        }

class Habit(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    frequency = db.Column(db.String(50), default='Daily') # Daily, Weekly, Custom
    streak = db.Column(db.Integer, default=0)
    
    life_area_id = db.Column(db.Integer, db.ForeignKey('life_area.id'), nullable=True)
    goal_id = db.Column(db.Integer, db.ForeignKey('goal.id'), nullable=True)
    
    tasks = db.relationship('Task', backref='habit', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'frequency': self.frequency,
            'streak': self.streak,
            'life_area_id': self.life_area_id,
            'goal_id': self.goal_id,
            'completion_rate': self.calculate_completion_rate()
        }

    def calculate_completion_rate(self):
        total_logs = len(self.logs)
        if total_logs == 0: return 0
        completed = sum(1 for log in self.logs if log.status == 'Completed')
        return int((completed / total_logs) * 100)

class HabitLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    habit_id = db.Column(db.Integer, db.ForeignKey('habit.id'), nullable=False)
    date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(20), default='Completed') # Completed, Skipped
    
    habit = db.relationship('Habit', backref='logs', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'habit_id': self.habit_id,
            'date': self.date.isoformat(),
            'status': self.status
        }

class Reflection(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False)
    content = db.Column(db.Text, nullable=True) # JSON or simple text
    mood_score = db.Column(db.Integer, default=5) # 1-10
    sentiment = db.Column(db.String(50), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), server_default=func.now())

    def to_dict(self):
        return {
            'id': self.id,
            'date': self.date.isoformat(),
            'content': self.content,
            'mood_score': self.mood_score,
            'sentiment': self.sentiment
        }

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    priority = db.Column(db.String(20), default='Medium') # Low, Medium, High
    due_date = db.Column(db.Date, nullable=False)
    due_time = db.Column(db.Time, nullable=True)
    status = db.Column(db.String(20), default='Pending') # Pending, Completed, Skipped
    created_at = db.Column(db.DateTime(timezone=True), server_default=func.now())
    reminder_sent = db.Column(db.Boolean, default=False)
    is_deleted = db.Column(db.Boolean, default=False)
    
    # New Fields
    difficulty_score = db.Column(db.Integer, default=1) # 1-5, for burnout calc
    life_area_id = db.Column(db.Integer, db.ForeignKey('life_area.id'), nullable=True)
    habit_id = db.Column(db.Integer, db.ForeignKey('habit.id'), nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'priority': self.priority,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'due_time': self.due_time.isoformat() if self.due_time else None,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'reminder_sent': self.reminder_sent,
            'is_deleted': self.is_deleted,
            'difficulty_score': self.difficulty_score,
            'life_area_id': self.life_area_id,
            'habit_id': self.habit_id
        }

class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), default="Daily Note")
    content = db.Column(db.Text, nullable=False)
    date = db.Column(db.Date, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), server_default=func.now())
    is_deleted = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'date': self.date.isoformat() if self.date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'is_deleted': self.is_deleted
        }

class UserSettings(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    current_streak = db.Column(db.Integer, default=0)
    longest_streak = db.Column(db.Integer, default=0)
    last_completed_date = db.Column(db.Date, nullable=True)

    def to_dict(self):
        return {
            'current_streak': self.current_streak,
            'longest_streak': self.longest_streak,
            'last_completed_date': self.last_completed_date.isoformat() if self.last_completed_date else None
        }

class FocusSession(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    duration_minutes = db.Column(db.Integer, nullable=False)
    completed_at = db.Column(db.DateTime(timezone=True), server_default=func.now())
    type = db.Column(db.String(50), default='Focus') # Focus, Break
    task_id = db.Column(db.Integer, db.ForeignKey('task.id'), nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'duration_minutes': self.duration_minutes,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'type': self.type,
            'task_id': self.task_id
        }
