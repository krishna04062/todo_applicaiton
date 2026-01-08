const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const authMiddleware = require('../middleware/auth');

// All chat routes require authentication
router.use(authMiddleware);

// Helper: ensure two users are accepted friends
async function ensureFriends(userId, friendId) {
  const result = await pool.query(
    `SELECT id FROM friendships
     WHERE status = 'accepted'
       AND ((requester_id = $1 AND addressee_id = $2)
         OR (requester_id = $2 AND addressee_id = $1))`,
    [userId, friendId]
  );
  return result.rows.length > 0;
}

// Search users to add as friends
router.get('/users', async (req, res) => {
  try {
    const userId = req.user.userId;
    const q = (req.query.q || '').toLowerCase();

    const params = [userId];
    let whereClause = 'id <> $1';

    if (q) {
      params.push(`%${q}%`);
      params.push(`%${q}%`);
      whereClause += ` AND (LOWER(name) LIKE $2 OR LOWER(email) LIKE $3)`;
    }

    const result = await pool.query(
      `SELECT id, name, email
       FROM users
       WHERE ${whereClause}
       ORDER BY name ASC
       LIMIT 50`,
      params
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Error searching users for chat:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all friendships for current user
router.get('/friends', async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT
         f.id,
         f.status,
         f.requester_id,
         f.addressee_id,
         f.created_at,
         CASE WHEN f.requester_id = $1 THEN u2.id ELSE u1.id END AS friend_id,
         CASE WHEN f.requester_id = $1 THEN u2.name ELSE u1.name END AS friend_name,
         CASE WHEN f.requester_id = $1 THEN u2.email ELSE u1.email END AS friend_email
       FROM friendships f
       JOIN users u1 ON u1.id = f.requester_id
       JOIN users u2 ON u2.id = f.addressee_id
       WHERE f.requester_id = $1 OR f.addressee_id = $1
       ORDER BY f.created_at DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching friends:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get pending friend requests for current user (as addressee)
router.get('/friends/requests', async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT f.id, f.requester_id, f.created_at,
              u.name AS requester_name, u.email AS requester_email
       FROM friendships f
       JOIN users u ON u.id = f.requester_id
       WHERE f.addressee_id = $1 AND f.status = 'pending'
       ORDER BY f.created_at DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching friend requests:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Send friend request
router.post('/friends/request', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { friendId } = req.body;

    if (!friendId) {
      return res.status(400).json({ message: 'friendId is required' });
    }

    if (friendId === userId) {
      return res.status(400).json({ message: 'You cannot add yourself as a friend' });
    }

    // Ensure target user exists
    const userCheck = await pool.query('SELECT id FROM users WHERE id = $1', [friendId]);
    if (userCheck.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check existing friendship in either direction
    const existing = await pool.query(
      `SELECT * FROM friendships
       WHERE (requester_id = $1 AND addressee_id = $2)
          OR (requester_id = $2 AND addressee_id = $1)`,
      [userId, friendId]
    );

    if (existing.rows.length > 0) {
      const row = existing.rows[0];
      if (row.status === 'accepted') {
        return res.status(400).json({ message: 'You are already friends' });
      }
      if (row.status === 'pending') {
        return res.status(400).json({ message: 'Friend request already pending' });
      }
      // For rejected, allow creating a new request by inserting another row
    }

    const result = await pool.query(
      `INSERT INTO friendships (requester_id, addressee_id, status)
       VALUES ($1, $2, 'pending')
       RETURNING id, requester_id, addressee_id, status, created_at`,
      [userId, friendId]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating friend request:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Respond to a friend request (accept/reject)
router.post('/friends/respond', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { friendshipId, action } = req.body;

    if (!friendshipId || !action) {
      return res.status(400).json({ message: 'friendshipId and action are required' });
    }

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'action must be "accept" or "reject"' });
    }

    const result = await pool.query(
      'SELECT * FROM friendships WHERE id = $1 AND addressee_id = $2',
      [friendshipId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Friend request not found' });
    }

    const newStatus = action === 'accept' ? 'accepted' : 'rejected';

    const update = await pool.query(
      'UPDATE friendships SET status = $1 WHERE id = $2 RETURNING id, requester_id, addressee_id, status, created_at',
      [newStatus, friendshipId]
    );

    res.json(update.rows[0]);
  } catch (err) {
    console.error('Error responding to friend request:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get messages with a specific friend (only if friendship is accepted)
router.get('/messages/:friendId', async (req, res) => {
  try {
    const userId = req.user.userId;
    const friendId = parseInt(req.params.friendId, 10);

    if (!friendId) {
      return res.status(400).json({ message: 'friendId is required' });
    }

    const areFriends = await ensureFriends(userId, friendId);
    if (!areFriends) {
      return res.status(403).json({ message: 'You can only chat with accepted friends' });
    }

    const limit = Math.min(parseInt(req.query.limit, 10) || 100, 200);

    const result = await pool.query(
      `SELECT id, sender_id, receiver_id, content, created_at, read_at
       FROM messages
       WHERE (sender_id = $1 AND receiver_id = $2)
          OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC
       LIMIT $3`,
      [userId, friendId, limit]
    );
    // Mark all messages from friend to current user as read
    await pool.query(
      `UPDATE messages
       SET read_at = NOW()
       WHERE sender_id = $1 AND receiver_id = $2 AND read_at IS NULL`,
      [friendId, userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get unread message summary for current user
router.get('/unread', async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT m.sender_id AS friend_id,
              u.name AS friend_name,
              u.email AS friend_email,
              COUNT(*) AS unread_count
       FROM messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.receiver_id = $1 AND m.read_at IS NULL
       GROUP BY m.sender_id, u.name, u.email
       ORDER BY MAX(m.created_at) DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching unread chat summary:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Send a message to a friend (only if friendship is accepted)
router.post('/messages/:friendId', async (req, res) => {
  try {
    const userId = req.user.userId;
    const friendId = parseInt(req.params.friendId, 10);
    const { content } = req.body;

    if (!friendId) {
      return res.status(400).json({ message: 'friendId is required' });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    const areFriends = await ensureFriends(userId, friendId);
    if (!areFriends) {
      return res.status(403).json({ message: 'You can only chat with accepted friends' });
    }

    const result = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, content)
       VALUES ($1, $2, $3)
       RETURNING id, sender_id, receiver_id, content, created_at, read_at`,
      [userId, friendId, content.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error sending message:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
