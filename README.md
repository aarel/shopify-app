# Shopify Demo App
Full-stack Shopify reference built with Next.js for the storefront, Express for API/webhooks, and Tailwind CSS for styling.

## Overview
This repo ships a simple Shopify-style storefront that tracks orders, exposes webhook endpoints, and demonstrates how a shop might layer analytics, dashboards, and exports on top of real-time events. The backend is a TypeScript Express API that persists orders in SQLite, while the frontend is a Next.js/React experience built with Tailwind for responsive layouts and A/B promo experiments.

## Why this exists
- Show how to pair Shopify webhooks with a lightweight backend (Express + SQLite) without needing a full database.
- Provide a storefront dashboard that calculates totals, exposes exports, and lets you tweak banner content with a live UI.
- Offer a clean codebase people can fork to prototype custom commerce or operations tooling.

## Tech Stack
- **Frontend:** Next.js 16 (Turbopack) with React, TailwindCSS 3, and global styles in `frontend/styles/globals.css`.
- **Backend:** Express, SQLite, and route handlers under `backend/routes/` for `webhook/orders`, exports, and helpers like `graphql.ts`.
- **Dev Tooling:** TypeScript, TSX, Concurrently, PostCSS, and npm scripts defined in `package.json`.
- **Runtime:** Node.js 22+.

## Architecture
- `backend/` contains the Express server (`server.ts`), webhook route, SQLite bootstrapping (`db.ts`), and any shared GraphQL helpers.
- `frontend/` holds Next.js pages (`pages/`), reusable components, and Tailwind config. `frontend/pages/dashboard.tsx` reads from the backend to surface metrics and export buttons.
- `db.sqlite` captures persisted orders so you can replay dashboards without re-running webhooks.
- `frontend/pages/index.tsx` renders promos, while `backend/routes/webhook.ts` ingests Shopify-style payloads secured with `SHOPIFY_WEBHOOK_SECRET`.
- `/export` exposes CSV/JSON downloads straight from persisted orders.

## Features
| Layer | Description |
|-------|-------------|
| 🖥️ **Frontend** | Tailwind-powered Next.js interface with promo variants, metrics, and responsive hero sections. |
| ⚙️ **Backend** | Express API that validates Shopify webhook HMACs, stores orders, and offers export endpoints. |
| 🧾 **Database** | SQLite persistence (`db.sqlite`) seeded when the backend boots so dashboards can rehydrate. |
| 📊 **Dashboard** | `frontend/pages/dashboard.tsx` fetches order aggregates and renders totals plus export buttons. |
| 🧪 **A/B Testing Demo** | Banner toggles between two variants with motion-safe transitions to demonstrate client-side experiments. |
| 🔄 **Exports** | `/export/csv` and `/export/json` deliver the current orders table for analytics pipelines. |

## Setup
1. **Install prerequisites**: Node.js 22+ and npm.
2. **Install dependencies**:
   ```bash
   npm install
   npm install --prefix frontend
   ```
3. **Set required environment variable**:
   ```bash
   export SHOPIFY_WEBHOOK_SECRET=your_shared_secret
   ```
   This ensures `/webhook/orders` validates incoming requests.

## Running the app
- `npm run dev` – starts both backend (TSX watch) and frontend (Next dev) concurrently.
- `npm run build` – compiles backend into `dist/`.
- `npm start` – runs the compiled backend (`dist/backend/server.js`).
- `npm run build --prefix frontend` followed by `npm run start --prefix frontend` – builds and serves the production Next.js app.
- `npm run tailwind:init` – reinitializes Tailwind and PostCSS configs if you regenerate styles.
- WSL/Windows note: if you need the Next dev server reachable from the host browser, run `npm run dev:frontend:host` (binds to `0.0.0.0:3000`).

## Testing webhook flow
Trigger the webhook locally with curl (adjust port/secret as needed):
```bash
curl -X POST http://localhost:5000/webhook/orders \
  -H "Content-Type: application/json" \
  -d '{"id":"order_001","total_price":"99.99","email":"demo@shopify.com","created_at":"2025-10-29T12:00:00Z"}'
```
Confirm the backend logs the order and `frontend/pages/dashboard.tsx` aggregates it.

## Project structure

```
shopify-app/
├─ backend/
│  ├─ db.ts            # Shared SQLite setup
│  ├─ routes/
│  │  ├─ webhook.ts     # Shopify webhook handler
│  │  └─ export.ts      # CSV/JSON exports
│  └─ server.ts        # Express + middleware
├─ frontend/
│  ├─ pages/
│  │  ├─ _app.tsx      # Global CSS entry
│  │  ├─ index.tsx     # Promo experience
│  │  └─ dashboard.tsx # Order metrics UI
│  ├─ components/      # Shared UI bits
│  ├─ styles/globals.css
│  ├─ tailwind.config.js
│  └─ package.json
├─ db.sqlite
├─ package.json
└─ README.md
```

## Future updates
1. Upgrade the webhook handler to support Shopify HMAC verification and retries.
2. Add Jest/Vitest suites under `backend/__tests__/` and `frontend/__tests__/`.
3. Implement user authentication and per-shop configuration for banners.
4. Replace SQLite with a managed database adapter for production-grade durability.
5. Expand dashboard exports (filters, pagination, scheduled reports).
