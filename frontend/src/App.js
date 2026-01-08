import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import TodoList from './components/TodoList';
import AddTodo from './components/AddTodo';
import Login from './components/Login';
import Signup from './components/Signup';
import ForgotPassword from './components/ForgotPassword';
import Profile from './components/Profile';
import AdminDashboard from './components/AdminDashboard';
import AdminSignup from './components/AdminSignup';
import AdminLogin from './components/AdminLogin';
import CompletedTasks from './components/CompletedTasks';
import Statistics from './components/Statistics';
import Calendar from './components/Calendar';
import YearCalendar from './components/YearCalendar';
import Notifications from './components/Notifications';
import ChatModule from './components/ChatModule';

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authView, setAuthView] = useState('login'); // 'login', 'signup', 'forgot', 'admin-signup', 'admin-login'
  const [showProfile, setShowProfile] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showCompletedTasks, setShowCompletedTasks] = useState(false);
  const [showStatistics, setShowStatistics] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showYearCalendar, setShowYearCalendar] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const reminderTimersRef = useRef({});

  // Ask for notification permission once per device
  useEffect(() => {
    try {
      const asked = localStorage.getItem('notificationsPermissionAsked');
      if (!asked && 'Notification' in window) {
        Notification.requestPermission().finally(() => {
          localStorage.setItem('notificationsPermissionAsked', 'true');
        });
      }
    } catch (_) {
      // ignore
    }
  }, []);

  // Check for existing auth on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setToken(savedToken);
      setUser(parsedUser);
      // Auto-show admin dashboard for admin users
      if (parsedUser.role === 'admin') {
        setShowAdminDashboard(true);
      }
    } else {
      setLoading(false);
    }
  }, []);

  // Fetch todos when authenticated
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (token) {
      fetchTodos();
    }
  }, [token]);

  // Poll unread chat count when authenticated
  useEffect(() => {
    if (!token) {
      setChatUnreadCount(0);
      return;
    }

    let cancelled = false;
    let intervalId;

    const fetchUnread = async () => {
      try {
        const res = await fetch('/api/chat/unread', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          const total = data.reduce((sum, row) => sum + (Number(row.unread_count) || 0), 0);
          setChatUnreadCount(total);
        }
      } catch (e) {
        // ignore polling errors
      }
    };

    fetchUnread();
    intervalId = setInterval(fetchUnread, 10000);

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  }, [token]);

  // Helpers for notifications
  const clearAllReminders = () => {
    const timers = reminderTimersRef.current;
    Object.values(timers).forEach((id) => clearTimeout(id));
    reminderTimersRef.current = {};
  };

  const normalizeDueDate = (value) => {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value === 'string') {
      // date-only (YYYY-MM-DD) -> set 09:00 local time
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [y, m, d] = value.split('-').map(Number);
        return new Date(y, m - 1, d, 9, 0, 0, 0);
      }
      // replace space with T for ISO compatibility
      const isoish = value.includes('T') ? value : value.replace(' ', 'T');
      const parsed = new Date(isoish);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    try {
      const parsed = new Date(value);
      return isNaN(parsed.getTime()) ? null : parsed;
    } catch {
      return null;
    }
  };

  const showReminder = (todo) => {
    const title = 'Task Reminder';
    const body = `${todo.text}${todo.due_date ? ' is due' : ''}`;
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
          body,
          tag: `todo-${todo.id}`,
        });
      } else {
        // Fallback
        alert(`${title}: ${body}`);
      }
    } catch (_) {
      // Fallback if notifications fail
      alert(`${title}: ${body}`);
    }
  };

  const scheduleReminders = (todosList) => {
    clearAllReminders();
    const leadMinutes = Number(localStorage.getItem('reminderLeadMinutes') || 10);
    const leadMs = Math.max(0, leadMinutes * 60 * 1000);

    (todosList || []).forEach((todo) => {
      if (todo.completed || !todo.due_date) return;
      const dueAt = normalizeDueDate(todo.due_date);
      const now = new Date();
      if (!dueAt) return;

      const triggerAt = new Date(dueAt.getTime() - leadMs);
      let delay = triggerAt.getTime() - now.getTime();

      if (delay < 0 && dueAt > now) {
        // Lead time passed; remind immediately
        delay = 0;
      }
      if (dueAt <= now) return; // already past due, skip

      const timeoutId = setTimeout(() => {
        showReminder(todo);
      }, delay);
      reminderTimersRef.current[todo.id] = timeoutId;
    });
  };

  const isDueToday = (todo) => {
    if (!todo || todo.completed || !todo.due_date) return false;
    const dueAt = normalizeDueDate(todo.due_date);
    if (!dueAt) return false;
    const now = new Date();
    return (
      dueAt.getFullYear() === now.getFullYear() &&
      dueAt.getMonth() === now.getMonth() &&
      dueAt.getDate() === now.getDate()
    );
  };

  const fetchTodos = async () => {
    try {
      const response = await fetch('/api/todos', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.status === 401) {
        handleLogout();
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Failed to fetch todos: ${response.status}`);
      }
      const text = await response.text();
      const data = text ? JSON.parse(text) : [];
      setTodos(data);
      scheduleReminders(data);
      setLoading(false);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const addTodo = async (text, dueDate) => {
    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ text, due_date: dueDate || undefined }),
      });
      
      if (response.status === 401) {
        handleLogout();
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Failed to add todo: ${response.status}`);
      }
      
      const responseText = await response.text();
      const newTodo = responseText ? JSON.parse(responseText) : null;
      if (newTodo) {
        const updated = [...todos, newTodo];
        setTodos(updated);
        scheduleReminders(updated);
      }
    } catch (err) {
      console.error('Add todo error:', err);
      setError(err.message);
    }
  };

  const toggleTodo = async (id) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ completed: !todo.completed }),
      });
      
      if (response.status === 401) {
        handleLogout();
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Failed to update todo: ${response.status}`);
      }
      
      const text = await response.text();
      const updatedTodo = text ? JSON.parse(text) : null;
      if (updatedTodo) {
        const updated = todos.map(t => t.id === id ? updatedTodo : t);
        setTodos(updated);
        scheduleReminders(updated);
      }
    } catch (err) {
      console.error('Toggle todo error:', err);
      setError(err.message);
    }
  };

  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.status === 401) {
        handleLogout();
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Failed to delete todo: ${response.status}`);
      }
      
      const updated = todos.filter(t => t.id !== id);
      setTodos(updated);
      scheduleReminders(updated);
    } catch (err) {
      console.error('Delete todo error:', err);
      setError(err.message);
    }
  };

  const editTodo = async (id, newText, newDueDate) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          ...(newText !== undefined ? { text: newText } : {}),
          ...(newDueDate !== undefined ? { due_date: newDueDate } : {}),
        })
      });
      
      if (response.status === 401) {
        handleLogout();
        return;
      }
      
      if (!response.ok) {
        throw new Error(`Failed to update todo: ${response.status}`);
      }
      
      const text = await response.text();
      const updatedTodo = text ? JSON.parse(text) : null;
      if (updatedTodo) {
        const updated = todos.map(t => t.id === id ? updatedTodo : t);
        setTodos(updated);
        scheduleReminders(updated);
      }
    } catch (err) {
      console.error('Edit todo error:', err);
      setError(err.message);
    }
  };

  const handleLogin = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setAuthView('login');
    // Auto-show admin dashboard for admin users
    if (userData.role === 'admin') {
      setShowAdminDashboard(true);
    }
  };

  const handleSignup = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setAuthView('login');    // Auto-show admin dashboard for admin users
    if (userData.role === 'admin') {
      setShowAdminDashboard(true);
    }  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    setTodos([]);
    setAuthView('login');
  };

  const handleUpdateProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const todayNotifications = todos.filter(isDueToday);

  // Show auth screens if not logged in
  if (!token) {
    if (authView === 'signup') {
      return (
        <Signup 
          onSignup={handleSignup} 
          onSwitchToLogin={() => setAuthView('login')} 
        />
      );
    }
    if (authView === 'forgot') {
      return (
        <ForgotPassword 
          onSwitchToLogin={() => setAuthView('login')} 
        />
      );
    }
    if (authView === 'admin-signup') {
      return (
        <AdminSignup 
          onAdminSignup={handleSignup}
          onSwitchToLogin={() => setAuthView('login')} 
        />
      );
    }
    if (authView === 'admin-login') {
      return (
        <AdminLogin 
          onAdminLogin={handleLogin}
          onSwitchToLogin={() => setAuthView('login')} 
        />
      );
    }
    return (
      <Login 
        onLogin={handleLogin} 
        onSwitchToSignup={() => setAuthView('signup')}
        onSwitchToForgotPassword={() => setAuthView('forgot')}
        onSwitchToAdminSignup={() => setAuthView('admin-signup')}
        onSwitchToAdminLogin={() => setAuthView('admin-login')}
      />
    );
  }

  if (loading) {
    return <div className="App"><h2>Loading...</h2></div>;
  }

  if (error) {
    return <div className="App"><h2>Error: {error}</h2></div>;
  }

  // Show admin dashboard for admin users
  if (user?.role === 'admin') {
    return (
      <div className="App">
        <Navbar 
          user={user}
          onProfileClick={() => setShowProfile(true)}
          onLogout={handleLogout}
          onAdminClick={() => setShowAdminDashboard(true)}
          onStatisticsClick={() => setShowStatistics(true)}
          onNotificationsClick={() => setShowNotifications(true)}
          onChatClick={() => setShowChat(true)}
          notificationsCount={todayNotifications.length}
          chatUnreadCount={chatUnreadCount}
        />
        
        {showProfile && (
          <Profile 
            user={user}
            token={token}
            onUpdateProfile={handleUpdateProfile}
            onClose={() => setShowProfile(false)}
            onOpenCalendar={() => setShowCalendar(true)}
          />
        )}
        
        {showStatistics && (
          <Statistics 
            onClose={() => setShowStatistics(false)}
          />
        )}
        {showCalendar && (
          <Calendar 
            todos={todos}
            onClose={() => setShowCalendar(false)}
          />
        )}
        
        <AdminDashboard 
          token={token}
          onBack={handleLogout}
        />

        {/* Floating Year Calendar Button */}
        <button
          className="calendar-fab"
          onClick={() => setShowYearCalendar(true)}
          aria-label="Open year calendar"
          title="Open calendar"
        >
          📅
        </button>

        {showYearCalendar && (
          <YearCalendar
            todos={todos}
            onClose={() => setShowYearCalendar(false)}
          />
        )}

        {showNotifications && (
          <Notifications
            notifications={todayNotifications}
            onClose={() => setShowNotifications(false)}
          />
        )}

        {showChat && (
          <ChatModule
            token={token}
            onClose={() => setShowChat(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="App">
      <Navbar 
        user={user}
        onProfileClick={() => setShowProfile(true)}
        onLogout={handleLogout}
        onAdminClick={() => setShowAdminDashboard(true)}
        onCompletedClick={() => setShowCompletedTasks(!showCompletedTasks)}
        onHomeClick={() => setShowCompletedTasks(false)}
        completedCount={todos.filter(todo => todo.completed).length}
        onStatisticsClick={() => setShowStatistics(true)}
        onNotificationsClick={() => setShowNotifications(true)}
        onChatClick={() => setShowChat(true)}
        notificationsCount={todayNotifications.length}
        chatUnreadCount={chatUnreadCount}
      />
      
      {showProfile && (
        <Profile 
          user={user}
          token={token}
          onUpdateProfile={handleUpdateProfile}
          onClose={() => setShowProfile(false)}
          onOpenCalendar={() => setShowCalendar(true)}
        />
      )}
      
      {showStatistics && (
        <Statistics 
          onClose={() => setShowStatistics(false)}
        />
      )}
      {showCalendar && (
        <Calendar 
          todos={todos}
          onClose={() => setShowCalendar(false)}
        />
      )}
      
      <div className="app-content">
        {showCompletedTasks ? (
          <CompletedTasks 
            todos={todos}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
          />
        ) : (
          <>
            <h1 className="page-title">My Tasks</h1>
            <AddTodo onAdd={addTodo} />
            <TodoList 
              todos={todos.filter(todo => !todo.completed)} 
              onToggle={toggleTodo} 
              onDelete={deleteTodo}
              onEdit={editTodo}
            />
          </>
        )}
      </div>

      {/* Floating Year Calendar Button */}
      <button
        className="calendar-fab"
        onClick={() => setShowYearCalendar(true)}
        aria-label="Open year calendar"
        title="Open calendar"
      >
        📅
      </button>

      {showYearCalendar && (
        <YearCalendar
          todos={todos}
          onClose={() => setShowYearCalendar(false)}
        />
      )}

      {showNotifications && (
        <Notifications
          notifications={todayNotifications}
          onClose={() => setShowNotifications(false)}
        />
      )}

      {showChat && (
        <ChatModule
          token={token}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}

export default App;
