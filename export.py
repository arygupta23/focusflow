from flask import Blueprint, send_file
from models import Task
from fpdf import FPDF
import pandas as pd
import io

export_bp = Blueprint('export', __name__)

@export_bp.route('/pdf', methods=['GET'])
def export_pdf():
    tasks = Task.query.all()
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Helvetica", size=16)
    pdf.cell(200, 10, text="Productivity Report", new_x="LMARGIN", new_y="NEXT", align='C')
    pdf.set_font("Helvetica", size=12)
    
    for task in tasks:
        status = "[x]" if task.status == 'Completed' else "[ ]"
        line = f"{status} {task.due_date}: {task.title} ({task.priority})"
        pdf.cell(200, 10, text=line, new_x="LMARGIN", new_y="NEXT")
        
    # fpdf2 output to bytes
    pdf_bytes = pdf.output()
    return send_file(io.BytesIO(pdf_bytes), download_name='report.pdf', as_attachment=True)

@export_bp.route('/csv', methods=['GET'])
def export_csv():
    tasks = Task.query.all()
    if not tasks:
        return "No tasks to export", 400
        
    data = [{
        'ID': t.id,
        'Title': t.title,
        'Status': t.status,
        'Priority': t.priority,
        'Date': t.due_date,
        'Description': t.description
    } for t in tasks]
    
    df = pd.DataFrame(data)
    output = io.BytesIO()
    # encoding utf-8-sig for excel compatibility
    df.to_csv(output, index=False, encoding='utf-8-sig')
    output.seek(0)
    
    return send_file(output, download_name='tasks.csv', mimetype='text/csv', as_attachment=True)
