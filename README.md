# FocusFlow

FocusFlow is a comprehensive productivity planner application designed to help you manage tasks, projects, notes, and habits, while providing tools for focus and reflection. It combines a robust backend with a modern, responsive frontend to deliver a seamless user experience.

## Features

- **Dashboard**: Get an overview of your tasks, upcoming deadlines, and daily progress.
- **Task Management**: Create, edit, and organize tasks with priorities, due dates, and life areas.
- **Projects & Notes**: Manage complex projects and keep detailed notes.
- **Focus Timer**: A built-in timer to help you stay focused on your work sessions.
- **Analytics**: Visualize your productivity data with charts and graphs.
- **Life Areas**: Categorize your tasks and goals into different areas of your life (e.g., Work, Health, Personal).
- **Goals & Habits**: Set long-term goals and track your daily habits.
- **Reflections**: Record your thoughts and review your progress.
- **Recycle Bin**: Recover deleted items or permanently remove them.
- **Responsive Design**: optimized for various screen sizes.

## Technology Stack

### Backend
- **Framework**: Flask (Python)
- **Database**: SQLite (via SQLAlchemy)
- **Scheduling**: APScheduler
- **Data Processing**: Pandas
- **Server**: Waitress (Production WSGI server)

### Frontend
- **Structure**: HTML5
- **Styling**: TailwindCSS (via CDN)
- **Scripting**: Vanilla JavaScript
- **Charts**: Chart.js
- **Font**: Plus Jakarta Sans

## Prerequisites

- **Python 3.8+**: Ensure you have Python installed on your system.
- **pip**: Python package installer.

## Installation

1.  **Clone the Repository**
    ```bash
    git clone <repository-url>
    cd FocusFlow
    ```

2.  **Backend Setup**
    Navigate to the `backend` directory and set up a virtual environment.

    ```bash
    cd backend
    python -m venv venv
    ```

    Activate the virtual environment:
    -   **Windows**:
        ```bash
        venv\Scripts\activate
        ```
    -   **macOS/Linux**:
        ```bash
        source venv/bin/activate
        ```

3.  **Install Dependencies**
    ```bash
    pip install -r requirements.txt
    ```

## Usage

### Running the Application (Windows)

The easiest way to start the application on Windows is to use the provided batch script.

1.  Double-click `start_app.bat` in the root directory.
2.  Open your browser and navigate to `http://localhost:8000`.

### Running Manually

1.  Activate the virtual environment (if not already active).
2.  Run the Flask application:
    ```bash
    python backend/app.py
    ```
3.  Open your browser and navigate to `http://localhost:8000`.

### Resetting the Database

If you encounter database schema errors (e.g., "500 Internal Server Error" after an update), you can use the reset tool.

**Warning**: This will delete all your data!

1.  Close the running application.
2.  Run `fix_db_schema.bat`.
3.  Restart the application using `start_app.bat`.

## Project Structure

```
FocusFlow/
├── backend/            # Flask backend
│   ├── app.py          # Application entry point
│   ├── models.py       # Database models
│   ├── routes/         # API endpoints
│   ├── static/         # Static files (served by Flask)
│   ├── templates/      # HTML templates
│   └── requirements.txt
├── frontend/           # Frontend source files
│   ├── index.html
│   └── js/
├── start_app.bat       # Startup script for Windows
└── fix_db_schema.bat   # Database reset utility
```

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any improvements or bug fixes.

## License

[License Name] - See the LICENSE file for details.
