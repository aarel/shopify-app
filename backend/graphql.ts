import express from 'express';
import { buildSchema } from 'graphql';
import { createHandler } from 'graphql-http/lib/use/express';
import db from './db.js';

type OrderRecord = {
  id: number;
  shopify_id: string;
  total_price: number;
  customer_email: string | null;
  created_at: string;
};

const schema = buildSchema(`
  type Order {
    id: ID!
    shopify_id: String!
    total_price: Float!
    customer_email: String
    created_at: String!
  }

  type Query {
    orders: [Order!]!
  }
`);

const fetchOrders = (): Promise<OrderRecord[]> =>
  new Promise((resolve, reject) => {
    db.all('SELECT * FROM orders ORDER BY created_at DESC', (err, rows: OrderRecord[]) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });

const root = {
  orders: async (): Promise<OrderRecord[]> => {
    try {
      return await fetchOrders();
    } catch (err) {
      console.error('Failed to resolve GraphQL orders:', err);
      return [];
    }
  },
};

const router = express.Router();
router.use('/', createHandler({ schema, rootValue: root }));

export default router;
