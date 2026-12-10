# SDD: Plant-Need-Driven Compost Recipe Recommender

**Standard:** IEEE 1016. **Version:** 1.0, 2026-09-30. **Companion:** SRS.md v1.0.
**Stack (closed):** Python 3.10, Streamlit, sklearn, CSV plus pickle. No other tech.

## 1. Context viewpoint (system in its world)

Actors: gardener, examiner, canteen staff. External data: Cornell C/N, UNL G2222, Permies NPK, Kaggle D1/D3/D2/D4, REAL survey. System boundary: CSVs plus 7 Python files plus Streamlit UI. Out of boundary: hardware, cloud, marketplace. Deployment: classroom laptop, offline, USB backup with PDF cards plus notebook HTML. Pre-mortem drivers: examiner calls data fake (answer: tier labels plus proxy plus holdout), P kills tomato (answer: guardrails), offline crash (answer: frozen reqs plus USB).

## 2. Module decomposition (blender / train / app)

```
ingredients.csv + plants.csv
  -> blender.py (Engine A, deterministic, zero ML)
  -> generator.py (Dirichlet mixes + noise, seed 42 -> recipes.csv)
  -> datacheck.py (range asserts on every load, fails loudly)
  -> train.py (Engine B, sklearn only -> pkl + metrics.json)
  -> app.py + need_matcher.py + optimizer.py + impact.py + benefits.py (Streamlit Layer 4)
```

| Module | Owns | Key function |
|--------|------|--------------|
| blender.py | C/N, NPK, moist, pH, grade | `blend(w) -> dict` pure, tested vs Cornell 30:1 plus/minus 2 |
| generator.py | SYN data | `generate(n=2000, seed=42)` Dirichlet to blender plus noise |
| datacheck.py | Contracts | `check(df)` NPK 0-10, C/N 4-150, pH 3-10, sum 1 plus/minus 1e-6 |
| train.py | Models | Dummy, Ridge, RF quality; RF maturity; writes metrics.json |
| need_matcher.py | Plant-need vector | cosine/distance of predicted compost vs need bands |
| optimizer.py | 3 ranked recipes | best-fit, balanced, use-my-waste + P/pH guardrail penalty |
| impact.py | LOO panel | drop each scrap, re-blend, delta quality |
| benefits.py | Savings | kg diverted, Rs saved, CO2 via cited factors |
| app.py | 5 screens + state | session state, sidebar 1-5, warnings, validation page |

Max 7 shipped files: fold generator plus datacheck into blender.py if needed; logic unchanged.

## 3. Data schema (file contracts)

**ingredients.csv (25 rows):** `id,name,group(Green/Brown),C,N,N_pct,P_pct,K_pct,moist_pct,dph`. Example: `banana_peel,Green` K-heavy; `dry_leaves,Brown` C-heavy. Ranges: NPK 0-10%, dph -3..+3.
**plants.csv (15 rows):** `id,name,family,N_lo,N_hi,P_lo,P_hi,K_lo,K_hi,pH_lo,pH_hi,stage_note`. Example tomato: N band high in veg, cut at fruiting; rose K-sensitive. Cross-check: D1 centroid inside band plus/minus 30% or flag.
**recipes.csv (~2,000 x ~32):** 25 proportion cols (sum 1) + `CN,N,P,K,moist,pH,quality(0-100),maturity(fast/med/slow)`. Built by generator, seed 42. Quality tiers labeled SYN-grounded.
**metrics.json:** `{quality_cv_r2: 0.784, train_cv_gap: 0.119, maturity_acc: 0.941, majority_baseline: 0.913, seed: 42}` (spike v2 reference; final rerun overwrites).
**REAL survey:** `day,green_kg,brown_kg,notes` 7-14 rows. Holdout sanity only.

## 4. ML pipeline viewpoint

Features: 25 proportions + blended CN, moist, pH (spike v2 CV R2 0.784 vs 0.596 raw-only). Steps: Dummy (floor) -> Ridge (linear baseline) -> RF(200, max_depth 10, min_samples_leaf 5) with k-fold CV. Maturity: RF classifier fast/med/slow with kill bar (must beat majority by over 5pp or fall back to rules; spike 0.941 vs 0.913 kept gate open but marginal). Killed: exact-days regression (v1 CV R2 0.47). Artifacts: quality_model.pkl, maturity_model.pkl, metrics.json. Report rule: CV scores only, every chart footnotes its tier (T2 lit, T3 Kaggle, SYN, T4 survey).

## 5. UX flows viewpoint

