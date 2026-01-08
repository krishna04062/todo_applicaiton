import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';

function AdminDashboard({ token, onBack }) {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [roleEditorUser, setRoleEditorUser] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchUsers();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch stats');
      
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.status === 403) {
        setError('Access denied. Admin privileges required.');
        setLoading(false);
        return;
      }
      
      if (!response.ok) throw new Error('Failed to fetch users');
      
      const data = await response.json();
      // Sort users by ID in ascending order (lower to higher)
      const sortedUsers = data.sort((a, b) => a.id - b.id);
      setUsers(sortedUsers);
      setLoading(false);
    } catch (err) {
      console.error('Fetch users error:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const fetchUserDetails = async (userId) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch user details');
      
      const data = await response.json();
      setSelectedUser(data);
    } catch (err) {
      console.error('Fetch user details error:', err);
      alert('Failed to fetch user details');
    }
  };

  const openRoleEditor = async (userId) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch user details');
      
      const data = await response.json();
      setRoleEditorUser(data);
    } catch (err) {
      console.error('Fetch user details error:', err);
      alert('Failed to fetch user details');
    }
  };

  const handleRoleToggle = async (userId, newRole) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      
      if (!response.ok) throw new Error('Failed to update role');
      
      // Update the roleEditorUser state
      setRoleEditorUser(prev => ({
        ...prev,
        user: { ...prev.user, role: newRole }
      }));
      
      // Refresh users list
      fetchUsers();
      alert('Role updated successfully');
    } catch (err) {
      console.error('Update role error:', err);
      alert('Failed to update role');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Change user role to ${newRole}?`)) return;
    
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });
      
      if (!response.ok) throw new Error('Failed to update role');
      
      fetchUsers();
      alert('Role updated successfully');
    } catch (err) {
      console.error('Update role error:', err);
      alert('Failed to update role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to delete user');
      
      fetchUsers();
      fetchStats();
      setSelectedUser(null);
      alert('User deleted successfully');
    } catch (err) {
      console.error('Delete user error:', err);
      alert('Failed to delete user');
    }
  };

  if (loading) {
    return <div className="admin-dashboard"><h2>Loading...</h2></div>;
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="error-container">
          <h2>⚠️ {error}</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-value">{stats.totalTodos}</div>
            <div className="stat-label">Total Todos</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats.completedTodos}</div>
            <div className="stat-label">Completed Todos</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚙️</div>
            <div className="stat-value">{stats.totalAdmins}</div>
            <div className="stat-label">Admins</div>
          </div>
        </div>
      )}

      <div className="users-section">
        <h2>All Users</h2>
        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Todos</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`role-badge ${user.role}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>{user.todo_count}</td>
                  <td>{new Date(user.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-dropdown">
                      <button 
                        className="menu-btn"
                        onClick={() => setOpenDropdown(openDropdown === user.id ? null : user.id)}
                        title="Actions"
                      >
                        ⋮
                      </button>
                      {openDropdown === user.id && (
                        <div className="dropdown-menu">
                          <button 
                            onClick={() => {
                              fetchUserDetails(user.id);
                              setOpenDropdown(null);
                            }}
                            className="dropdown-item"
                          >
                            👁️ View Details
                          </button>
                          <button 
                            onClick={async () => {
                              await openRoleEditor(user.id);
                              setOpenDropdown(null);
                            }}
                            className="dropdown-item"
                          >
                            🔄 Change Role
                          </button>
                          <button 
                            onClick={() => {
                              handleDeleteUser(user.id);
                              setOpenDropdown(null);
                            }}
                            className="dropdown-item delete"
                          >
                            🗑️ Delete User
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="user-details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details</h2>
              <button onClick={() => setSelectedUser(null)} className="close-btn">×</button>
            </div>
            <div className="modal-body">
              <div className="user-info">
                <p><strong>Name:</strong> {selectedUser.user.name}</p>
                <p><strong>Email:</strong> {selectedUser.user.email}</p>
                <p><strong>Role:</strong> <span className={`role-badge ${selectedUser.user.role}`}>{selectedUser.user.role}</span></p>
                <p><strong>Joined:</strong> {new Date(selectedUser.user.created_at).toLocaleString()}</p>
              </div>
              <div className="user-todos">
                <h3>User's Todos ({selectedUser.todos.length})</h3>
                {selectedUser.todos.length === 0 ? (
                  <p className="no-todos">No todos yet</p>
                ) : (
                  <ul className="todos-list">
                    {selectedUser.todos.map(todo => (
                      <li key={todo.id} className={todo.completed ? 'completed' : ''}>
                        <span>{todo.completed ? '✅' : '⭕'}</span>
                        <span>{todo.text}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {roleEditorUser && (
        <div className="modal-overlay" onClick={() => setRoleEditorUser(null)}>
          <div className="role-editor-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Change User Role</h2>
              <button onClick={() => setRoleEditorUser(null)} className="close-btn">×</button>
            </div>
            <div className="modal-body">
              <div className="user-info">
                <p><strong>Name:</strong> {roleEditorUser.user.name}</p>
                <p><strong>Email:</strong> {roleEditorUser.user.email}</p>
                <p><strong>User ID:</strong> {roleEditorUser.user.id}</p>
                <p><strong>Joined:</strong> {new Date(roleEditorUser.user.created_at).toLocaleString()}</p>
                <p><strong>Total Todos:</strong> {roleEditorUser.todos.length}</p>
              </div>
              
              <div className="role-toggle-section">
                <h3>Current Role</h3>
                <div className="role-toggle-container">
                  <span className={`role-label ${roleEditorUser.user.role === 'user' ? 'active' : ''}`}>
                    👤 User
                  </span>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={roleEditorUser.user.role === 'admin'}
                      onChange={(e) => handleRoleToggle(roleEditorUser.user.id, e.target.checked ? 'admin' : 'user')}
                    />
                    <span className="slider"></span>
                  </label>
                  <span className={`role-label ${roleEditorUser.user.role === 'admin' ? 'active' : ''}`}>
                    🛡️ Admin
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
