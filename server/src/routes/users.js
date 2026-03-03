const express = require('express');
const { pool } = require('../db');
const { authMiddleware } = require('../auth');

const router = express.Router();

function userRowToJson(row) {
  return {
    id: row.id,
    name: row.name || '',
    phone: row.phone,
    createdAt: row.created_at?.toISOString?.() || new Date().toISOString(),
  };
}

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT id, phone, name, created_at FROM users WHERE id = $1',
      [req.userId]
    );
    if (!r.rows[0]) return res.status(404).json({ error: 'Пользователь не найден' });
    res.json(userRowToJson(r.rows[0]));
  } catch (err) {
    console.error('GET /users/me', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.patch('/me', authMiddleware, async (req, res) => {
  try {
    const { name, phone } = req.body;
    const updates = [];
    const values = [];
    let i = 1;
    if (name !== undefined) {
      updates.push(`name = $${i++}`);
      values.push(String(name).trim());
    }
    if (phone !== undefined) {
      updates.push(`phone = $${i++}`);
      values.push(String(phone).trim().replace(/\D/g, ''));
    }
    if (updates.length === 0) {
      const r = await pool.query('SELECT id, phone, name, created_at FROM users WHERE id = $1', [req.userId]);
      return res.json(userRowToJson(r.rows[0]));
    }
    values.push(req.userId);
    const r = await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${i} RETURNING id, phone, name, created_at`,
      values
    );
    if (!r.rows[0]) return res.status(404).json({ error: 'Пользователь не найден' });
    res.json(userRowToJson(r.rows[0]));
  } catch (err) {
    console.error('PATCH /users/me', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;
