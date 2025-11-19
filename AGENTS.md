# Repository Guidelines

## Project Structure & Module Organization
- Backend TypeScript lives under `backend/`; Express routes (`routes/`), GraphQL handler (`graphql.ts`), and shared SQLite bootstrapping (`db.ts`) power the API.
- The Next.js storefront sits in `frontend/` with pages in `pages/`, reusable UI in `components/`, and Tailwind styles in `styles/`.
- Root-level configs (`tsconfig.json`, `package.json`) govern backend builds. Frontend keeps its own `package.json` and lockfile.

## Build, Test, and Development Commands
- `npm run dev` – runs backend (`tsx watch`) and frontend (`next dev`) concurrently for local development.
- `npm run build` – compiles backend TypeScript into `dist/`.
- `npm start` – launches the compiled backend (`dist/backend/server.js`); run after `npm run build`.
- `npm run build --prefix frontend` – produces the production `.next` bundle. Follow with `npm run start --prefix frontend` to serve it.
- `npm run tailwind:init` – regenerates Tailwind and PostCSS config files if you need to reinitialize them.
- No automated tests yet; add them before introducing `npm test`.

## Coding Style & Naming Conventions
- Use TypeScript across backend files; prefer ES module syntax (`import`/`export`).
- Follow Prettier-style 2-space indentation and keep imports sorted by module path.
- React components use PascalCase filenames (`PromoBanner.tsx`, `Dashboard.tsx`). Route files inside Express are kebab/pascal agnostic but should match endpoint intent.
- Tailwind 3 utilities style the UI; keep custom CSS in `styles/globals.css`.

## Testing Guidelines
- Add unit tests with your preferred framework (Jest or Vitest) under `backend/__tests__/` or `frontend/__tests__/`.
- Name test files `<module>.test.ts` for backend and `<Component>.test.tsx` for frontend.
- Ensure any new GraphQL/REST handlers include happy-path and failure coverage before merging.

## Environment Configuration
- Define `SHOPIFY_WEBHOOK_SECRET` in your environment so webhook requests can be authenticated in `backend/routes/webhook.ts`.

## Commit & Pull Request Guidelines
- Commit messages should follow the conventional summary format used in the repo: imperative present tense (“Add webhook HMAC check”).
- Each PR should describe the change, note affected endpoints or UI, and include screenshots or curl snippets when visual or API behavior changes.
- Link related issues in the PR description and call out deployment or configuration steps (e.g., new env vars like `SHOPIFY_WEBHOOK_SECRET`).
