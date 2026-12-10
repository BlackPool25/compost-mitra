# ARCHITECTURE: Plant-Need-Driven Compost Recipe Recommender

## 1. System map (read top-down: data → engines → app)

```
┌───────────────────────────── LAYER 0: SOURCE DATA ─────────────────────────────┐
│                                                                                │
│  LIT tables              Kaggle proxies              REAL survey               │
│  ┌───────────┐    ┌──────────────────────┐    ┌──────────────────┐              │
│  │Cornell C/N│    │ D1 Crop-Rec 2,200rows│    │ Canteen weighing │              │
│  │UNL G2222  │    │ D3 Fertilizer-Rec    │    │ 1 week, kg/day   │              │
│  │Permies NPK│    │ D2/D4 India soil     │    │ + house kitchen  │              │
│  └─────┬─────┘    └──────────┬───────────┘    └────────┬─────────┘              │
│        │                     │                         │                        │
│        ▼                     ▼                         ▼                        │
│  ingredients.csv (25)   validation only          holdout sanity check          │
│  plants.csv (15)        + need-logic cross-check + "real data" chapter         │
└─────────────────────────────┼──────────────────────────────────────────────────┘
                              │
┌─────────────────────────────▼ LAYER 1: ENGINE A (deterministic blender) ───────┐
│  blender.py                                                                    │
│  IN:  proportions w[12..25] (Σ=1)                                              │
│  OUT: C/N  = Σ(w·C)/Σ(w·N)  |  NPK = Σ(w·npk)  |  moist = Σ(w·m)               │
│        pH  = 7.0 + Σ(w·ΔpH)·0.35  |  maturity class, grade                     │
│  Pure arithmetic. Zero ML. Fully explainable. Tested Wk1 vs Cornell 30:1.      │
└─────────────────────────────┼──────────────────────────────────────────────────┘
                              │ generates
┌─────────────────────────────▼ LAYER 2: SYN DATASET ───────────────────────────┐
│  recipes.csv (~2,000 rows): random Dirichlet mixes → blender → +noise          │
│  cols: 25 proportions + CN, NPK, moist, pH, quality(0-100), maturity(f/m/s)    │
│  Quality tier: SYNTHETIC-but-grounded (every row traceable to LIT values).     │
└─────────────────────────────┼──────────────────────────────────────────────────┘
                              │ trains
┌─────────────────────────────▼ LAYER 3: ENGINE B (ML, sklearn only) ───────────┐
│  train.py                                                                      │
│   quality: Dummy → Ridge → RF(200, depth≤10, leaf≥5)  CV R² spike: 0.784      │
│   maturity: RF classifier fast/med/slow  CV acc 0.941 (kill bar: baseline+5pp) │
│  Artifacts: quality_model.pkl, maturity_model.pkl, metrics.json                │
└─────────────────────────────┼──────────────────────────────────────────────────┘
                              │ serves
┌─────────────────────────────▼ LAYER 4: APP (Streamlit) ───────────────────────┐
│  need_matcher.py: plant-need vector vs predicted compost → cosine/dist score   │
│  optimizer.py:  ranked 3 recipes (best-fit / balanced / use-my-waste)          │
│  impact.py:     leave-one-out THROUGH blender → per-scrap deltas               │
│  benefits.py:   kg diverted, ₹ saved, CO₂ (cited factors)                      │
│  app.py:        5 screens (plants → waste → recipe → impact → benefits)        │
└────────────────────────────────────────────────────────────────────────────────┘
```

## 2. Dataset inventory: size + quality

| ID | Dataset | Size | Quality tier | Role | Trust level |
|----|---------|------|--------------|------|-------------|
| LIT | Cornell + UNL G2222 + Permies + banana-peel study | ~40 material records | T2 (extension pubs, peer-reviewed) | Ground truth for ingredients.csv | HIGH — cite in report |
| D1 | Kaggle Crop-Rec (atharvaingle) | 2,200 rows, 7 cols | T3 (curated, widely used, Apache-2.0) | Validate need-matching; sanity-check plant needs | MEDIUM-HIGH |
| D3 | Kaggle Fertilizer-Rec (nishchalchandel) | ~1k rows (verify on download) | T3 (beginner set) | Framing analog + baseline comparison | MEDIUM |
| D2/D4 | Crop-Soil + India soil DB | small–medium | T3 | India context tables | MEDIUM |
| SYN | recipes.csv (generated) | 2,000 rows × ~32 cols | SYN-grounded (seeded RNG 42, reproducible) | Primary ML training | MEDIUM — labeled synthetic, CV-honest |
| REAL | Canteen survey | ~7–14 rows (days × waste kg) | T4 (primary, tiny) | Holdout sanity + EVS chapter | LOW-n but REAL — never overclaim |

Total ML-relevant: ~2,000 SYN + 2,200 D1 proxy. Report rule: every chart footnotes its tier.

## 3. Cross-dataset connections (how they join)

```
Shared keys (the "glue" scales — all NPK in % , pH 0-14, C/N unitless):

LIT ──N,P,K,C/N,moisture,pH-effect──▶ ingredients.csv ──┐
                                                        ├─▶ blender ─▶ SYN ─▶ train
D1 ──N,P,K,pH ──▶ validates plant need bands ──▶ plants.csv ─┘  (cross-check:
      e.g. D1 tomato rows' NPK centroid must fall inside plants.csv tomato band ±30%,
      else flag plant row for re-sourcing — M2 gate)
D3 ──soil+env→fertilizer ─▶ validates optimizer direction (our recipe should push
      deficient soil toward D3's recommended band — qualitative check in report)
REAL ──kg/day waste mix ─▶ feasibility filter (optimizer's "use-my-waste" option
      constrained to waste the canteen actually produces) + holdout: run REAL mix
      through blender+model, report predicted vs heuristic grade (sanity, not proof)
```

Connection contract: `datacheck.py` (Wk2) asserts units/ranges on every CSV load
(NPK 0–10%, C/N 4–150, pH 3–10, proportions Σ=1±1e-6) and fails loudly otherwise.

## 4. Feature list (v1 ship)

F1 Plant picker (15 cards + pots + presets) · F2 Waste picker (25 items, greens/browns groups,
qty slider, survey autofill) · F3 Recipe cards ×3 (mix table g/week, C/N·NPK·pH, grade badge,
per-plant suitability bars, guardrail notes, supplement disclaimer) · F4 Scrap-impact chart
(LOO diverging bars + one-liners) · F5 Benefits (kg/₹/CO₂ + printable summary) · F6 Validation
page (CV scores, confusion matrix, feature importances, tier footnotes — the viva shield) ·
F7 Warnings engine (all-browns, citrus overload, meat/dairy block, P-cap).
Explicitly v2 (not built): hardware, marketplace, CNN, exact-days, accounts.

## 5. Worked example (tomato + rose + spinach; waste = veg 25%, banana 15%, coffee 10%, egg 5%, leaves 20%…)

blender → C/N 26.6, NPK ≈ (1.7, 0.4, 1.6), moist 55, pH 6.8 → RF quality ≈ 89.5 (Excellent) →
need-match: tomato 0.91 / rose 0.84 / spinach 0.88 → rank #1 → LOO: drop kitchen_veg −14.2
(starves N), drop leaves −10.4 (C/N crashes), drop banana +3.5 (K was overshooting rose band —
optimizer suggests −50 g) → benefits: 3.1 kg/wk diverted, ≈₹120/mo, ≈X kg CO₂e.
(All numbers from spike v2 run;/cms real values will shift with final 25-row table.)
