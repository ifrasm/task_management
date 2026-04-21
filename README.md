# IT Task Manager

A task management web application for IT infrastructure teams. Designed for administrators to assign tasks to team members with daily reminders via MS Teams.

## Features

- **User Authentication**: Separate login for administrator and team members
- **Task Management**: Create, edit, delete, and assign tasks with priorities and due dates
- **Role-based Access**:
  - Administrator: Can manage all tasks, assign to team members, manage team
  - Team Members: Can only view and update their assigned tasks
- **Daily Reminders**: Automatic notifications for tasks due today, tomorrow, and overdue
- **MS Teams Integration**: Configure webhook to receive notifications in MS Teams channel
- **Dashboard**: Overview of task statistics and status
- **Notifications**: In-app notification system with unread badges

## Tech Stack

- **Backend**: Python Flask with SQLite database
- **Frontend**: Pure HTML/CSS/JavaScript (served by Flask)
- **Authentication**: JWT tokens

## Getting Started

### Prerequisites

- Python 3.8 or higher

### Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the application:
   ```bash
   python app.py
   ```

5. Open your browser and go to: `http://localhost:5000`

### Default Login

The application creates a default administrator account on first run:

- **Email**: leader@itteam.com
- **Password**: admin123

## MS Teams Integration

To receive daily reminders in MS Teams:

1. Go to your MS Teams channel
2. Click on "..." and select "Manage channel"
3. Click on "Connectors" and find "Incoming Webhook"
4. Configure and copy the webhook URL
5. In the app, go to Settings and paste the webhook URL
6. Click "Test Notification" to verify the connection

The app will send daily reminders at 9:00 AM for:
- Tasks due today
- Tasks due tomorrow
- Overdue tasks

## Project Structure

```
tasks_management/
├── backend/
│   ├── app.py           # Main Flask application
│   ├── requirements.txt # Python dependencies
│   └── database.sqlite  # SQLite database (created on first run)
├── frontend/
│   └── dist/
│       └── index.html   # Frontend UI
├── SPEC.md              # Project specification
└── README.md            # This file
```

## API Endpoints

- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `GET /api/tasks` - Get tasks (filtered by role)
- `POST /api/tasks` - Create task (leader only)
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (leader only)
- `GET /api/users` - Get users (leader only)
- `POST /api/users` - Create user (leader only)
- `DELETE /api/users/:id` - Delete user (leader only)
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET/PUT /api/settings/webhook` - MS Teams webhook settings

## License

MIT
