import React, { useState, useEffect, useRef } from 'react';
import './TodoItem.css';

function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [openDropdown, setOpenDropdown] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [isDueEditing, setIsDueEditing] = useState(false);
  const initialDue = todo.due_date ? new Date(todo.due_date) : null;
  const [tempDueDate, setTempDueDate] = useState(
    initialDue ? new Date(initialDue.getTime() - initialDue.getTimezoneOffset() * 60000).toISOString().slice(0,10) : ''
  );
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(false);
      }
    };

    if (openDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openDropdown]);

  const handleEdit = () => {
    if (editText.trim() && editText !== todo.text) {
      onEdit(todo.id, editText);
    }
    setIsEditing(false);
    setOpenDropdown(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleEdit();
    } else if (e.key === 'Escape') {
      setEditText(todo.text);
      setIsEditing(false);
    }
  };

  const saveDueDate = () => {
    onEdit(todo.id, undefined, tempDueDate || null);
    setIsDueEditing(false);
  };

  const clearDueDate = () => {
    setTempDueDate('');
    onEdit(todo.id, undefined, null);
    setIsDueEditing(false);
  };

  const formatDue = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const options = { month: 'short', day: 'numeric' };
    return d.toLocaleDateString(undefined, options);
  };

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <input 
        type="checkbox" 
        checked={todo.completed} 
        onChange={() => onToggle(todo.id)} 
        className="todo-checkbox"
      />
      {isEditing ? (
        <input
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleEdit}
          onKeyDown={handleKeyPress}
          className="todo-edit-input"
          autoFocus
        />
      ) : (
        <div className="todo-main">
          <span className="todo-text">{todo.text}</span>
          {todo.due_date && (
            <span className="todo-due">🗓️ Due {formatDue(todo.due_date)}</span>
          )}
        </div>
      )}
      
      {isDueEditing && (
        <div className="todo-due-editor">
          <input
            type="date"
            value={tempDueDate}
            onChange={(e) => setTempDueDate(e.target.value)}
            className="todo-date-input"
          />
          <button className="todo-due-save" onClick={saveDueDate}>Save</button>
          <button className="todo-due-clear" onClick={clearDueDate}>Remove</button>
        </div>
      )}

      <div className="todo-action-dropdown" ref={dropdownRef}>
        <button 
          className="todo-menu-btn"
          onClick={(e) => {
            e.stopPropagation();
            setOpenDropdown(!openDropdown);
          }}
          aria-label="Todo actions"
        >
          ⋮
        </button>
        {openDropdown && (
          <div className="todo-dropdown-menu">
            <button 
              onClick={() => {
                setIsEditing(true);
                setOpenDropdown(false);
              }}
              className="todo-dropdown-item"
            >
              ✏️ Edit
            </button>
            <button 
              onClick={() => {
                setIsDueEditing(true);
                setOpenDropdown(false);
              }}
              className="todo-dropdown-item"
            >
              🗓️ Set Due Date
            </button>
            <button 
              onClick={() => {
                onToggle(todo.id);
                setOpenDropdown(false);
              }}
              className="todo-dropdown-item"
            >
              {todo.completed ? '↩️ Undo' : '✅ Complete'}
            </button>
            <button 
              onClick={() => {
                onDelete(todo.id);
                setOpenDropdown(false);
              }}
              className="todo-dropdown-item delete"
            >
              🗑️ Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TodoItem;
