
import sys
import os

file_path = 'c:/Users/gupta/OneDrive/Desktop/FocusFlow/frontend/js/app.js'

if not os.path.exists(file_path):
    print(f"Error: File not found at {file_path}")
    sys.exit(1)

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Injection 1: renderGoals
target1 = "async renderGoals() {"
replacement1 = "async renderGoals() {\n        console.log('Rendering Goals & Habits... (Debug)');"
content = content.replace(target1, replacement1)

# Injection 2: saveHabit
target2 = "async saveHabit() {"
replacement2 = "async saveHabit() {\n        console.log('Saving Habit... (Debug)');"
content = content.replace(target2, replacement2)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Injected logs successfully.")
