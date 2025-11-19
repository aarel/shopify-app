import crypto from 'crypto';
import express from 'express';
import db from '../db.js';

const router = express.Router();
const SHOPIFY_HMAC_HEADER = 'x-shopify-hmac-sha256';

const parseTotalPrice = (order: any): number => {
  if (order.total_price) {
    return Number(order.total_price);
  }
  const amount =
    order.total_price_set?.shop_money?.amount ||
    order.current_total_price ||
    order.current_total_price_set?.shop_money?.amount ||
    0;
  return Number(amount) || 0;
};

const verifySignature = (req: express.Request): { valid: boolean; reason?: string } => {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) {
    return { valid: false, reason: 'Missing SHOPIFY_WEBHOOK_SECRET' };
  }

  const received = req.header(SHOPIFY_HMAC_HEADER);
  if (!received) {
    return { valid: false, reason: 'Missing HMAC header' };
  }

  const rawBody = req.rawBody ?? Buffer.from(req.body ? JSON.stringify(req.body) : '');
  const digest = crypto.createHmac('sha256', secret).update(rawBody).digest('base64');

  const receivedBuffer = Buffer.from(received, 'utf8');
  const digestBuffer = Buffer.from(digest, 'utf8');

  if (receivedBuffer.length !== digestBuffer.length) {
    return { valid: false, reason: 'HMAC length mismatch' };
  }

  try {
    const valid = crypto.timingSafeEqual(receivedBuffer, digestBuffer);
    return { valid, reason: valid ? undefined : 'HMAC comparison failed' };
  } catch (err) {
    return { valid: false, reason: (err as Error).message };
  }
};

router.post('/webhook/orders', (req, res) => {
  const { valid, reason } = verifySignature(req);
  if (!valid) {
    const status = reason === 'Missing SHOPIFY_WEBHOOK_SECRET' ? 500 : 401;
    console.warn(`Rejected Shopify webhook: ${reason}`);
    res.status(status).send('Invalid webhook signature');
    return;
  }

  const order = req.body;
  if (!order || !order.id) {
    res.status(400).send('Invalid payload');
    return;
  }

  const totalPrice = parseTotalPrice(order);
  const customerEmail = order.email || order.customer?.email || '';
  const createdAt = order.created_at || new Date().toISOString();

  const query = `
    INSERT INTO orders (shopify_id, total_price, customer_email, created_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(shopify_id) DO UPDATE SET
      total_price = excluded.total_price,
      customer_email = excluded.customer_email,
      created_at = excluded.created_at
  `;

  db.run(query, [order.id, totalPrice, customerEmail, createdAt], (err) => {
    if (err) {
      console.error('DB error:', err);
      res.status(500).send('DB error');
    } else {
      console.log('Order processed:', order.id);
      res.status(200).send('Order received');
    }
  });
});

export default router;
