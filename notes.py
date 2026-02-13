from flask import Blueprint, request, jsonify
from models import db, Note
from datetime import datetime

notes_bp = Blueprint('notes', __name__)

@notes_bp.route('/', methods=['GET'])
def get_notes():
    date_str = request.args.get('date')
    if date_str:
        try:
            target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            notes = Note.query.filter_by(date=target_date, is_deleted=False).all()
        except ValueError:
            return jsonify({'error': 'Invalid date format'}), 400
    else:
        notes = Note.query.filter_by(is_deleted=False).order_by(Note.date.desc()).all()
    
    return jsonify([note.to_dict() for note in notes])

@notes_bp.route('/', methods=['POST'])
def add_note():
    data = request.json
    try:
        new_note = Note(
            title=data.get('title', 'Daily Note'),
            content=data['content'],
            date=datetime.strptime(data['date'], '%Y-%m-%d').date()
        )
        db.session.add(new_note)
        db.session.commit()
        return jsonify(new_note.to_dict()), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@notes_bp.route('/<int:id>', methods=['DELETE'])
def delete_note(id):
    note = Note.query.get_or_404(id)
    note.is_deleted = True
    db.session.commit()
    return jsonify({'message': 'Note moved to bin'})
