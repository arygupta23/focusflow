from flask import Blueprint, request, jsonify
from models import db, LifeArea

life_areas_bp = Blueprint('life_areas', __name__)

@life_areas_bp.route('/', methods=['GET'])
def get_life_areas():
    areas = LifeArea.query.all()
    return jsonify([area.to_dict() for area in areas])

@life_areas_bp.route('/', methods=['POST'])
def create_life_area():
    data = request.get_json()
    name = data.get('name')
    color = data.get('color', '#10B981')
    icon = data.get('icon', 'activity')
    
    if not name:
        return jsonify({'error': 'Name is required'}), 400
        
    new_area = LifeArea(name=name, color=color, icon=icon)
    db.session.add(new_area)
    db.session.commit()
    return jsonify(new_area.to_dict()), 201

@life_areas_bp.route('/<int:id>', methods=['PUT'])
def update_life_area(id):
    area = LifeArea.query.get_or_404(id)
    data = request.get_json()
    
    area.name = data.get('name', area.name)
    area.color = data.get('color', area.color)
    area.icon = data.get('icon', area.icon)
    
    db.session.commit()
    return jsonify(area.to_dict())

@life_areas_bp.route('/<int:id>', methods=['DELETE'])
def delete_life_area(id):
    area = LifeArea.query.get_or_404(id)
    db.session.delete(area)
    db.session.commit()
    return jsonify({'message': 'Life Area deleted'})
