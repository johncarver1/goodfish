const express = require('express');
const { pool } = require('../db');
const { signToken } = require('../auth');

const router = express.Router();

function userRowToJson(row) {
  return {
    id: row.id,
    name: row.name || '',
    phone: row.phone,
    createdAt: row.created_at?.toISOString?.() || new Date().toISOString(),
  };
}

// Регистрация или вход по телефону (если пользователь есть — возвращаем его)
router.post('/register', async (req, res) => {
  try {
    const { phone, name } = req.body;
    const phoneNorm = String(phone || '').trim().replace(/\D/g, '');
    if (phoneNorm.length < 10) {
      return res.status(400).json({ error: 'Укажите корректный номер телефона' });
    }
    const client = await pool.connect();
    try {
      let row = (await client.query(
        'SELECT id, phone, name, created_at FROM users WHERE phone = $1',
        [phoneNorm]
      )).rows[0];
      if (!row) {
        await client.query(
          'INSERT INTO users (phone, name) VALUES ($1, $2) RETURNING id, phone, name, created_at',
          [phoneNorm, (name || '').trim() || 'Гость']
        );
        row = (await client.query(
          'SELECT id, phone, name, created_at FROM users WHERE phone = $1',
          [phoneNorm]
        )).rows[0];
      }
      const user = userRowToJson(row);
      const token = signToken(row.id);
      return res.json({ token, user });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('auth/register', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Вход по телефону (то же, что register — по номеру находим или создаём пользователя)
router.post('/login', async (req, res) => {
  try {
    const { phone } = req.body;
    const phoneNorm = String(phone || '').trim().replace(/\D/g, '');
    if (phoneNorm.length < 10) {
      return res.status(400).json({ error: 'Укажите корректный номер телефона' });
    }
    const client = await pool.connect();
    try {
      let row = (await client.query(
        'SELECT id, phone, name, created_at FROM users WHERE phone = $1',
        [phoneNorm]
      )).rows[0];
      if (!row) {
        await client.query(
          'INSERT INTO users (phone, name) VALUES ($1, $2) RETURNING id, phone, name, created_at',
          [phoneNorm, 'Гость']
        );
        row = (await client.query(
          'SELECT id, phone, name, created_at FROM users WHERE phone = $1',
          [phoneNorm]
        )).rows[0];
      }
      const user = userRowToJson(row);
      const token = signToken(row.id);
      return res.json({ token, user });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('auth/login', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;
