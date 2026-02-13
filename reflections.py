from flask import Blueprint, request, jsonify
from models import db, Reflection
from datetime import datetime, date

reflections_bp = Blueprint('reflections', __name__)

@reflections_bp.route('/', methods=['GET'])
def get_reflections():
    # Sort by date desc
    reflections = Reflection.query.order_by(Reflection.date.desc()).all()
    return jsonify([r.to_dict() for r in reflections])

@reflections_bp.route('/', methods=['POST'])
def create_reflection():
    data = request.get_json()
    content = data.get('content')
    mood_score = data.get('mood_score', 5)
    
    if not content:
        return jsonify({'error': 'Content is required'}), 400
    
    # Check if entry exists for today?
    # For now allow multiple or just new one. Let's create new.
    today = date.today()
    
    # Simple sentiment analysis (heuristic)
    sentiment = "Neutral"
    positive_words = ['good', 'great', 'happy', 'awesome', 'productive', 'accomplished']
    negative_words = ['bad', 'sad', 'tired', 'stressed', 'failed', 'hard']
    
    score = 0
    words = content.lower().split()
    for w in words:
        if w in positive_words: score += 1
        if w in negative_words: score -= 1
        
    if score > 0: sentiment = "Positive"
    elif score < 0: sentiment = "Negative"
    
    new_reflection = Reflection(
        date=today,
        content=content,
        mood_score=mood_score,
        sentiment=sentiment
    )
    
    db.session.add(new_reflection)
    db.session.commit()
    return jsonify(new_reflection.to_dict()), 201

@reflections_bp.route('/<int:id>', methods=['DELETE'])
def delete_reflection(id):
    reflection = Reflection.query.get_or_404(id)
    db.session.delete(reflection)
    db.session.commit()
    return jsonify({'message': 'Reflection deleted'})
