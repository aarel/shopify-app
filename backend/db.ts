import path from 'path';
import sqlite3 from 'sqlite3';

const databasePath = path.resolve('db.sqlite');
const db = new sqlite3.Database(databasePath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err);
  }
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shopify_id TEXT UNIQUE,
    total_price REAL,
    customer_email TEXT,
    created_at TEXT
  )`);
  db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_shopify_id ON orders (shopify_id)`);
});

export default db;
