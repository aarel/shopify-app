import express from 'express';
import db from '../db.js';

const router = express.Router();
// Helper function to escape CSV values
const escapeCSV = (value: string | number | null | undefined): string => {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

router.get('/export', (req, res) => {
  db.all('SELECT * FROM orders ORDER BY created_at DESC', (err, rows: any[]) => {
    if (err) {
      console.error('DB error:', err);
      res.status(500).send('DB error');
      return;
    }

    const format = req.query.format;
    if (format === 'csv') {
      const headers = ['shopify_id', 'total_price', 'customer_email', 'created_at'];
      const csv = [headers.join(',')]
        .concat(rows.map(r => headers.map(h => escapeCSV(r[h])).join(',')))
        .join('\n');
      res.header('Content-Type', 'text/csv');
      res.header('Content-Disposition', 'attachment; filename="orders.csv"');
      res.send(csv);
    } else {
      res.json(rows);
    }
  });
});

export default router;
