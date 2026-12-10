# ML SPEC v3: targets, metrics, explainability (REAL data only)

## 1. Targets (no vague quality score)
- **GI (germination index)** regression → mature if ≥80% (OSU/USCC, feedstock-dependent).
- **C/N** regression → mature if ≤20-25.
- **T-value** (C/N_final ÷ C/N_initial) → mature if <0.6-0.7.
- **Score/class** classifier → P(mature) + confidence (primary ship target).

## 2. Training protocol
Features: Day,Temp,MC,pH,C/N,NH3,NO3,TN,TOC,EC,OM (+blended init at inference with Day=21,Temp=55 defaults).
Split: **GroupKFold by batch** (same pile day-10/11 never split across folds). Report mean±std, OOB, per-class F1, confusion matrix.
Ladder (in order): Dummy (floor) → Ridge/LogReg (honest baseline) → RF(200, max_depth≤10, min_leaf≥5, seed 42) → XGBoost/CatBoost (from Mullick/Hafsa forked code).
Honesty tables (mandatory): full-feature vs reduced (temp+MC+pH only) + in-distribution vs cross-dataset (train Hafsa → test Mullick, expect 10-20pp drop, disclosed) + shuffled-y ≈0 harness.
Kill bar: ship RF/XGB only if beats majority +5pp, else rule table (C/N+GI+checklist). Either outcome recorded in metrics.json + validation page.

## 3. Ranking (rules, not ML)
`score = cosine(need_vector, compost_vector) − P_excess_penalty − pH_band_penalty` → 3 options (best-fit / balanced / use-my-waste constrained to ticked waste). Stage notes (cut N at fruiting), meat/dairy/oil blocked, citrus/all-browns warnings.

## 4. Explainability (3 levels, all on screen)
- **L1 per-recipe:** SHAP deltas (e.g. C/N +0.21, NH3 −0.12, K-overshoot −0.09) + rule-trace (which band hit/missed) + confidence ±. Plotly bars.
- **L2 per-scrap:** drop-one → re-blend → re-predict deltas (ref pattern veg −14 / leaves −10 / banana +3.5, values shift with final tables) + one-liners. Method labeled calculator+re-inference.
- **L3 global:** importances, matrix, domain-drop + reduced-feature tables, tier footnote on every chart (`T1 REAL 546 rows | LIT calc only for mix | D1 proxy sanity`).
Wording guard: association-only for journal insights (n=1, no causal claims); forbidden words test (`proves/causes` fails CI). Disclaimer `Supplement, builds soil — not fertilizer replacement` on every card + payload (constants.py single source).
