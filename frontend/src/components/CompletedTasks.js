import React from 'react';
import './CompletedTasks.css';

function CompletedTasks({ todos, onToggle, onDelete }) {
  const completedTodos = todos.filter(todo => todo.completed);
  const formatDue = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const options = { month: 'short', day: 'numeric' };
    return d.toLocaleDateString(undefined, options);
  };

  return (
    <div className="completed-tasks-page">
      <div className="completed-header">
        <h1>✅ Completed Tasks</h1>
        <p className="completed-count">{completedTodos.length} task{completedTodos.length !== 1 ? 's' : ''} completed</p>
      </div>

      {completedTodos.length === 0 ? (
        <div className="no-completed">
          <div className="no-completed-icon">📋</div>
          <p>No completed tasks yet</p>
          <p className="no-completed-subtitle">Complete some tasks to see them here!</p>
        </div>
      ) : (
        <div className="completed-list">
          {completedTodos.map(todo => (
            <div key={todo.id} className="completed-item">
              <input 
                type="checkbox" 
                checked={true} 
                onChange={() => onToggle(todo.id)} 
                className="completed-checkbox"
              />
              <div className="completed-text-wrap">
                <span className="completed-text">{todo.text}</span>
                {todo.due_date && (
                  <span className="completed-due">🗓️ Due {formatDue(todo.due_date)}</span>
                )}
              </div>
              <button 
                onClick={() => onDelete(todo.id)} 
                className="completed-delete-btn"
                aria-label="Delete completed task"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CompletedTasks;
