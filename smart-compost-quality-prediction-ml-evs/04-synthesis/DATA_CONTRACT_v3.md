# DATA CONTRACT v3 (frozen end Wk2 — change = version bump + full rerun)

## 1. Function signatures (do not drift)
- `blend(w: dict[id,float]) -> {cn, N, P, K, moist, ph, heuristic_grade}` Pre: Σw=1±1e-6. Pure, no I/O.
- `predict(vec: {cn,ph,moist,temp,day,nh3,no3,tn,toc,ec,om}) -> {p_mature, gi, cn_pred, shap:{feat:delta}, conf}` Loads `maturity_model.pkl` in-process.
- `match(need, compost) -> score 0..1` cosine. `optimize(needs,waste,k=3) -> [recipe×3]` with P-cap. `loo(recipe) -> [(id,delta)]` via re-blend + re-predict. `benefits(recipe) -> {kg_mo, rs_mo, co2e}`.
- `check(df) -> ok|raise` on every CSV load.

## 2. File schemas
- **ingredients.csv (25):** `id,name,group(Green/Brown),C,N,N_pct,P_pct,K_pct,moist_pct,dph,source` Ranges NPK 0-10, C/N 4-150, dph −3..+3. Every cell sourced (Cornell/UNL/Permies/banana study).
- **plants.csv (15):** `id,name,family,N_lo,N_hi,P_lo,P_hi,K_lo,K_hi,pH_lo,pH_hi,stage_note,P_cap,source` D1 centroid within ±30% or flagged.
- **REAL/** `hafsa_452.csv` (Day,Temp,MC,pH,C/N,NH3,NO3,TN,TOC,EC,OM,T-value,GI,Score) + `mullick_94.csv` (same family + maturity indicators). No SYN training rows. SYN generator DELETED (may keep one demo figure only, labeled).
- **survey.csv (7-14):** `day,green_kg,brown_kg,notes` + photo/sheet evidence. Holdout sanity only.
- **metrics.json:** `{cv_acc_mean,std,oob,shuffled_y,maturity_baseline,cross_dataset:{hafsa_to_mullick},seed:42,sklearn_ver}` CV only, never train scores.
- **journal.csv (lite persistence):** `date,plant,stage,health1-5,dose_g,recipe_id,note` No auth, single household.

## 3. Units + gates
NPK %, pH 0-14, C/N 4-150, Σw=1±1e-6, seed 42. M1: blender Cornell 30:1 ±2 + datacheck green. M2: Group-5-fold acc beats majority +5pp (else rules fallback) + shuffled-y≈0 + cross-dataset table filled. M3: tomato demo end-to-end, LOO nonzero, disclaimers on every card.
