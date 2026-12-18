# AGENTS.md

## Project overview

- MoneyMind: personal finance + community + courses (university thesis project).
- npm workspaces monorepo: `backend/` (API) + `frontend/` (web app). Root scripts orchestrate both.

## Commands (run from repo root unless noted)

- Install: `npm install`
- Dev (both): `npm run dev` (runs backend and frontend via `concurrently`)
- Backend only: `cd backend && npm run dev` (runs migrations, then starts `nodemon app.js`)
- Frontend only: `cd frontend && npm run dev` (Next.js dev server)
- Backend tests: `cd backend && npm test` (Node built-in runner: `node --test test/*.test.js`)
- Single backend test: `cd backend && node --test test/<file>.test.js`
- DB migrations: `cd backend && npm run db:migrate` (or `npm run db:migrate:local` / `npm run db:migrate:cloud`)
- Frontend lint/build: `cd frontend && npm run lint` / `npm run build`

## Architecture

- Backend (`backend/`, ESM, Node/Express 4, Sequelize 6 + MySQL):
  - Entry: `app.js`. Routes mounted at `/auth`, `/transactions`, `/posts`, `/courses`, `/categories`, `/communities`, `/wallet`, `/notifications`; Swagger UI at `/api-docs`.
  - Structure: `routes/` -> `controllers/` (+ `services/`, `utils/`), `models/`, `middlewares/`, `migrations/`, `seeders/`, `config/`.
  - DB config: `config/sequelize.cjs` (used by the app and `sequelize-cli`). Auth/JWT helpers in `config/`.
- Frontend (`frontend/`, Next.js 15 App Router, React 19, Tailwind 4):
  - `src/app/` (routes/layouts; mixed JS/TS, e.g. `layout.js`, `page.tsx`), `src/context/` (auth), plus `components/`, `services/`, `hooks/`, `utils/`, `types/`, `constants/`.
  - Uses `@/*` path alias (see `frontend/jsconfig.json` and `frontend/tsconfig.json`).

## Conventions / notes

- Follow existing module patterns and naming; keep route/controller/model changes consistent with nearby code.
- Project docs and UI text are primarily Spanish; preserve language/style where relevant.
- Config is via env files (`.env.example` at root; backend reads `.env`/`.env.local`, frontend uses `NEXT_PUBLIC_API_URL`). Never commit secrets (`JWT_SECRET_KEY`, DB credentials).
- There are no frontend tests and the root `npm test` is a placeholder; use backend tests for backend changes.
