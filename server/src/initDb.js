/**
 * Создание таблиц в PostgreSQL. Запуск: node src/initDb.js
 */
const { pool } = require('./db');
require('dotenv').config();

async function init() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        phone VARCHAR(20) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS saved_addresses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        street VARCHAR(255) NOT NULL,
        house VARCHAR(50) NOT NULL,
        entrance VARCHAR(50),
        floor VARCHAR(20),
        apartment VARCHAR(20),
        label VARCHAR(100),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(100) PRIMARY KEY,
        unique_order_id VARCHAR(36) NOT NULL UNIQUE,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        location_id VARCHAR(50) NOT NULL,
        items JSONB NOT NULL DEFAULT '[]',
        customer_name VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(20) NOT NULL,
        delivery_address TEXT NOT NULL,
        delivery_time VARCHAR(100),
        total_amount INTEGER NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        sync_error TEXT,
        notes TEXT,
        payment_method VARCHAR(50),
        fulfillment_type VARCHAR(50),
        pickup_location_id VARCHAR(50),
        people_count INTEGER,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_saved_addresses_user_id ON saved_addresses(user_id);`);
    console.log('Таблицы созданы успешно.');
  } finally {
    client.release();
    await pool.end();
  }
}

init().catch((err) => {
  console.error('Ошибка инициализации БД:', err);
  process.exit(1);
});