Screens: 1 My Plants (15 cards + pots + 2 presets) -> 2 My Waste (25 checks, Greens/Browns, low/med/high slider, survey autofill) -> 3 My Recipe (demo star: 3 cards with mix g/week, C/N/NPK/pH, grade badge, per-plant bars, P note, supplement disclaimer) -> 4 Impact (diverging LOO bars + one-liners) -> 5 Benefits (kg/Rs/CO2 + printable summary + future-scope teaser). Validation page (F6) plus warnings engine (F7) reachable from sidebar. State: Streamlit session, progress 1-5. Budgets: load under 3 s, rank under 2 s, 60-second demo in 5 taps. Edge cases: empty pick (guidance), all-browns (C/N warning), meat/dairy (block + text), citrus overload (pH warning).

## 6. Interface viewpoint (contracts between pieces)

- `blend(w: dict[id, float]) -> {cn, N, P, K, moist, ph, grade}`. Pre: sum 1 plus/minus 1e-6. Pure, no I/O.
- `generate(n, seed) -> recipes.csv`. Deterministic for fixed seed.
- `train(recipes.csv) -> (quality_model.pkl, maturity_model.pkl, metrics.json)`. Logs CV only.
- `match(need_vector, compost_vector) -> score 0..1` cosine/distance. Worked ref: tomato 0.91, spinach 0.88, rose 0.84.
- `optimize(needs, waste, k=3) -> [recipe x3]` with guardrail penalty on P/pH excess.
- `loo(recipe) -> [(id, delta)]` through blender. Worked ref: kitchen_veg -14.2, leaves -10.4, banana +3.5.
- `benefits(recipe) -> {kg_mo, rs_mo, co2e}` worked ref: 3.1 kg/wk diverted, ~Rs 120/mo.
- `check(df) -> ok | raise` datacheck ranges above. Called on every CSV load.

## 7. Design rationale (ADR1-ADR7 summary)

- ADR1 Streamlit over Flask: no frontend skill, offline classroom demo, reversible.
- ADR2 RF on proportions + blended features: 0.784 vs 0.596 raw-only; Ridge kept as honest baseline.
- ADR3 Maturity 3-class with kill bar: 0.941 vs 0.913 marginal, so ship gated or fall back to rules.
- ADR4 LOO through blender not RF perturbation: v1 perturbation gave ~0 deltas (method bug), blender deltas are real (-14.2/+3.8 class).
- ADR5 Synthetic labeled everywhere: prosecutor evidence (Lovelace, IBM); Kaggle proxy + canteen holdout, never claim field accuracy.
- ADR6 P (plus pH) guardrails in optimizer: excess-P runoff and lockout harm found by prosecutor; penalize over-application, stage-aware N cut.
- ADR7 Supplement disclaimer on screen: UGA CAES evidence; compost builds soil, does not replace fertilizer; viva armor.
Rejected: IoT bin, probe NPK, days regression, CNN, Flask, marketplace (future-scope slide only).

## 8. Traceability matrix (REQ -> module -> test)

| REQ | Module | Test (pass bar) |
|-----|--------|-----------------|
| REQ-001 plants picker | app.py | T1: 5 plant sets render cards + pots |
| REQ-002 waste picker | app.py | T2: 25 items, groups, slider persist in session |
| REQ-003 survey autofill | app.py, REAL csv | T3: autofill loads REAL mix |
| REQ-004 blend math | blender.py | T4: unit test vs hand calc |
| REQ-005 Cornell 30:1 | blender.py | T5 M1: within plus/minus 2 |
| REQ-006 generator | generator.py | T6: 2,000 rows, seed 42 byte-identical |
| REQ-007 train trio | train.py | T7: Dummy/Ridge/RF all log CV |
| REQ-008 CV R2 honest | train.py, F6 page | T8 M2: CV R2 over 0.60 (ref 0.784, gap 0.119) |
| REQ-009 kill bar | train.py | T9 M2: beats baseline +5pp or rules fallback |
| REQ-010 rank 3 | optimizer.py, need_matcher.py | T10: 3 options for 5 test sets |
| REQ-011 recipe card | app.py | T11: tomato ref C/N 26.6, NPK 1.7/0.4/1.6, pH 6.8, Q 89.5 |
| REQ-012 guardrails | optimizer.py | T12: high-P mix penalized/flagged |
| REQ-013 LOO deltas | impact.py | T13 M3: deltas nonzero (ref -14.2/-10.4/+3.5) |
| REQ-014 no RF perturb | impact.py | T14: code review, no perturb path |
| REQ-015 benefits | benefits.py | T15: kg/Rs/CO2 with factor citations |
| REQ-016 warnings | app.py | T16: meat blocked, all-browns warned |
| REQ-017 validation page | app.py | T17: CV + matrix + importances + tiers shown |
| REQ-018 datacheck | datacheck.py | T18: bad CSV raises loudly |
| REQ-019 D1 cross-check | plants.csv build | T19: centroid within 30% or flagged |
| REQ-020 disclaimer | app.py | T20: text present on recipe screens |

Ship gate: T1-T20 green (or T9 fallback documented), offline run, video max 3 min, report with limits + viva Q and A.
