import React, { useState, useEffect } from 'react';
import './Statistics.css';

function Statistics({ onClose }) {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [days, setDays] = useState(7); // Default to last 7 days

  useEffect(() => {
    fetchStatistics();
  }, [days]);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/todos/stats/daily?days=${days}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }

      const data = await response.json();
      console.log('Statistics data received:', data);
      setStats(data);
    } catch (err) {
      console.error('Statistics fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getCompletionRate = (created, completed) => {
    if (created === 0) return 0;
    return Math.round((completed / created) * 100);
  };

  const getBarHeight = (value) => {
    if (stats.length === 0 || value === 0) return 0;
    const maxValue = Math.max(...stats.map(s => Math.max(s.created, s.completed_same_day)), 1);
    const height = (value / maxValue) * 100;
    return Math.max(height, 4); // Minimum 4% height for visibility
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getTotalStats = () => {
    const totalCreated = stats.reduce((sum, day) => sum + parseInt(day.created || 0), 0);
    const totalCompleted = stats.reduce((sum, day) => sum + parseInt(day.completed_same_day || 0), 0);
    const avgCompletionRate = totalCreated > 0 
      ? Math.round((totalCompleted / totalCreated) * 100) 
      : 0;
    
    console.log('Total stats:', { totalCreated, totalCompleted, avgCompletionRate });
    return { totalCreated, totalCompleted, avgCompletionRate };
  };

  const totals = getTotalStats();

  return (
    <div className="stats-overlay" onClick={onClose}>
      <div className="stats-modal" onClick={(e) => e.stopPropagation()}>
        <div className="stats-header">
          <h2>📊 Daily Todo Statistics</h2>
          <div className="header-actions">
            <button className="refresh-btn" onClick={fetchStatistics} title="Refresh">
              🔄
            </button>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
        </div>

        <div className="stats-filters">
          <button 
            className={`filter-btn ${days === 7 ? 'active' : ''}`}
            onClick={() => setDays(7)}
          >
            7 Days
          </button>
          <button 
            className={`filter-btn ${days === 14 ? 'active' : ''}`}
            onClick={() => setDays(14)}
          >
            14 Days
          </button>
          <button 
            className={`filter-btn ${days === 30 ? 'active' : ''}`}
            onClick={() => setDays(30)}
          >
            30 Days
          </button>
        </div>

        {loading ? (
          <div className="stats-loading">Loading statistics...</div>
        ) : error ? (
          <div className="stats-error">{error}</div>
        ) : (
          <>
            <div className="stats-summary">
              <div className="summary-card">
                <div className="summary-value">{totals.totalCreated}</div>
                <div className="summary-label">Total Created</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">{totals.totalCompleted}</div>
                <div className="summary-label">Completed Same Day</div>
              </div>
              <div className="summary-card">
                <div className="summary-value">{totals.avgCompletionRate}%</div>
                <div className="summary-label">Completion Rate</div>
              </div>
            </div>

            <div className="stats-body">
              {stats.length === 0 || stats.every(day => day.created === 0 && day.completed_same_day === 0) ? (
                <div className="no-stats">
                  <div className="no-stats-icon">📊</div>
                  <p>No data available for the selected period</p>
                  <p className="no-stats-subtitle">Start creating and completing todos to see your statistics!</p>
                </div>
              ) : (
                <div className="stats-chart">
                  {stats.map((day, index) => {
                    const createdCount = parseInt(day.created) || 0;
                    const completedCount = parseInt(day.completed_same_day) || 0;
                    const rate = getCompletionRate(createdCount, completedCount);
                    
                    return (
                      <div key={index} className="chart-bar-container">
                        <div className="chart-bars">
                          <div 
                            className="bar bar-created"
                            style={{ height: `${getBarHeight(createdCount)}%` }}
                            title={`Created: ${createdCount}`}
                          >
                            {createdCount > 0 && <span className="bar-value">{createdCount}</span>}
                          </div>
                          <div 
                            className="bar bar-completed"
                            style={{ height: `${getBarHeight(completedCount)}%` }}
                            title={`Completed Same Day: ${completedCount}`}
                          >
                            {completedCount > 0 && <span className="bar-value">{completedCount}</span>}
                          </div>
                        </div>
                        <div className="chart-label">{formatDate(day.date)}</div>
                        <div className="chart-rate">
                          {rate}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="stats-legend">
                <div className="legend-item">
                  <span className="legend-color created"></span>
                  <span>Created</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color completed"></span>
                  <span>Completed Same Day</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Statistics;
