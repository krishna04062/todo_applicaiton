import React, { useState, useRef, useEffect } from 'react';
import './Navbar.css';

function Navbar({ user, onProfileClick, onLogout, onAdminClick, onCompletedClick, onHomeClick, completedCount, onStatisticsClick, onNotificationsClick, notificationsCount, onChatClick, chatUnreadCount }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleProfileClick = () => {
    setShowDropdown(false);
    onProfileClick();
  };

  const handleLogoutClick = () => {
    setShowDropdown(false);
    onLogout();
  };

  const handleAdminClick = () => {
    setShowDropdown(false);
    onAdminClick();
  };

  const handleStatisticsClick = () => {
    setShowDropdown(false);
    onStatisticsClick();
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <span className="logo-icon">📝</span>
          <span className="logo-text">TodoApp</span>
        </div>

        <div className="navbar-right">
          <div className="nav-icon-wrapper">
            <button
              className="home-btn"
              onClick={onHomeClick}
              aria-label="Home"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </button>
            <span className="nav-icon-label">Home</span>
          </div>
          <div className="nav-icon-wrapper">
            <div className="icon-with-badge">
              <button
                className="completed-tasks-btn"
                onClick={onCompletedClick}
                aria-label="Completed tasks"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 11 12 14 22 4"/>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                </svg>
              </button>
              {completedCount > 0 && (
                <span className="notification-badge">{completedCount}</span>
              )}
            </div>
            <span className="nav-icon-label">Completed</span>
          </div>
          <div className="nav-icon-wrapper">
            <div className="icon-with-badge">
              <button
                className="chat-btn"
                onClick={onChatClick}
                aria-label="Chat"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5A8.5 8.5 0 0 1 21 11v.5z"/>
                </svg>
              </button>
              {chatUnreadCount > 0 && (
                <span className="notification-badge">{chatUnreadCount}</span>
              )}
            </div>
            <span className="nav-icon-label">Chat</span>
          </div>
          <div className="nav-icon-wrapper">
            <div className="icon-with-badge">
              <button
                className="notifications-btn"
                onClick={onNotificationsClick}
                aria-label="Task notifications"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
              </button>
              {notificationsCount > 0 && (
                <span className="notification-badge">{notificationsCount}</span>
              )}
            </div>
            <span className="nav-icon-label">Alerts</span>
          </div>
          <span className="user-name">Hi, {user?.name}</span>
          <div className="profile-dropdown-container" ref={dropdownRef}>
            <button
              className="profile-btn"
              onClick={() => setShowDropdown(!showDropdown)}
              aria-label="User menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="8" r="4"/>
                <path d="M5 20c0-3.866 3.134-7 7-7s7 3.134 7 7"/>
              </svg>
            </button>

            {showDropdown && (
              <div className="dropdown-menu">
                <div className="dropdown-header">
                  <div className="dropdown-user-info">
                    <div className="dropdown-avatar">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="dropdown-details">
                      <div className="dropdown-name">{user?.name}</div>
                      <div className="dropdown-email">{user?.email}</div>
                    </div>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item" onClick={handleProfileClick}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <span>Edit Profile</span>
                </button>
                <button className="dropdown-item" onClick={handleStatisticsClick}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 3v18h18"/>
                    <path d="M18 17V9"/>
                    <path d="M13 17V5"/>
                    <path d="M8 17v-3"/>
                  </svg>
                  <span>Statistics</span>
                </button>
                {user?.role === 'admin' && (
                  <button className="dropdown-item admin-item" onClick={handleAdminClick}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                      <path d="M2 17l10 5 10-5"/>
                      <path d="M2 12l10 5 10-5"/>
                    </svg>
                    <span>Admin Dashboard</span>
                  </button>
                )}
                <div className="dropdown-divider"></div>
                <button className="dropdown-item logout-item" onClick={handleLogoutClick}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
