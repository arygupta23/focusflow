from flask import Blueprint, request, jsonify
from models import db, Goal, LifeArea
from datetime import datetime

goals_bp = Blueprint('goals', __name__)

@goals_bp.route('/', methods=['GET'])
def get_goals():
    goals = Goal.query.all()
    return jsonify([goal.to_dict() for goal in goals])

@goals_bp.route('/', methods=['POST'])
def create_goal():
    data = request.get_json()
    title = data.get('title')
    life_area_id = data.get('life_area_id')
    if life_area_id:
        try:
            life_area_id = int(life_area_id)
        except (ValueError, TypeError):
            life_area_id = None
    
    if not title:
        return jsonify({'error': 'Title is required'}), 400
        
    target_date = None
    if data.get('target_date'):
        try:
            target_date = datetime.strptime(data['target_date'], '%Y-%m-%d').date()
        except ValueError:
            pass # Handle invalid date gracefully or allow None

    new_goal = Goal(
        title=title,
        description=data.get('description'),
        target_date=target_date,
        life_area_id=life_area_id,
        status='Active'
    )
    
    db.session.add(new_goal)
    db.session.commit()
    return jsonify(new_goal.to_dict()), 201

@goals_bp.route('/<int:id>', methods=['PUT'])
def update_goal(id):
    goal = Goal.query.get_or_404(id)
    data = request.get_json()
    
    goal.title = data.get('title', goal.title)
    goal.description = data.get('description', goal.description)
    goal.status = data.get('status', goal.status)
    goal.life_area_id = data.get('life_area_id', goal.life_area_id)
    
    if data.get('target_date'):
        try:
             goal.target_date = datetime.strptime(data['target_date'], '%Y-%m-%d').date()
        except ValueError:
            pass

    db.session.commit()
    return jsonify(goal.to_dict())

@goals_bp.route('/<int:id>', methods=['DELETE'])
def delete_goal(id):
    goal = Goal.query.get_or_404(id)
    db.session.delete(goal)
    db.session.commit()
    return jsonify({'message': 'Goal deleted'})
