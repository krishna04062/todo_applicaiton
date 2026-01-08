const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const adminMiddleware = require('../middleware/admin');

// Apply admin middleware to all routes
router.use(adminMiddleware);

// GET all users
router.get('/users', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, email, name, role, created_at,
       (SELECT COUNT(*) FROM todos WHERE user_id = users.id) as todo_count
       FROM users 
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET single user details
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get user info
    const userResult = await pool.query(
      'SELECT id, email, name, role, created_at FROM users WHERE id = $1',
      [id]
    );
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user's todos
    const todosResult = await pool.query(
      'SELECT * FROM todos WHERE user_id = $1 ORDER BY created_at DESC',
      [id]
    );
    
    res.json({
      user: userResult.rows[0],
      todos: todosResult.rows
    });
  } catch (err) {
    console.error('Error fetching user details:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT update user role
router.put('/users/:id/role', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Valid role is required (user or admin)' });
    }
    
    const result = await pool.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, email, name, role, created_at',
      [role, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating user role:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE user
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Prevent admin from deleting themselves
    if (parseInt(id) === req.user.userId) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    
    // Delete user's todos first (cascade)
    await pool.query('DELETE FROM todos WHERE user_id = $1', [id]);
    
    // Delete user
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const userCountResult = await pool.query('SELECT COUNT(*) as count FROM users');
    const todoCountResult = await pool.query('SELECT COUNT(*) as count FROM todos');
    const completedTodosResult = await pool.query('SELECT COUNT(*) as count FROM todos WHERE completed = true');
    const adminCountResult = await pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'admin'");
    
    res.json({
      totalUsers: parseInt(userCountResult.rows[0].count),
      totalTodos: parseInt(todoCountResult.rows[0].count),
      completedTodos: parseInt(completedTodosResult.rows[0].count),
      totalAdmins: parseInt(adminCountResult.rows[0].count)
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
