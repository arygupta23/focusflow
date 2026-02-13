from flask import Blueprint, jsonify, request
from models import db, Task, Note

bin_bp = Blueprint('bin', __name__)

@bin_bp.route('/', methods=['GET'])
def get_deleted_items():
    deleted_tasks = Task.query.filter_by(is_deleted=True).all()
    deleted_notes = Note.query.filter_by(is_deleted=True).all()
    
    tasks_data = [t.to_dict() for t in deleted_tasks]
    notes_data = [n.to_dict() for n in deleted_notes]
    
    # Add a 'type' field to distinguish in frontend
    for t in tasks_data: t['type'] = 'task'
    for n in notes_data: n['type'] = 'note'
    
    # Sort by deleted time? We didn't add deleted_at, so maybe just ID desc
    return jsonify(tasks_data + notes_data)

@bin_bp.route('/restore/<string:type>/<int:id>', methods=['PUT'])
def restore_item(type, id):
    if type == 'task':
        item = Task.query.get_or_404(id)
    elif type == 'note':
        item = Note.query.get_or_404(id)
    else:
        return jsonify({'error': 'Invalid type'}), 400
        
    item.is_deleted = False
    db.session.commit()
    return jsonify({'message': f'{type} restored'})

@bin_bp.route('/delete/<string:type>/<int:id>', methods=['DELETE'])
def permanent_delete(type, id):
    if type == 'task':
        item = Task.query.get_or_404(id)
    elif type == 'note':
        item = Note.query.get_or_404(id)
    else:
        return jsonify({'error': 'Invalid type'}), 400
        
    db.session.delete(item)
    db.session.commit()
    return jsonify({'message': f'{type} permanently deleted'})
