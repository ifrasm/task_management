# IT Task Manager - Specification Document

## 1. Project Overview

**Project Name:** IT Task Manager
**Type:** Full-stack Web Application
**Core Functionality:** A task management system for IT infrastructure administrators to assign, track, and receive daily reminders about tasks assigned to team members, with MS Teams integration for notifications.
**Target Users:** IT Infrastructure Administrator and IT Support Team Members

---

## 2. UI/UX Specification

### Layout Structure

**Pages:**
1. **Login Page** - Authentication for administrator and team members
2. **Dashboard** - Overview of tasks (different views for leader vs members)
3. **Task Management** - Create, edit, delete, and assign tasks
4. **My Tasks** - Personal task view for team members
5. **Team Tasks** - View all team tasks (leader only)
6. **Notifications** - View notification history

**Responsive Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Visual Designx

**Color Palette:**
- Primary: `#0D47A1` (Deep Blue - corporate IT feel)
- Primary Light: `#1976D2`
- Primary Dark: `#0A3065`
- Secondary: `#00897B` (Teal - success/completed)
- Accent: `#FF6F00` (Amber - warnings/urgent)
- Error: `#D32F2F` (Red)
- Background: `#F5F7FA` (Light gray)
- Surface: `#FFFFFF` (White cards)
- Text Primary: `#212121`
- Text Secondary: `#757575`
- Border: `#E0E0E0`

**Typography:**
- Font Family: `'Inter', 'Segoe UI', sans-serif`
- Headings:
  - H1: 28px, weight 700
  - H2: 24px, weight 600
  - H3: 20px, weight 600
  - H4: 16px, weight 600
- Body: 14px, weight 400
- Small: 12px, weight 400

**Spacing System:**
- Base unit: 8px
- XS: 4px, SM: 8px, MD: 16px, LG: 24px, XL: 32px, XXL: 48px

**Visual Effects:**
- Card shadows: `0 2px 8px rgba(0,0,0,0.08)`
- Hover shadows: `0 4px 16px rgba(0,0,0,0.12)`
- Border radius: 8px (cards), 4px (buttons), 50% (avatars)
- Transitions: 200ms ease-in-out

### Components

**Navigation:**
- Sidebar (desktop): 240px width, collapsible
- Top bar: 64px height with user profile and notifications
- Mobile: Bottom navigation bar

**Buttons:**
- Primary: Filled with primary color, white text
- Secondary: Outlined with primary color
- Danger: Red filled for delete actions
- States: hover (darken 10%), active (darken 15%), disabled (50% opacity)

**Task Cards:**
- Display: title, assignee, due date, priority, status
- Priority badges: High (red), Medium (amber), Low (blue)
- Status: Pending (gray), In Progress (blue), Completed (green), Overdue (red)

**Forms:**
- Input fields: 40px height, 1px border, 8px padding
- Focus state: 2px primary color border
- Error state: red border with error message below
- Labels: 12px, uppercase, text secondary

**Modals:**
- Centered overlay with 0.5 opacity black background
- Max width: 500px
- Padding: 24px
- Close button in top right

---

## 3. Functionality Specification

### Authentication System
- **Login:** Email/password authentication
- **Roles:**
  - Administrator (Admin): Can create, assign, view all tasks, manage team members
  - Team Member: Can view assigned tasks, update task status, view only their tasks
- **Session:** JWT tokens stored in localStorage
- **Logout:** Clear session and redirect to login

### Task Management

**Task Properties:**
- ID (auto-generated)
- Title (required)
- Description (optional)
- Priority: High, Medium, Low
- Status: Pending, In Progress, Completed
- Assignee: Team member
- Created By: Administrator
- Due Date: Date and time
- Created At: Auto timestamp
- Updated At: Auto timestamp

**Task Operations (Leader):**
- Create new task with all properties
- Edit existing task
- Delete task
- Assign/reassign task to team member
- Change task status
- View all team tasks
- Filter by status, priority, assignee, date

**Task Operations (Member):**
- View assigned tasks only
- Update task status (Pending → In Progress → Completed)
- View personal task history

### Notification System

**Daily Reminders:**
- Automatic check at 9:00 AM daily (server-side scheduler)
- Send notifications for:
  - Tasks due today
  - Tasks expiring tomorrow (remind 1 day prior)
  - Overdue tasks
