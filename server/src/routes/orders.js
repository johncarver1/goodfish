const express = require('express');
const { pool } = require('../db');
const { authMiddleware } = require('../auth');

const router = express.Router();

function orderRowToJson(row) {
  return {
    id: row.id,
    uniqueOrderId: row.unique_order_id,
    locationId: row.location_id,
    items: row.items || [],
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    deliveryAddress: row.delivery_address,
    deliveryTime: row.delivery_time || undefined,
    totalAmount: Number(row.total_amount),
    status: row.status,
    syncError: row.sync_error || undefined,
    notes: row.notes || undefined,
    paymentMethod: row.payment_method || undefined,
    fulfillmentType: row.fulfillment_type || undefined,
    pickupLocationId: row.pickup_location_id || undefined,
    peopleCount: row.people_count ?? undefined,
    createdAt: row.created_at?.toISOString?.() || new Date().toISOString(),
  };
}

// Список заказов пользователя
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT id, unique_order_id, location_id, items, customer_name, customer_phone,
              delivery_address, delivery_time, total_amount, status, sync_error, notes,
              payment_method, fulfillment_type, pickup_location_id, people_count, created_at
       FROM orders WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.userId]
    );
    res.json(r.rows.map(orderRowToJson));
  } catch (err) {
    console.error('GET /orders/me', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Создать заказ (сохранить в БД)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const body = req.body;
    const id = body.id || `order-${Date.now()}`;
    const uniqueOrderId = body.uniqueOrderId || body.id || id;
    const client = await pool.connect();
    try {
      await client.query(
        `INSERT INTO orders (
          id, unique_order_id, user_id, location_id, items, customer_name, customer_phone,
          delivery_address, delivery_time, total_amount, status, sync_error, notes,
          payment_method, fulfillment_type, pickup_location_id, people_count
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        ON CONFLICT (id) DO NOTHING`,
        [
          id,
          uniqueOrderId,
          req.userId,
          body.locationId || '',
          JSON.stringify(body.items || []),
          body.customerName || '',
          body.customerPhone || '',
          body.deliveryAddress || '',
          body.deliveryTime || null,
          body.totalAmount ?? 0,
          body.status || 'pending',
          body.syncError || null,
          body.notes || null,
          body.paymentMethod || null,
          body.fulfillmentType || null,
          body.pickupLocationId || null,
          body.peopleCount ?? null,
        ]
      );
      const r = await client.query(
        `SELECT id, unique_order_id, location_id, items, customer_name, customer_phone,
                delivery_address, delivery_time, total_amount, status, sync_error, notes,
                payment_method, fulfillment_type, pickup_location_id, people_count, created_at
         FROM orders WHERE id = $1`,
        [id]
      );
      if (r.rows[0]) return res.status(201).json(orderRowToJson(r.rows[0]));
      return res.status(201).json({ id, uniqueOrderId, ...body, createdAt: new Date().toISOString() });
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('POST /orders', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;
