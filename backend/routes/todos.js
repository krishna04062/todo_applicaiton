const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all todo routes
router.use(authMiddleware);

// GET all todos for logged-in user
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM todos WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching todos:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET single todo by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM todos WHERE id = $1 AND user_id = $2',
      [id, req.user.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching todo:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create new todo
router.post('/', async (req, res) => {
  try {
    const { text, due_date } = req.body;
    
    if (!text) {
      return res.status(400).json({ message: 'Text is required' });
    }
    
    const hasDueDate = due_date !== undefined && due_date !== null && due_date !== '';
    const result = await pool.query(
      hasDueDate
        ? 'INSERT INTO todos (text, completed, user_id, due_date) VALUES ($1, $2, $3, $4) RETURNING *'
        : 'INSERT INTO todos (text, completed, user_id) VALUES ($1, $2, $3) RETURNING *',
      hasDueDate ? [text, false, req.user.userId, due_date] : [text, false, req.user.userId]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating todo:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT update todo
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, completed, due_date } = req.body;
    
    // Check if todo exists and belongs to user
    const checkResult = await pool.query(
      'SELECT * FROM todos WHERE id = $1 AND user_id = $2',
      [id, req.user.userId]
    );
    
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    
    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];
    let paramCount = 1;
    
    if (text !== undefined) {
      updates.push(`text = $${paramCount}`);
      values.push(text);
      paramCount++;
    }
    
    if (completed !== undefined) {
      updates.push(`completed = $${paramCount}`);
      values.push(completed);
      paramCount++;
      
      // Set completed_at timestamp when marking as completed
      if (completed === true) {
        updates.push(`completed_at = $${paramCount}`);
        values.push(new Date());
        paramCount++;
      } else if (completed === false) {
        // Clear completed_at when marking as incomplete
        updates.push(`completed_at = NULL`);
      }
    }
    
    if (due_date !== undefined) {
      updates.push(`due_date = $${paramCount}`);
      values.push(due_date);
      paramCount++;
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }
    
    values.push(id);
    const query = `UPDATE todos SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating todo:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE todo
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, req.user.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    
    res.json({ message: 'Todo deleted successfully' });
  } catch (err) {
    console.error('Error deleting todo:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET statistics - daily todo completion analytics
router.get('/stats/daily', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const userId = req.user.userId;
    
    // Get statistics for the last N days
    const result = await pool.query(`
      WITH date_series AS (
        SELECT generate_series(
          CURRENT_DATE - $1::integer,
          CURRENT_DATE,
          '1 day'::interval
        )::date AS date
      ),
      daily_created AS (
        SELECT 
          DATE(created_at) AS date,
          COUNT(*) AS created
        FROM todos
        WHERE user_id = $2
          AND DATE(created_at) >= CURRENT_DATE - $1::integer
        GROUP BY DATE(created_at)
      ),
      daily_completed_same_day AS (
        SELECT 
          DATE(created_at) AS date,
          COUNT(*) AS completed_same_day
        FROM todos
        WHERE user_id = $2
          AND completed = true
          AND DATE(created_at) = DATE(COALESCE(completed_at, updated_at))
          AND DATE(created_at) >= CURRENT_DATE - $1::integer
        GROUP BY DATE(created_at)
      )
      SELECT 
        ds.date,
        COALESCE(dc.created, 0) AS created,
        COALESCE(dcs.completed_same_day, 0) AS completed_same_day
      FROM date_series ds
      LEFT JOIN daily_created dc ON ds.date = dc.date
      LEFT JOIN daily_completed_same_day dcs ON ds.date = dcs.date
      ORDER BY ds.date ASC
    `, [days, userId]);
    
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching statistics:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
