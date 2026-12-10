# SRS: Plant-Need-Driven Compost Recipe Recommender (EVS Student Project)

**Standard:** IEEE 29148. **Version:** 1.0, 2026-09-30. **Status:** Draft for team approval.
**Source docs:** PLAN.md + ARCHITECTURE.md in `04-synthesis/`. Spike v2: `/tmp/opencode/spike_compost_v2.py` (all green).

## 1. Purpose

### 1.1 Problem
Home gardeners guess compost mixes and harm plants (excess nitrogen at fruiting grows leaves, no tomatoes). No public dataset links recipes to plant needs.

### 1.2 Goal
A zero-budget, software-only Streamlit app. A gardener ticks plants plus kitchen waste and gets a weekly recipe with predicted quality, per-scrap impact, and benefits. Demo runs offline in 60 seconds on a classroom laptop.

### 1.3 Intended readers
4-student team, EVS faculty examiner, viva panel. Grading weights: report plus analysis, working demo, honest methods.

### 1.4 Definitions
C/N: carbon to nitrogen ratio (unitless). NPK: nitrogen, phosphorus, potassium in %. LOO: leave-one-out. SYN: synthetic-but-grounded recipes.csv. CV: k-fold cross-validation. RF: Random Forest (sklearn).

## 2. Scope

### 2.1 IN
- 25-ingredient DB (ingredients.csv) from Cornell C/N, UNL G2222, Permies NPK list.
- 15-plant DB (plants.csv) with need bands, cross-checked against Kaggle D1.
- Deterministic blender (proportions to C/N, NPK, moisture, pH).
- recipes.csv (~2,000 rows, seeded RNG 42), primary ML training set.
- sklearn models: RF quality regressor plus RF 3-class maturity classifier with kill bar.
- Need-matching ranker returning 3 recipe options.
- LOO impact panel through blender, benefits panel (kg, Rs, CO2).
- Canteen 1-week waste survey chapter, report, demo video max 3 min.
- Validation page: CV scores, confusion matrix, feature importances, tier footnotes.

### 2.2 OUT (non-goals)
- Hardware, sensors, NPK probes.
- Lab-grade NPK claims or fertilizer replacement claims.
- Exact-days-to-maturity regression (spike v1 CV R2 0.47, killed).
- Deep learning, CNN vision, cloud AutoML.
- Marketplace, matcher, user accounts.
- Direct-application advice for meat, dairy, oil (blocked with warning text).

## 3. Stakeholders

| ID | Stakeholder | Interest | Priority |
|----|-------------|----------|----------|
| STK-1 | Home gardener (balcony, veg patch) | Simple recipe that fits my plants and waste | High |
| STK-2 | 4-student team | Ship in 6 weeks, Rs 0, pass viva | High |
| STK-3 | EVS examiner | Evidence of method, limits, India context | High |
| STK-4 | Canteen staff | 1-week weighing survey cooperation | Low |
| STK-5 | Future maintainers | Reproducible CSVs plus frozen requirements | Medium |

## 4. Constraints

- C-1 Budget Rs 0. No paid APIs, no cloud, no hardware.
- C-2 Software only. No physical bin. Python plus sklearn plus Streamlit.
- C-3 Team 4 people, 8 weeks max (6 build plus 2 reserve).
- C-4 Offline demo. Frozen requirements.txt, USB backup (PDF recipe cards plus notebook HTML).
- C-5 Honesty rule. Every SYN number labeled synthetic on screen and in report.
- C-6 Reproducibility. Seeded RNG 42, units fixed: NPK %, pH 0-14, C/N 4-150.

## 5. Assumptions and dependencies

- A-1 Classroom laptop runs Python 3.10 plus Streamlit from USB install.
- A-2 Literature values (Cornell, UNL) are valid ground truth for ingredients.csv.
- A-3 Kaggle D1 (2,200 rows) and D3 (~1k rows) stay downloadable under current licenses.
- A-4 Canteen allows 7 days of waste weighing (target 7-14 day-rows).
- A-5 Spike v2 results transfer to final 25-row table within tolerance (values will shift, direction holds).

## 6. Functional requirements

Format: ID, shall statement, source, priority (Must/Should).

