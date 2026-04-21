import { useState, useEffect, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import axios from 'axios'

// API Base URL
const API_URL = '/api'

// Auth Context
const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    try {
      const res = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUser(res.data)
    } catch (err) {
      localStorage.removeItem('token')
    }
    setLoading(false)
  }

  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password })
    localStorage.setItem('token', res.data.token)
    setUser(res.data.user)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

// API helper
function api() {
  const token = localStorage.getItem('token')
  return axios.create({
    baseURL: API_URL,
    headers: { Authorization: `Bearer ${token}` }
  })
}

// Login Page
function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    }
    setLoading(false)
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>IT Task Manager</h1>
          <p>Sign in to your account</p>
        </div>
        {error && <div className="login-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}

// Icons
const Icons = {
  Dashboard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  Tasks: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  ),
  Team: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Bell: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Plus: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Edit: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Trash: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

// Layout Component
function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async () => {
    try {
      const [notifRes, countRes] = await Promise.all([
        api().get('/notifications'),
        api().get('/notifications/unread-count')
      ])
      setNotifications(notifRes.data)
      setUnreadCount(countRes.data.count)
    } catch (err) {
      console.error('Failed to fetch notifications')
    }
  }

  const markAsRead = async (id) => {
    try {
      await api().put(`/notifications/${id}/read`)
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n))
      setUnreadCount(Math.max(0, unreadCount - 1))
    } catch (err) {
      console.error('Failed to mark notification as read')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navItems = [
    { path: '/dashboard', icon: Icons.Dashboard, label: 'Dashboard' },
    { path: '/tasks', icon: Icons.Tasks, label: 'Tasks' },
    ...(user?.role === 'leader' ? [
      { path: '/team', icon: Icons.Team, label: 'Team' },
      { path: '/settings', icon: Icons.Settings, label: 'Settings' }
    ] : [])
  ]

  const getPageTitle = () => {
    const path = location.pathname
    if (path === '/dashboard') return 'Dashboard'
    if (path === '/tasks') return user?.role === 'leader' ? 'All Tasks' : 'My Tasks'
    if (path === '/team') return 'Team Members'
    if (path === '/settings') return 'Settings'
    return 'IT Task Manager'
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>IT Tasks</h2>
          <span>Task Manager</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <a
              key={item.path}
              href={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); navigate(item.path) }}
            >
              <item.icon />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="user-details">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout} style={{ marginTop: '12px', width: '100%' }}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-bar">
          <h2 className="page-title">{getPageTitle()}</h2>
          <div className="top-bar-actions">
            <div style={{ position: 'relative' }}>
              <div className="notification-bell" onClick={() => setShowNotifications(!showNotifications)}>
                <Icons.Bell />
                {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
              </div>
              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <h4>Notifications</h4>
                    <button className="btn btn-sm btn-secondary" onClick={fetchNotifications}>
                      Refresh
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="empty-state" style={{ padding: '24px' }}>
                      <p>No notifications</p>
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        className={`notification-item ${!notif.read ? 'unread' : ''}`}
                        onClick={() => markAsRead(notif.id)}
                      >
                        <div className="notification-message">{notif.message}</div>
                        <div className="notification-time">
                          {new Date(notif.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="content">
          {children}
        </div>
      </main>
    </div>
  )
}

// Dashboard Page
function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await api().get('/dashboard/stats')
      setStats(res.data)
    } catch (err) {
      console.error('Failed to fetch stats')
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Icons.Tasks />
          </div>
          <div className="stat-content">
            <h3>{stats?.totalTasks || 0}</h3>
            <p>Total Tasks</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">
            <Icons.Clock />
          </div>
          <div className="stat-content">
            <h3>{stats?.pendingTasks || 0}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">
            <Icons.Check />
          </div>
          <div className="stat-content">
            <h3>{stats?.completedTasks || 0}</h3>
            <p>Completed</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">
            <Icons.Calendar />
          </div>
          <div className="stat-content">
            <h3>{stats?.dueToday || 0}</h3>
            <p>Due Today</p>
          </div>
        </div>
      </div>

      {stats?.overdueTasks > 0 && (
        <div className="card" style={{ borderLeft: '4px solid var(--error)', marginBottom: '24px' }}>
          <h3 style={{ color: 'var(--error)', marginBottom: '8px' }}>
            ⚠️ {stats.overdueTasks} Overdue Task{stats.overdueTasks > 1 ? 's' : ''}
          </h3>
          <p>You have tasks that are past their due date. Please review them.</p>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Welcome{user?.role === 'leader' ? ', Administrator' : ''}!</h3>
        </div>
        <p>
          {user?.role === 'leader'
            ? 'From here you can manage your team tasks, assign work to team members, and track progress. Use the sidebar to navigate.'
            : 'You can view your assigned tasks here. Update your task status as you work on them. Check the Tasks page for details.'}
        </p>
      </div>
    </div>
  )
}

// Tasks Page
function TasksPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const filters = {
    status: searchParams.get('status') || '',
    priority: searchParams.get('priority') || '',
    assigneeId: searchParams.get('assigneeId') || ''
  }

  const setFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams)
    if (value) newParams.set(key, value)
    else newParams.delete(key)
    setSearchParams(newParams)
  }

  const fetchData = async () => {
    try {
      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '')
      )
      const [tasksRes, usersRes] = await Promise.all([
        api().get('/tasks', { params: activeFilters }),
        user?.role === 'leader' ? api().get('/users') : Promise.resolve({ data: [] })
      ])
      setTasks(tasksRes.data)
      setUsers(usersRes.data)
    } catch (err) {
      console.error('Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [searchParams])

  const handleStatusChange = async (task, newStatus) => {
    try {
      await api().put(`/tasks/${task.id}`, { status: newStatus, _previousStatus: task.status })
      setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t))
    } catch (err) {
      console.error('Failed to update task')
    }
  }

  const handleDelete = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return
    try {
      await api().delete(`/tasks/${taskId}`)
      setTasks(tasks.filter(t => t.id !== taskId))
    } catch (err) {
      console.error('Failed to delete task')
    }
  }

  const getPriorityClass = (priority) => {
    return `priority-${priority}`
  }

  const getStatusBadgeClass = (task) => {
    if (task.status === 'completed') return 'badge-completed'
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (new Date(task.dueDate) < today) return 'badge-overdue'
    return `badge-${task.status}`
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div>
      {user?.role === 'leader' && (
        <div style={{ marginBottom: '24px' }}>
          <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowModal(true) }}>
            <Icons.Plus /> New Task
          </button>
        </div>
      )}

      <div className="filters">
        <div className="filter-group">
          <label className="filter-label">Status:</label>
          <select
            className="filter-select"
            value={filters.status}
            onChange={(e) => setFilter('status', e.target.value)}
          >
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Priority:</label>
          <select
            className="filter-select"
            value={filters.priority}
            onChange={(e) => setFilter('priority', e.target.value)}
          >
            <option value="">All</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        {user?.role === 'leader' && (
          <div className="filter-group">
            <label className="filter-label">Assignee:</label>
            <select
              className="filter-select"
              value={filters.assigneeId}
              onChange={(e) => setFilter('assigneeId', e.target.value)}
            >
              <option value="">All</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <Icons.Tasks />
          <h3>No tasks found</h3>
          <p>Create a new task to get started</p>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map(task => (
            <div key={task.id} className={`task-item ${getPriorityClass(task.priority)} ${task.status === 'completed' ? 'status-completed' : ''}`}>
              <div
                className={`task-checkbox ${task.status === 'completed' ? 'checked' : ''}`}
                onClick={() => {
                  const newStatus = task.status === 'completed' ? 'pending' : 'completed'
                  handleStatusChange(task, newStatus)
                }}
              >
                {task.status === 'completed' && <Icons.Check />}
              </div>
              <div className="task-content">
                <div className="task-title">{task.title}</div>
                {task.description && <div className="task-description">{task.description}</div>}
                <div className="task-meta">
                  <span className="task-meta-item">
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  </span>
                  <span className="task-meta-item">
                    <span className={`badge ${getStatusBadgeClass(task)}`}>
                      {new Date(task.dueDate) < new Date().setHours(0,0,0,0) && task.status !== 'completed' ? 'Overdue' : task.status?.replace('_', ' ')}
                    </span>
                  </span>
                  {task.assignee && (
                    <span className="task-meta-item">
                      <Icons.User /> {task.assignee.name}
                    </span>
                  )}
                  <span className="task-meta-item">
                    <Icons.Calendar /> {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="task-actions">
                <button
                  className="task-action-btn"
                  onClick={() => { setEditingTask(task); setShowModal(true) }}
                >
                  <Icons.Edit />
                </button>
                {user?.role === 'leader' && (
                  <button className="task-action-btn delete" onClick={() => handleDelete(task.id)}>
                    <Icons.Trash />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <TaskModal
          task={editingTask}
          users={users}
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchData() }}
        />
      )}
    </div>
  )
}

// Task Modal
function TaskModal({ task, users, onClose, onSave }) {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'pending',
    dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : '',
    assigneeId: task?.assigneeId || ''
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (task) {
        await api().put(`/tasks/${task.id}`, formData)
      } else {
        await api().post('/tasks', formData)
      }
      onSave()
    } catch (err) {
      console.error('Failed to save task')
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{task ? 'Edit Task' : 'New Task'}</h3>
          <button className="modal-close" onClick={onClose}><Icons.X /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                type="text"
                className="form-input"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="3"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date *</label>
                <input
                  type="datetime-local"
                  className="form-input"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  required
                />
              </div>
            </div>
            {user?.role === 'leader' && (
              <>
                <div className="form-group">
                  <label className="form-label">Assignee</label>
                  <select
                    className="form-select"
                    value={formData.assigneeId}
                    onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
                  >
                    <option value="">Select team member</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : (task ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Team Page (Leader only)
function TeamPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const res = await api().get('/users')
      setUsers(res.data.filter(u => u.role === 'member'))
    } catch (err) {
      console.error('Failed to fetch users')
    }
    setLoading(false)
  }

  const handleDelete = async (userId) => {
    if (!confirm('Are you sure you want to remove this team member?')) return
    try {
      await api().delete(`/users/${userId}`)
      setUsers(users.filter(u => u.id !== userId))
    } catch (err) {
      console.error('Failed to delete user')
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Icons.Plus /> Add Team Member
        </button>
      </div>

      {users.length === 0 ? (
        <div className="empty-state">
          <Icons.Team />
          <h3>No team members</h3>
          <p>Add team members to assign tasks</p>
        </div>
      ) : (
        <div className="user-list">
          {users.map(u => (
            <div key={u.id} className="user-list-item">
              <div className="user-list-info">
                <div className="user-list-avatar">
                  {u.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <div className="user-list-name">{u.name}</div>
                  <div className="user-list-email">{u.email}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span className="user-list-role">{u.role}</span>
                <button className="task-action-btn delete" onClick={() => handleDelete(u.id)}>
                  <Icons.Trash />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <AddUserModal
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchUsers() }}
        />
      )}
    </div>
  )
}

// Add User Modal
function AddUserModal({ onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'member'
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await api().post('/users', formData)
      onSave()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add user')
    }
    setSaving(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Team Member</h3>
          <button className="modal-close" onClick={onClose}><Icons.X /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="login-error">{error}</div>}
            <div className="form-group">
              <label className="form-label">Name *</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-input"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                type="password"
                className="form-input"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Settings Page (Leader only)
function SettingsPage() {
  const [webhookUrl, setWebhookUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const res = await api().get('/settings/webhook')
      setWebhookUrl(res.data.webhookUrl || '')
    } catch (err) {
      console.error('Failed to fetch settings')
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    try {
      await api().put('/settings/webhook', { webhookUrl })
      setMessage('Webhook URL saved successfully')
    } catch (err) {
      setMessage('Failed to save webhook URL')
    }
    setSaving(false)
  }

  const handleTest = async () => {
    setTesting(true)
    setMessage('')
    try {
      await api().post('/notifications/test-webhook')
      setMessage('Test notification sent! Check your MS Teams channel.')
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to send test notification')
    }
    setTesting(false)
  }

  return (
    <div className="card">
      <div className="settings-section">
        <h3>MS Teams Integration</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          Configure Microsoft Teams webhook to receive daily task reminders in your Teams channel.
        </p>

        <div className="form-group">
          <label className="form-label">Incoming Webhook URL</label>
          <input
            type="url"
            className="form-input"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://outlook.office.com/webhook/..."
          />
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            How to create a webhook:
            <ol style={{ marginLeft: '16px', marginTop: '4px' }}>
              <li>Go to your MS Teams channel</li>
              <li>Click on ... and select "Manage channel"</li>
              <li>Click on "Connectors" and find "Incoming Webhook"</li>
              <li>Configure and copy the webhook URL</li>
            </ol>
          </p>
        </div>

        {message && (
          <div style={{
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '16px',
            background: message.includes('success') ? 'rgba(0, 137, 123, 0.1)' : 'rgba(211, 47, 47, 0.1)',
            color: message.includes('success') ? 'var(--secondary)' : 'var(--error)'
          }}>
            {message}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleTest}
            disabled={testing || !webhookUrl}
          >
            {testing ? 'Sending...' : 'Test Notification'}
          </button>
        </div>
      </div>
    </div>
  )
}

// Protected Route Wrapper
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading" style={{ minHeight: '100vh' }}>
        <div className="spinner"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Layout>{children}</Layout>
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginWrapper />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
          <Route path="/team" element={<ProtectedRoute><TeamPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

function LoginWrapper() {
  const { user } = useAuth()
  if (user) return <Navigate to="/dashboard" replace />
  return <LoginPage />
}

export default App
