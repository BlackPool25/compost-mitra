# ARCHITECTURE v3: Compost Maturity (REAL data) + Recipe Recommender (Streamlit)

**Status:** AUTHORITATIVE (supersedes ARCHITECTURE.md v1 + ARCHITECTURE_V2.md on stack, data, and ML).
**Locked decisions:** Streamlit prototype (no React) · eco-premium garden · stepper wizard 1→5 · full recipe cards · Plotly interactive · ML trains on REAL sensor data only (Hafsa 452 + Mullick 94 batches) · blender is a calculator, never training data.

## 1. End-to-end (one diagram)

```
LAYER 0 REAL DATA (no simulation)
  Hafsa-Kibria 452 (Day,Temp,MC,pH,C/N,NH3,NO3,TN,TOC,EC,OM,T-value,GI,Score) CC-BY-4.0
  Mullick Kaggle 94 batches (same family + maturity indicators) + ACM NSysS'25 code (Apache-2.0, fork it)
  LIT: Cornell C/N + UNL G2222 + Permies NPK → ingredients.csv (25, calculator inputs only)
  D1 Crop-Rec 2200 + D3 Fertilizer-Rec → plants.csv sanity check only
  REAL survey: canteen 7-day weighing → survey.csv (holdout sanity, never train)
        │ clean + datacheck (units fixed: NPK %, pH 0-14, C/N 4-150, Σw=1±1e-6)
        ▼
LAYER 1 BLENDER (deterministic calculator, zero ML) — blender.py
  IN: proportions w (what user HAS) ─→ OUT: {C/N, NPK est, pH, MC} + heuristic_grade (comparison only)
  Pure function blend(w)->dict. Tested vs Cornell 30:1 ±2. NEVER generates training rows.
        │ provides initial-condition estimate at inference
        ▼
LAYER 2 ML on REAL (sklearn+XGB, in-process pickle) — train.py
  IN: REAL rows [Day,Temp,MC,pH,C/N,NH3,NO3,TN,TOC,EC,OM] ─→ OUT: {mature p, GI, C/N_pred, SHAP}
  GroupKFold by batch. Ladder: Dummy → Ridge/LogReg → RF(200,d≤10,leaf≥5) → XGB/CatBoost.
  Artifacts: maturity_model.pkl, metrics.json (CV mean±std, OOB, shuffled-y≈0, cross-dataset drop).
        │ serves
        ▼
LAYER 3 RECOMMENDER (rules, zero ML) — need_matcher.py + optimizer.py
  plants.csv need bands vs compost NPK est → cosine score − P-cap − pH-penalty → 3 ranked recipes
  impact.py: drop-one-ingredient → re-blend → re-predict (calculator + model re-inference)
  benefits.py: kg/₹/CO₂e with cited factors. constants.py holds disclaimer + guardrail strings.
        ▼
LAYER 4 APP (Streamlit, eco-premium, stepper 1 Plants → 2 Waste → 3 Recipe★ → 4 Impact → 5 Benefits+Validation)
  theme: primary #2D6A4F, bg #FFFBEB, sage #EDF2E7. Plotly diverging bars, donuts, heatmaps.
  Offline <3s. Session state. Printable summary + USB PDF backup. journal.csv persistence-lite (no DB).
```

## 2. User flow (60s demo)
Plants (tomato+rose+spinach, pots) → Waste (veg/banana/coffee/egg/leaves, med 3kg/wk, survey autofill) → Recipe★ (3 cards: mix g/week, C/N·NPK·pH pills, Mature 0.84±0.04 badge, per-plant bars 0.91/0.88/0.84, P-cap note, supplement disclaimer) → Impact (LOO bars −14.2/−10.4/+3.5 + SHAP lines) → Benefits (12.4kg/mo, ₹120/mo, CO₂e + donut) + Validation tab (CV, matrix, importances, domain-drop, tier footnotes).

## 3. What changed from v1/v2 and why
- KILLED: recipes.csv SYN-training (circular: RF learned own arithmetic), React+Vite+FastAPI+Postgres (2× load, breaks ₹0/offline/no-JS-skill constraints), exact-days regression (R² 0.47), vague quality 0-100 heuristic as target.
- KEPT: blender math, Ridge→RF ladder, kill bars, P-cap + disclaimer, D1/D3 sanity, canteen holdout, 5-screen flow.
- ADDED: REAL training (Hafsa+Mullick), GroupKFold, XGB/CatBoost (from forked code), SHAP/LIME, cross-dataset + reduced-feature honesty tables, DATA_CONTRACT freeze Wk2, journal.csv lite (no DB).

## 4. Parallel lanes (4 people, no idle)
- P1 data: ingredients + plants + survey (starts Day 1) — needs only S0 contract.
- P2 ML: REAL pull/clean + train + D1/D3 proxy — needs only S0 + REAL data.
- P3 eng: blender/datacheck + optimizer/impact/benefits (pure fns) — needs S0 + CSVs + pkl interface.
- P4 app: Streamlit shell on mocks (Day 1) → wire → polish/video/runbook — needs only S0 mocks, then real modules.
- Merge rule: S0 frozen end Wk2 (blend() + predict() + CSV schemas). Change after = version bump + TI-1..TI-7 rerun.
- Critical path: S0 → CSVs+pkl → optimizer → integration. Survey + docs + shell run off-path in parallel.

## 5. Risks (owner + trigger)
R1 domain shift (Qatar manure vs Indian kitchen waste) → report cross-dataset drop, canteen holdout sanity (P2). R2 feedstock-narrow GI/C/N gates → flag ±30% plant-band breaches, re-source rows (P1). R3 offline demo fail → frozen reqs + 2 green runs + USB PDF (P4). R4 scope creep (vision/sensors/marketplace) → OUT list, needs 4 signatures (P4).
