from apscheduler.schedulers.background import BackgroundScheduler
from models import db, Task
from datetime import datetime

def check_reminders(app):
    with app.app_context():
        # Find tasks due soon that haven't been reminded
        # For this MVP, we just print to console.
        now = datetime.now()
        # logic...
        print(f"Checking reminders at {now}")
        # In real app: send email/notification

def start_scheduler(app):
    scheduler = BackgroundScheduler()
    scheduler.add_job(lambda: check_reminders(app), 'interval', minutes=5)
    scheduler.start()
