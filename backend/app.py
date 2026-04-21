from flask import Flask, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
import os
from functools import wraps

app = Flask(__name__, static_folder='../frontend/dist')
CORS(app)

# Configuration
app.config['SECRET_KEY'] = os.environ.get('JWT_SECRET', 'it-task-manager-secret-key-2024')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.sqlite'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Models
class User(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(256), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(20), default='member')
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)

class Task(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    priority = db.Column(db.String(20), default='medium')
    status = db.Column(db.String(20), default='pending')
    dueDate = db.Column(db.DateTime, nullable=False)
    category = db.Column(db.String(50), default='General')
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    updatedAt = db.Column(db.DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    assignee_id = db.Column(db.String(36), db.ForeignKey('user.id'))
    created_by_id = db.Column(db.String(36), db.ForeignKey('user.id'))

    assignee = db.relationship('User', foreign_keys=[assignee_id], backref='assigned_tasks')
    creator = db.relationship('User', foreign_keys=[created_by_id], backref='created_tasks')

class Comment(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    content = db.Column(db.Text, nullable=False)
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    task_id = db.Column(db.String(36), db.ForeignKey('task.id'), nullable=False)
    user_id = db.Column(db.String(36), db.ForeignKey('user.id'), nullable=False)

    user = db.relationship('User', backref='comments')
    task = db.relationship('Task', backref=db.backref('comments', lazy=True, cascade="all, delete-orphan"))

class Notification(db.Model):
    id = db.Column(db.String(36), primary_key=True)
    type = db.Column(db.String(50), nullable=False)
    message = db.Column(db.Text, nullable=False)
    task_id = db.Column(db.String(36))
    read = db.Column(db.Boolean, default=False)
    createdAt = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    user_id = db.Column(db.String(36), db.ForeignKey('user.id'))

    user = db.relationship('User', backref='notifications')

class Settings(db.Model):
    key = db.Column(db.String(50), primary_key=True)
    value = db.Column(db.Text)

# Helper functions
def generate_id():
    import uuid
    return str(uuid.uuid4())

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(' ')[1]
            except IndexError:
                return jsonify({'error': 'Invalid token format'}), 401

        if not token:
            return jsonify({'error': 'No token provided'}), 401

        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            current_user = User.query.get(data['user_id'])
            if not current_user:
                return jsonify({'error': 'User not found'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401

        return f(current_user, *args, **kwargs)
    return decorated

def leader_required(f):
    @wraps(f)
    def decorated(current_user, *args, **kwargs):
        if current_user.role != 'leader':
            return jsonify({'error': 'Access denied'}), 403
        return f(current_user, *args, **kwargs)
    return decorated

# Auth routes
@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password, password):
        return jsonify({'error': 'Invalid credentials'}), 401

    token = jwt.encode({
        'user_id': user.id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }, app.config['SECRET_KEY'], algorithm='HS256')

    return jsonify({
        'token': token,
        'user': {
            'id': user.id,
            'email': user.email,
            'name': user.name,
            'role': user.role
        }
    })

@app.route('/api/auth/me', methods=['GET'])
@token_required
def get_current_user(current_user):
    return jsonify({
        'id': current_user.id,
        'email': current_user.email,
        'name': current_user.name,
        'role': current_user.role
    })

# User routes
@app.route('/api/users', methods=['GET'])
@token_required
@leader_required
def get_users(current_user):
    users = User.query.order_by(User.createdAt.desc()).all()
    return jsonify([{
        'id': u.id,
        'email': u.email,
        'name': u.name,
        'role': u.role,
        'createdAt': u.createdAt.isoformat() if u.createdAt else None
    } for u in users])

@app.route('/api/users', methods=['POST'])
@token_required
@leader_required
def create_user(current_user):
    data = request.get_json()

    if not data.get('email') or not data.get('password') or not data.get('name'):
        return jsonify({'error': 'Email, password, and name required'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400

    user = User(
        id=generate_id(),
        email=data['email'],
        password=generate_password_hash(data['password']),
        name=data['name'],
        role=data.get('role', 'member')
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({
        'id': user.id,
        'email': user.email,
        'name': user.name,
        'role': user.role
    }), 201

@app.route('/api/users/<user_id>', methods=['DELETE'])
@token_required
@leader_required
def delete_user(current_user, user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    if user.role == 'leader':
        return jsonify({'error': 'Cannot delete leader'}), 400

    # Delete user's notifications
    Notification.query.filter_by(user_id=user_id).delete()

    # Unassign tasks
    Task.query.filter_by(assignee_id=user_id).update({'assignee_id': None})

    db.session.delete(user)
    db.session.commit()

    return jsonify({'message': 'User deleted'})

# Task routes
@app.route('/api/tasks', methods=['GET'])
@token_required
def get_tasks(current_user):
    status = request.args.get('status')
    priority = request.args.get('priority')
    assignee_id = request.args.get('assigneeId')
    search = request.args.get('search')

    query = db.session.query(Task)
    
    if search and search.strip():
        query = query.filter(Task.title.ilike(f'%{search}%') | Task.description.ilike(f'%{search}%'))
    
    # Members only see their assigned tasks
    if current_user.role == 'member':
        query = query.filter(Task.assignee_id == current_user.id)
    
    if status and status.strip():
        query = query.filter(Task.status == status)
    
    if priority and priority.strip():
        print(f"Filtering by priority: {priority}")
        query = query.filter(Task.priority == priority)
        
    if assignee_id and assignee_id.strip():
        query = query.filter(Task.assignee_id == assignee_id)

    tasks = query.order_by(Task.dueDate.asc()).all()
    print(f"Found {len(tasks)} tasks after filtering")

    return jsonify([{
        'id': t.id,
        'title': t.title,
        'description': t.description,
        'priority': t.priority,
        'status': t.status,
        'category': t.category,
        'dueDate': t.dueDate.isoformat(),
        'createdAt': t.createdAt.isoformat() if t.createdAt else None,
        'updatedAt': t.updatedAt.isoformat() if t.updatedAt else None,
        'assignee': {
            'id': t.assignee.id,
            'name': t.assignee.name,
            'email': t.assignee.email
        } if t.assignee else None,
        'creator': {
            'id': t.creator.id,
            'name': t.creator.name,
            'email': t.creator.email
        } if t.creator else None,
        'commentCount': len(t.comments)
    } for t in tasks])

@app.route('/api/tasks/<task_id>', methods=['GET'])
@token_required
def get_task(current_user, task_id):
    task = Task.query.get(task_id)
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    # Members can only view their assigned tasks
    if current_user.role == 'member' and task.assignee_id != current_user.id:
        return jsonify({'error': 'Access denied'}), 403

    return jsonify({
        'id': task.id,
        'title': task.title,
        'description': task.description,
        'priority': task.priority,
        'status': task.status,
        'category': task.category,
        'dueDate': task.dueDate.isoformat(),
        'createdAt': task.createdAt.isoformat() if task.createdAt else None,
        'updatedAt': task.updatedAt.isoformat() if task.updatedAt else None,
        'assigneeId': task.assignee_id,
        'assignee': {
            'id': task.assignee.id,
            'name': task.assignee.name,
            'email': task.assignee.email
        } if task.assignee else None,
        'creator': {
            'id': task.creator.id,
            'name': task.creator.name,
            'email': task.creator.email
        } if task.creator else None
    })

@app.route('/api/tasks', methods=['POST'])
@token_required
@leader_required
def create_task(current_user):
    data = request.get_json()

    if not data.get('title') or not data.get('dueDate'):
        return jsonify({'error': 'Title and due date required'}), 400

    task = Task(
        id=generate_id(),
        title=data['title'],
        description=data.get('description'),
        priority=data.get('priority', 'medium'),
        status=data.get('status', 'pending'),
        category=data.get('category', 'General'),
        dueDate=datetime.datetime.fromisoformat(data['dueDate'].replace('Z', '+00:00')),
        assignee_id=data.get('assigneeId'),
        created_by_id=current_user.id
    )
    db.session.add(task)

    # Create notification for assignee
    if data.get('assigneeId'):
        assignee = User.query.get(data['assigneeId'])
        if assignee:
            notification = Notification(
                id=generate_id(),
                type='task_assigned',
                message=f"New task assigned: {task.title} (Due: {task.dueDate.strftime('%Y-%m-%d')})",
                task_id=task.id,
                user_id=assignee.id
            )
            db.session.add(notification)

    db.session.commit()

    # Return full task
    task = Task.query.get(task.id)
    return jsonify({
        'id': task.id,
        'title': task.title,
        'description': task.description,
        'priority': task.priority,
        'status': task.status,
        'dueDate': task.dueDate.isoformat(),
        'createdAt': task.createdAt.isoformat() if task.createdAt else None,
        'assignee': {
            'id': task.assignee.id,
            'name': task.assignee.name,
            'email': task.assignee.email
        } if task.assignee else None,
        'creator': {
            'id': task.creator.id,
            'name': task.creator.name,
            'email': task.creator.email
        } if task.creator else None
    }), 201

@app.route('/api/tasks/<task_id>', methods=['PUT'])
@token_required
def update_task(current_user, task_id):
    task = Task.query.get(task_id)
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    # Members can only update their assigned tasks
    if current_user.role == 'member' and task.assignee_id != current_user.id:
        return jsonify({'error': 'Access denied'}), 403

    data = request.get_json()

    # Store previous status for notification
    previous_status = task.status

    if 'title' in data:
        task.title = data['title']
    if 'description' in data:
        task.description = data['description']
    if 'priority' in data:
        task.priority = data['priority']
    if 'status' in data:
        task.status = data['status']
    if 'dueDate' in data:
        task.dueDate = datetime.datetime.fromisoformat(data['dueDate'].replace('Z', '+00:00'))
    if 'category' in data:
        task.category = data['category']

    # Only leader can change assignee
    if current_user.role == 'leader' and 'assigneeId' in data:
        task.assignee_id = data['assigneeId'] or None

    # Notify on status change
    if 'status' in data and data['status'] != previous_status:
        leader = User.query.filter_by(role='leader').first()
        if leader:
            notification = Notification(
                id=generate_id(),
                type='status_changed',
                message=f'Task "{task.title}" status changed to {data["status"]}',
                task_id=task.id,
                user_id=leader.id
            )
            db.session.add(notification)

    db.session.commit()
    return jsonify({'message': 'Task updated'})

@app.route('/api/tasks/<task_id>/comments', methods=['GET'])
@token_required
def get_comments(current_user, task_id):
    comments = Comment.query.filter_by(task_id=task_id).order_by(Comment.createdAt.asc()).all()
    return jsonify([{
        'id': c.id,
        'content': c.content,
        'createdAt': c.createdAt.isoformat(),
        'user': {
            'id': c.user.id,
            'name': c.user.name
        }
    } for c in comments])

@app.route('/api/tasks/<task_id>/comments', methods=['POST'])
@token_required
def create_comment(current_user, task_id):
    data = request.get_json()
    if not data.get('content'):
        return jsonify({'error': 'Comment content required'}), 400
    
    comment = Comment(
        id=generate_id(),
        content=data['content'],
        task_id=task_id,
        user_id=current_user.id
    )
    db.session.add(comment)
    db.session.commit()
    
    return jsonify({
        'id': comment.id,
        'content': comment.content,
        'createdAt': comment.createdAt.isoformat(),
        'user': {
            'id': current_user.id,
            'name': current_user.name
        }
    }), 201

@app.route('/api/tasks/<task_id>', methods=['DELETE'])
@token_required
@leader_required
def delete_task(current_user, task_id):
    task = Task.query.get(task_id)
    if not task:
        return jsonify({'error': 'Task not found'}), 404

    # Delete related notifications
    Notification.query.filter_by(task_id=task_id).delete()

    db.session.delete(task)
    db.session.commit()

    return jsonify({'message': 'Task deleted'})

# Notification routes
@app.route('/api/notifications', methods=['GET'])
@token_required
def get_notifications(current_user):
    notifications = Notification.query.filter_by(user_id=current_user.id).order_by(
        Notification.createdAt.desc()
    ).limit(50).all()

    return jsonify([{
        'id': n.id,
        'type': n.type,
        'message': n.message,
        'taskId': n.task_id,
        'read': n.read,
        'createdAt': n.createdAt.isoformat() if n.createdAt else None
    } for n in notifications])

@app.route('/api/notifications/unread-count', methods=['GET'])
@token_required
def get_unread_count(current_user):
    count = Notification.query.filter_by(user_id=current_user.id, read=False).count()
    return jsonify({'count': count})

@app.route('/api/notifications/<notification_id>/read', methods=['PUT'])
@token_required
def mark_notification_read(current_user, notification_id):
    notification = Notification.query.get(notification_id)
    if not notification:
        return jsonify({'error': 'Notification not found'}), 404

    if notification.user_id != current_user.id:
        return jsonify({'error': 'Access denied'}), 403

    notification.read = True
    db.session.commit()

    return jsonify({
        'id': notification.id,
        'type': notification.type,
        'message': notification.message,
        'taskId': notification.task_id,
        'read': notification.read,
        'createdAt': notification.createdAt.isoformat() if notification.createdAt else None
    })

@app.route('/api/notifications/read-all', methods=['PUT'])
@token_required
def mark_all_notifications_read(current_user):
    Notification.query.filter_by(user_id=current_user.id, read=False).update({'read': True})
    db.session.commit()

    return jsonify({'message': 'All notifications marked as read'})

# Settings routes
@app.route('/api/settings/webhook', methods=['GET'])
@token_required
@leader_required
def get_webhook(current_user):
    setting = Settings.query.get('msteams_webhook')
    return jsonify({'webhookUrl': setting.value if setting else ''})

@app.route('/api/settings/webhook', methods=['PUT'])
@token_required
@leader_required
def update_webhook(current_user):
    data = request.get_json()
    webhook_url = data.get('webhookUrl', '')

    setting = Settings.query.get('msteams_webhook')
    if setting:
        setting.value = webhook_url
    else:
        setting = Settings(key='msteams_webhook', value=webhook_url)
        db.session.add(setting)

    db.session.commit()

    return jsonify({'message': 'Webhook URL updated'})

@app.route('/api/notifications/test-webhook', methods=['POST'])
@token_required
@leader_required
def test_webhook(current_user):
    import requests

    setting = Settings.query.get('msteams_webhook')
    if not setting or not setting.value:
        return jsonify({'error': 'Webhook URL not configured'}), 400

    message = {
        '@type': 'MessageCard',
        '@context': 'http://schema.org/extensions',
        'themeColor': '0D47A1',
        'summary': 'IT Task Manager Test',
        'sections': [{
            'activityTitle': 'IT Task Manager - Test Notification',
            'activitySubtitle': 'Webhook configured successfully!',
            'facts': [
                {'name': 'Status', 'value': 'Test successful'},
                {'name': 'Time', 'value': datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
            ],
            'markdown': True
        }]
    }

    try:
        requests.post(setting.value, json=message, timeout=10)
        return jsonify({'message': 'Test notification sent'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Dashboard stats
@app.route('/api/dashboard/stats', methods=['GET'])
@token_required
def get_dashboard_stats(current_user):
    query = Task.query
    if current_user.role == 'member':
        query = query.filter_by(assignee_id=current_user.id)

    total = query.count()
    pending = query.filter_by(status='pending').count()
    in_progress = query.filter_by(status='in_progress').count()
    completed = query.filter_by(status='completed').count()

    today = datetime.datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow = today + datetime.timedelta(days=1)

    due_today = query.filter(
        Task.dueDate >= today,
        Task.dueDate < tomorrow,
        Task.status != 'completed'
    ).count()

    overdue = query.filter(
        Task.dueDate < today,
        Task.status != 'completed'
    ).count()

    return jsonify({
        'totalTasks': total,
        'pendingTasks': pending,
        'inProgressTasks': in_progress,
        'completedTasks': completed,
        'dueToday': due_today,
        'overdueTasks': overdue
    })

# Daily reminder scheduler (simplified - would need cron in production)
def send_ms_teams_notification(tasks, notification_type):
    import requests

    setting = Settings.query.get('msteams_webhook')
    if not setting or not setting.value:
        return

    if not tasks:
        return

    task_list = [{'name': t.title, 'value': f"Due: {t.dueDate.strftime('%Y-%m-%d')} | Priority: {t.priority}"} for t in tasks]

    title = {
        'overdue': 'OVERDUE Tasks',
        'due_today': 'Tasks Due Today',
        'due_tomorrow': 'Tasks Due Tomorrow'
    }.get(notification_type, 'Task Reminder')

    message = {
        '@type': 'MessageCard',
        '@context': 'http://schema.org/extensions',
        'themeColor': 'D32F2F' if notification_type == 'overdue' else 'FF6F00',
        'summary': f'IT Task Manager - {title}',
        'sections': [{
            'activityTitle': title,
            'activitySubtitle': f'{len(tasks)} task(s) require attention',
            'facts': task_list,
            'markdown': True
        }]
    }

    try:
        requests.post(setting.value, json=message, timeout=10)
    except Exception as e:
        print(f'MS Teams notification error: {e}')

def run_daily_reminder():
    """This function would be called by a scheduler in production"""
    today = datetime.datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    tomorrow = today + datetime.timedelta(days=1)
    day_after_tomorrow = tomorrow + datetime.timedelta(days=1)

    # Tasks due today
    due_today_tasks = Task.query.filter(
        Task.dueDate >= today,
        Task.dueDate < tomorrow,
        Task.status != 'completed'
    ).all()

    # Tasks due tomorrow
    due_tomorrow_tasks = Task.query.filter(
        Task.dueDate >= tomorrow,
        Task.dueDate < day_after_tomorrow,
        Task.status != 'completed'
    ).all()

    # Overdue tasks
    overdue_tasks = Task.query.filter(
        Task.dueDate < today,
        Task.status != 'completed'
    ).all()

    # Send MS Teams notifications
    if overdue_tasks:
        send_ms_teams_notification(overdue_tasks, 'overdue')
    if due_today_tasks:
        send_ms_teams_notification(due_today_tasks, 'due_today')
    if due_tomorrow_tasks:
        send_ms_teams_notification(due_tomorrow_tasks, 'due_tomorrow')

    # Create in-app notifications
    users = User.query.all()
    leader = next((u for u in users if u.role == 'leader'), None)

    tasks_by_user = {}
    for task in due_today_tasks + due_tomorrow_tasks + overdue_tasks:
        if task.assignee_id:
            if task.assignee_id not in tasks_by_user:
                tasks_by_user[task.assignee_id] = []
            tasks_by_user[task.assignee_id].append(task)

    for user_id, user_tasks in tasks_by_user.items():
        overdue_c = sum(1 for t in user_tasks if t.dueDate < today)
        today_c = sum(1 for t in user_tasks if today <= t.dueDate < tomorrow)
        tomorrow_c = sum(1 for t in user_tasks if tomorrow <= t.dueDate < day_after_tomorrow)

        message_parts = []
        if overdue_c > 0:
            message_parts.append(f'{overdue_c} overdue')
        if today_c > 0:
            message_parts.append(f'{today_c} due today')
        if tomorrow_c > 0:
            message_parts.append(f'{tomorrow_c} due tomorrow')

        if message_parts:
            notification = Notification(
                id=generate_id(),
                type='daily_reminder',
                message=f"Task Reminder: {', '.join(message_parts)}",
                user_id=user_id
            )
            db.session.add(notification)

    # Notify leader
    if leader:
        summary = f"Daily Summary: {len(overdue_tasks)} overdue, {len(due_today_tasks)} due today, {len(due_tomorrow_tasks)} due tomorrow"
        notification = Notification(
            id=generate_id(),
            type='daily_summary',
            message=summary,
            user_id=leader.id
        )
        db.session.add(notification)

    db.session.commit()

# Serve frontend static files
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    if path and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    return send_from_directory(app.static_folder, 'index.html')

# Initialize database
def init_db():
    with app.app_context():
        db.create_all()

        # Create default administrator if not exists
        leader = User.query.filter_by(role='leader').first()
        if not leader:
            leader = User(
                id=generate_id(),
                email='leader@itteam.com',
                password=generate_password_hash('admin123'),
                name='Administrator',
                role='leader'
            )
            db.session.add(leader)
            db.session.commit()
            print('Default administrator created: leader@itteam.com / admin123')

if __name__ == '__main__':
    init_db()

    # Run daily reminder check on startup (in production, use a proper scheduler)
    try:
        with app.app_context():
            run_daily_reminder()
    except Exception as e:
        print(f'Daily reminder check failed: {e}')

    app.run(debug=True, host='0.0.0.0', port=5000)
