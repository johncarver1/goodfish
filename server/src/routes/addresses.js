const express = require('express');
const { pool } = require('../db');
const { authMiddleware } = require('../auth');

const router = express.Router();

function addrRowToJson(row) {
  return {
    id: row.id,
    street: row.street,
    house: row.house,
    entrance: row.entrance || undefined,
    floor: row.floor || undefined,
    apartment: row.apartment || undefined,
    label: row.label || undefined,
  };
}

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(
      'SELECT id, street, house, entrance, floor, apartment, label FROM saved_addresses WHERE user_id = $1 ORDER BY created_at',
      [req.userId]
    );
    res.json(r.rows.map(addrRowToJson));
  } catch (err) {
    console.error('GET /addresses/me', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.post('/me', authMiddleware, async (req, res) => {
  try {
    const { street, house, entrance, floor, apartment, label } = req.body;
    if (!street || !house) {
      return res.status(400).json({ error: 'Укажите улицу и дом' });
    }
    const r = await pool.query(
      `INSERT INTO saved_addresses (user_id, street, house, entrance, floor, apartment, label)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, street, house, entrance, floor, apartment, label`,
      [
        req.userId,
        String(street).trim(),
        String(house).trim(),
        entrance ? String(entrance).trim() : null,
        floor ? String(floor).trim() : null,
        apartment ? String(apartment).trim() : null,
        label ? String(label).trim() : null,
      ]
    );
    res.status(201).json(addrRowToJson(r.rows[0]));
  } catch (err) {
    console.error('POST /addresses/me', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.delete('/me/:id', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(
      'DELETE FROM saved_addresses WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );
    if (r.rowCount === 0) return res.status(404).json({ error: 'Адрес не найден' });
    res.status(204).send();
  } catch (err) {
    console.error('DELETE /addresses/me/:id', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;
