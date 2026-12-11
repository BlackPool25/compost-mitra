# CompostMitra Frontend (Placeholder Scaffold)

Minimal Next.js (App Router + TypeScript) placeholder wired to the FastAPI backend in `server.py`.
No styling, no design system — plain semantic HTML only.

## Prerequisites

- Backend (FastAPI) running on `:8000` (see repo root `server.py`).
- Node 18+ and npm.

## Run

```bash
cd frontend
cp .env.example .env.local   # or set NEXT_PUBLIC_API_URL=http://localhost:8420
npm install
npm run dev
```

- Frontend (compose): http://localhost:8421 · dev: http://localhost:3000
- Backend health: http://localhost:8420/api/health

## Typecheck / Build

```bash
npm run typecheck   # tsc --noEmit
npm run build
npm start
```

## Routes (all PLACEHOLDER)

| Route        | Backend call            |
| ------------ | ----------------------- |
| `/`          | GET /api/health         |
| `/studio`    | POST /api/blend (+ GET /api/ingredients for key names) |
| `/pile-twin` | POST /api/digital-twin (defaults 20kg / 58% / 26C / moderate) |
| `/recipes`   | POST /api/optimize-recipes (sample payload) |
| `/plants`    | GET /api/plants         |
| `/library`   | GET /api/ingredients    |
| `/ready-check` | GET /api/ml/metrics, POST /api/ml/predict |
| `/impact`    | POST /api/balance-waste (+ carbon placeholder) |
