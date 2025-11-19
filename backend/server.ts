import express from 'express';
import type { Request } from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import webhookRoutes from './routes/webhook.js';
import exportRoutes from './routes/export.js';
import graphqlRoutes from './graphql.js';
import './db.js';

const app = express();
app.use(cors());  // Enable CORS for all routes
app.use(bodyParser.json({
  verify: (req, _res, buf) => {
    (req as Request & { rawBody?: Buffer }).rawBody = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  }
})); // Parse JSON bodies and retain raw payload for webhook verification
app.use('/graphql', graphqlRoutes);  // Register GraphQL route

app.get('/', (_req, res) => {
  res.send('Shopify Demo API running');
});

// Register route handlers
app.use(webhookRoutes);
app.use(exportRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on ${PORT}`);
});

export default app;
