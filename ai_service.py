from collections import Counter
from datetime import date, timedelta

def get_insights(tasks):
    if not tasks:
        return "Not enough data for insights yet. Start by adding some tasks!"
    
    today = date.today()
    completed_tasks = [t for t in tasks if t.status == 'Completed']
    pending_tasks = [t for t in tasks if t.status != 'Completed']
    overdue_tasks = [t for t in pending_tasks if t.due_date and t.due_date < today]
    
    insights = []
    
    # 1. Productive Day Analysis
    if completed_tasks:
        days = [t.due_date.strftime('%A') for t in completed_tasks if t.due_date]
        if days:
            common_day = Counter(days).most_common(1)[0][0]
            insights.append(f"🔥 You are most productive on {common_day}s.")

    # 2. Burnout Detection (High overdue count)
    high_priority_overdue = len([t for t in overdue_tasks if t.priority == 'High'])
    if high_priority_overdue > 3:
        insights.append(f"⚠️ Burnout Risk: You have {high_priority_overdue} high-priority overdue tasks. Focus on clearing these today.")
    
    # 3. Life Area neglect
    # Assuming we can access life_area relationship (might require joined load or access in loop if lazy)
    # Ideally passed in, but eager loading is default in our simple association? 
    # Actually models says lazy=True. Accessing t.life_area might trigger queries.
    # For now, let's skip complex relation access to avoid performance hit in loop without session context info here.
    
    # 4. Procrastination check
    if len(overdue_tasks) > len(completed_tasks) and len(completed_tasks) > 5:
        insights.append("📉 Pattern Detected: You're accumulating more tasks than you complete. Try the 2-minute rule.")

    # 5. Positive Reinforcement
    if not overdue_tasks and pending_tasks:
        insights.append("✨ Great job keeping up! You have no overdue tasks.")
        
    if not insights:
        insights.append("💡 Keep tracking your tasks to unlock more personalized insights.")
        
    # Return the most critical insight first
    return insights[0] if insights else "Stay consistent!"
