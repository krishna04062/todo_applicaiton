import React, { useState } from 'react';
import './Auth.css';

function Login({ onLogin, onSwitchToSignup, onSwitchToForgotPassword, onSwitchToAdminSignup, onSwitchToAdminLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user, data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Login to Todo App</h2>
        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-links">
          <button onClick={onSwitchToForgotPassword} className="link-btn">
            Forgot Password?
          </button>
          <p>
            Don't have an account?{' '}
            <button onClick={onSwitchToSignup} className="link-btn">
              Sign up
            </button>
          </p>
          <p className="admin-link">
            Admin?{' '}
            <button onClick={onSwitchToAdminLogin} className="link-btn admin-text">
              Admin Login
            </button>
            {' | '}
            <button onClick={onSwitchToAdminSignup} className="link-btn admin-text">
              Admin Signup
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
