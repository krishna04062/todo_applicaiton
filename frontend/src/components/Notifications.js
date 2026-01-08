import React from 'react';
import './Notifications.css';

function formatDue(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function Notifications({ notifications = [], onClose }) {
  const hasItems = notifications.length > 0;

  return (
    <div className="notif-overlay" onClick={onClose}>
      <div className="notif-panel" onClick={(e) => e.stopPropagation()}>
        <div className="notif-header">
          <h2>🔔 Today&apos;s Task Alerts</h2>
          <button className="notif-close" onClick={onClose} aria-label="Close notifications">×</button>
        </div>

        <div className="notif-body">
          {hasItems ? (
            <ul className="notif-list">
              {notifications.map((todo) => (
                <li key={todo.id} className="notif-item">
                  <div className="notif-main">
                    <span className="notif-title">{todo.text}</span>
                    {todo.due_date && (
                      <span className="notif-meta">Due {formatDue(todo.due_date)}</span>
                    )}
                  </div>
                  {todo.completed && (
                    <span className="notif-chip done">Completed</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="notif-empty">No tasks due today. You&apos;re all caught up! 🎉</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notifications;