- MS Teams webhook integration for notifications

**MS Teams Integration:**
- Incoming Webhook URL configuration
- Format: Card-style message with task details
- Channel: Send to configured MS Teams channel

**In-App Notifications:**
- Bell icon in header with unread count
- Dropdown list of recent notifications
- Mark as read functionality

### User Management (Leader only)
- Add team members (email, name, role)
- View team member list
- Remove team members

### Dashboard Views

**Leader Dashboard:**
- Total tasks count
- Tasks by status (pie chart or cards)
- Tasks due today
- Overdue tasks
- Recent activity

**Member Dashboard:**
- My pending tasks
- My tasks due today
- My completed tasks

---

## 4. Technical Architecture

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** CSS Modules or Styled Components
- **State Management:** React Context API
- **HTTP Client:** Axios
- **Routing:** React Router v6

### Backend
- **Runtime:** Node.js with Express
- **Database:** SQLite (file-based, no setup required)
- **ORM:** Sequelize
- **Authentication:** JWT
- **Scheduling:** node-cron for daily reminders
- **HTTP Client:** axios (for MS Teams webhooks)

### API Endpoints

**Auth:**
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me

**Users:**
- GET /api/users (leader only)
- POST /api/users (leader only)
- DELETE /api/users/:id (leader only)

**Tasks:**
- GET /api/tasks (filtered by role)
- GET /api/tasks/:id
- POST /api/tasks (leader only)
- PUT /api/tasks/:id
- DELETE /api/tasks/:id (leader only)

**Notifications:**
- GET /api/notifications
- PUT /api/notifications/:id/read
- POST /api/notifications/test-webhook

**Settings:**
- GET /api/settings/webhook
- PUT /api/settings/webhook

---

## 5. Acceptance Criteria

### Authentication
- [ ] User can login with email and password
- [ ] Invalid credentials show error message
- [ ] JWT token is stored and used for API calls
- [ ] Logout clears session and redirects

### Task Management
- [ ] Leader can create tasks with title, description, priority, due date, assignee
- [ ] Leader can view all team tasks
- [ ] Leader can edit any task
- [ ] Leader can delete tasks
- [ ] Team members only see their assigned tasks
- [ ] Tasks display correct priority and status badges
- [ ] Tasks can be filtered by status, priority

### Notifications
- [ ] Daily reminder runs at configured time
- [ ] MS Teams webhook sends formatted message
- [ ] In-app notification bell shows unread count
- [ ] Clicking notification shows task details

### UI/UX
- [ ] Responsive design works on mobile and desktop
- [ ] Color scheme matches specification
- [ ] Animations are smooth
- [ ] Loading states are shown during API calls
- [ ] Error messages are user-friendly




---------------------


● The project is now complete. Let me provide you with a summary.

● I've created a complete IT Task Management web application for you. Here's what was built:

  Project Summary

  Features Implemented

  - User Authentication - Login system with JWT tokens
  - Role-based Access Control:
    - Administrator: Full access - create/assign/delete tasks, manage team members, configure MS Teams
    - Team Members: View and update only their assigned tasks
  - Task Management - Create, edit, delete tasks with title, description, priority (high/medium/low), status (pending/in-progress/completed), and due dates    
  - Daily Reminders - Automated check runs daily at 9:00 AM for:
    - Tasks due today
    - Tasks due tomorrow
    - Overdue tasks
  - MS Teams Integration - Webhook configuration to send reminders directly to your MS Teams channel
  - In-App Notifications - Bell icon with unread count and notification dropdown

  Default Login Credentials

  - Email: leader@itteam.com
  - Password: admin123

  How to Run

  1. Install Python dependencies:
  cd D:\Claude-Projects\tasks_management\backend
  pip install -r requirements.txt
  2. Start the server:
  python app.py
  3. Open your browser and go to: http://localhost:5000

  Setting Up MS Teams Notifications

  1. In MS Teams, go to your channel → Click "..." → Manage channel → Connectors
  2. Find "Incoming Webhook" and configure it
  3. Copy the webhook URL
  4. In the app, go to Settings (visible to leader only)
  5. Paste the webhook URL and click "Save Settings"
  6. Click "Test Notification" to verify

  The application will then send daily task reminders to your MS Teams channel at 9:00 AM.