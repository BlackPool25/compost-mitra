# ARCHITECTURE v2: React + FastAPI + Postgres + monitoring loop

Layers 0–3 UNCHANGED (sources → blender → SYN → sklearn models). Layer 4 REPLACED + Layer 5 ADDED.

```
Layers 0-3: LIT/Kaggle/REAL → blender.py → recipes.csv → train.py → *.pkl (unchanged)
        │
        ▼
┌── LAYER 4: BACKEND (FastAPI, Python — models served in-process) ──────────────┐
│  GET  /api/plants  ·  POST /api/recipe/recommend → 3 ranked recipes           │
│  POST /api/recipe/impact (blender-routed LOO)  ·  CRUD /api/batches /api/journal│
│  GET  /api/insights?household → adherence, trends, reminders (RULES, not ML)  │
│  SQLAlchemy + Alembic; docker-compose (api+db); local runbook (no-Docker path) │
└───────┬───────────────────────────────────────────────────────────────────────┘
        │ Postgres 15: households(id) → plants(user plants+pots) → batches(mix,
        │ recipe_id, predicted grade) → journal_entries(date,plant,stage,health
        │ 1-5,note,dose) → observations. Seed script loads ingredients+plants CSVs.
        ▼
┌── LAYER 5: FRONTEND (React+Vite, design tokens, typed api-client on mocks) ───┐
│  Screens: Plants → Waste → Recipe → Impact → Benefits → NEW: My Garden        │
│  (per-plant timelines, batch log, journal form, insights dashboard) + F6      │
│  Validation page (CV scores, tiers footnotes — the viva shield, now a route). │
└───────────────────────────────────────────────────────────────────────────────┘

Monitoring loop (the headline): log batch → apply dose → journal health/stage →
insights (adherence %, dose-vs-health TRENDS worded as association) → stage-aware
re-feed reminder → next batch. Demo seeded with 1 household + 3 journal entries.
```

## Debt / risk watch (new)
R1 integration crunch Wk5 (mitigate: contracts frozen Wk2, mocks match contracts).
R2 cold-start demo fail (runbook rehearsal + video + PDF backup).
R3 monitoring overclaim (association wording enforced in constants file + tests).
R4 auth temptation (banned v1; household_id in localStorage).
Workload: ~43 est. points over 6 weeks × 4 people — tight but shippable IF S1 contracts
freeze on time. First cut if slipping: insights screen → static summary; monitoring stays.