- REQ-001 The app shall let the user pick 1 or more of 15 plants with pot counts and 2 presets ("Balcony beginner", "Veg patch"). Source: PLAN 6. Priority: Must.
- REQ-002 The app shall let the user tick waste from 25 items grouped Greens/Browns with low/med/high weekly slider. Source: PLAN 6. Priority: Must.
- REQ-003 The app shall offer "Use my canteen survey" autofill that loads the REAL survey mix. Source: ARCH 3. Priority: Should.
- REQ-004 Blender shall compute C/N = sum(w.C)/sum(w.N), NPK = sum(w.npk), moisture = sum(w.m), pH = 7.0 + sum(w.d pH) x 0.35 from proportions summing to 1. Source: ARCH 1. Priority: Must.
- REQ-005 Blender shall reproduce the Cornell 30:1 reference mix within plus/minus 2 (M1 gate). Source: PLAN 7. Priority: Must.
- REQ-006 Generator shall produce recipes.csv with ~2,000 rows via Dirichlet mixes through blender plus noise, seed 42. Source: ARCH 1. Priority: Must.
- REQ-007 train.py shall train Dummy then Ridge then RF(200 trees, depth max 10, min leaf 5) on proportions plus blended CN/moist/pH. Source: ARCH 1. Priority: Must.
- REQ-008 Quality model shall report CV R2 (spike v2: 0.784, train-CV gap 0.119) and never train R2 alone. Source: PLAN 4. Priority: Must.
- REQ-009 Maturity classifier (fast/med/slow) shall ship only if validation accuracy beats majority baseline by over 5pp, else fall back to rules (spike: 0.941 vs 0.913, marginal, gate open). Source: ADR3. Priority: Must.
- REQ-010 Optimizer shall rank 3 recipes (best-fit, balanced, use-my-waste) by plant-need match score. Source: ARCH 1. Priority: Must.
- REQ-011 Recipe card shall show mix table (g/week), C/N, NPK, pH, grade badge, per-plant suitability bars, P-guardrail note, supplement disclaimer. Source: PLAN 6. Priority: Must.
- REQ-012 Optimizer shall penalize over-application of P and flag pH out of band (guardrails). Source: ADR6. Priority: Must.
- REQ-013 Impact panel shall compute LOO deltas through blender (spike v2 e.g. drop kitchen_veg -14.2, drop leaves -10.4, drop banana +3.5) with one-line reasons. Source: ARCH 5. Priority: Must.
- REQ-014 Impact shall not use RF perturbation (spike v1 returned near-zero deltas, method bug). Source: ADR4. Priority: Must.
- REQ-015 Benefits panel shall show kg diverted/month, Rs fertilizer saved, CO2 avoided with cited factors, plus printable summary. Source: PLAN 4. Priority: Must.
- REQ-016 Warnings engine shall block meat/dairy/oil, warn on all-browns and citrus overload. Source: ARCH 4. Priority: Must.
- REQ-017 Validation page shall show CV scores, confusion matrix, importances, dataset tier footnotes. Source: ARCH 4. Priority: Must.
- REQ-018 datacheck.py shall reject bad CSV loads (NPK 0-10%, C/N 4-150, pH 3-10, proportions sum 1 plus/minus 1e-6). Source: ARCH 3. Priority: Must.
- REQ-019 Plant need bands shall cross-check D1 centroids within plus/minus 30% or flag the row (M2 gate). Source: ARCH 3. Priority: Should.
- REQ-020 The app shall carry "Supplement, not fertilizer replacement" on recipe screens. Source: ADR7. Priority: Must.

## 7. Quality attributes (measurable)

- QA-1 Performance: cold load under 3 s on classroom laptop; recipe rank under 2 s for 3 options.
- QA-2 Offline: full 5-screen flow works with no network after pip install.
- QA-3 Usability: 60-second demo path (plants to recipe) needs max 5 taps; empty selection shows guidance, never a crash.
- QA-4 Reliability: RF quality CV R2 over 0.60 on SYN for ship (M2); maturity kill bar per REQ-009.
- QA-5 Accuracy honesty: every predicted number traces to ingredients.csv/plants.csv; SYN labeled synthetic on each chart.
- QA-6 Maintainability: one repo, 7 Python files max; frozen requirements.txt; seed 42 reproduces recipes.csv byte-identical.
- QA-7 Portability: runs on Windows plus Linux classroom machines from USB backup.

## 8. Data requirements

- DR-1 ingredients.csv: 25 rows, cols id, name, group, C, N, N_pct, P_pct, K_pct, moist_pct, dph. Units per C-6.
- DR-2 plants.csv: 15 rows, cols id, name, family, N_lo/hi, P_lo/hi, K_lo/hi, pH_lo/hi, stage_note.
- DR-3 recipes.csv: ~2,000 rows x ~32 cols (25 proportions plus CN, N, P, K, moist, pH, quality 0-100, maturity). Seed 42.
- DR-4 models: quality_model.pkl, maturity_model.pkl, metrics.json (CV R2, gap, acc, baseline).
- DR-5 REAL survey: 7-14 rows (day, waste kg by group). Holdout sanity only.

## 9. Acceptance (ship gate)

- AC-1 Runs offline; 3 recipe options for at least 5 test plant sets.
- AC-2 CV R2 reported (not train); kill bar resolved one way with evidence.
- AC-3 Tomato demo: C/N ~26.6, NPK ~(1.7, 0.4, 1.6), pH ~6.8, quality ~89.5, matches tomato 0.91 / spinach 0.88 / rose 0.84 (spike v2 reference; final values may shift).
- AC-4 Every number traceable; limitations plus viva Q and A in report; demo video max 3 min.
- AC-5 Deliberately skipped: hardware, marketplace, CNN, exact-days.

## 10. Trace hooks

Each REQ maps to an SDD module plus a test in SDD section 8. Milestones M1 (blender plus/minus 2), M2 (R2 over 0.6, kill bar), M3 (end-to-end tomato, nonzero deltas).
