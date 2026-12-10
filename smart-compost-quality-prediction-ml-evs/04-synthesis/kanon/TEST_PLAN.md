# TEST PLAN: Plant-Need-Driven Compost Recipe Recommender
IEEE 829 Compliant | EVS Student Project | Version 1.0, 30 Sep 2026

## a. Test plan identifier

TP-COMPOST-2026-v1.0. This plan covers system test for the zero budget Streamlit compost recipe app built by 4 students over 6 build weeks (plus 2 reserve weeks). Scope freezes at PLAN.md DRAFT and ARCHITECTURE.md v1. Any change to blender math, model choice, or feature list F1-F7 needs a minor version bump here (v1.1) with a dated note.

## b. References

1. PLAN.md (Crucible plan, press release, ADRs 1-7, acceptance gate).
2. ARCHITECTURE.md (system map Layers 0-4, dataset inventory, feature list F1-F7, tomato worked example).
3. Spike v2 run at /tmp/opencode/spike_compost_v2.py, all green: RF quality CV R2 0.784 (gap 0.119), maturity CV acc 0.941 vs 0.913 majority baseline, LOO deltas nonzero (-14.2/+3.8 pattern).
4. Data sources: Cornell C/N tables, UNL G2222, Permies NPK list, banana peel study; Kaggle D1 Crop Recommendation (atharvaingle, 2,200 rows), D3 Fertilizer Recommendation (nishchalchandel); canteen waste survey protocol (Wk 4).
5. UGA CAES guidance on compost as supplement, not fertilizer replacement (drives disclaimer test).
6. IEEE Std 829-1998 structure (items a-p below).

## c. Introduction

Gardeners guess compost mixes and sometimes harm plants with wrong ratios (excess nitrogen at fruiting gives leaves, no tomatoes). Our app takes 3 taps, plants plus waste, and returns 3 ranked weekly recipes with predicted quality, per scrap impact, and diversion benefits. Testing must prove three things before demo day: numbers are honest (no train score passed off as field accuracy), math is traceable (every grade links back to ingredients.csv/plants.csv), and the demo survives a classroom with no wifi.

## d. Test items (what gets tested, exact units)

| ID | Item | File(s) | Version under test |
|----|------|---------|-------------------|
| TI-1 | Blender engine | blender.py | Must reproduce Cornell 30:1 reference within ±2 |
| TI-2 | Data checks | datacheck.py | Asserts on every CSV load (see h) |
| TI-3 | Dataset generator | generate.py, recipes.csv (~2,000 rows, seed 42) | Fixed seed, reproducible |
| TI-4 | ML training | train.py, quality_model.pkl, maturity_model.pkl, metrics.json | sklearn only: Dummy, Ridge, RF(200 trees, depth ≤10, leaf ≥5) |
| TI-5 | Need matcher + optimizer | need_matcher.py, optimizer.py | Ranks best fit / balanced / use my waste |
| TI-6 | Impact engine | impact.py | Leave one out through blender (ADR4 method) |
| TI-7 | Benefits engine | benefits.py | kg diverted, Rs saved, CO2 avoided with cited factors |
| TI-8 | Streamlit app | app.py, 5 screens + validation page + warnings engine | Offline build, frozen requirements.txt |
| TI-9 | Report artifacts | Report PDF, demo video ≤3 min, USB static backup | Viva shield set |

## e. Features to be tested

F1 Plant picker: 15 cards render, pot stepper works, presets ("Balcony beginner", "Veg patch") fill correctly.
F2 Waste picker: 25 items in Greens/Browns groups, quantity slider (low/med/high), survey autofill button loads REAL canteen mix.
F3 Recipe cards x3: mix table in grams/week, predicted C/N + NPK + pH, quality grade badge, per plant suitability bars, P guardrail note, supplement disclaimer visible without scrolling.
F4 Scrap impact chart: diverging bars plus one liners ("Banana peel +3.5: potassium your tomato needs for fruiting"). Deltas must be nonzero for the tomato demo set.
F5 Benefits: monthly kg, Rs/month, CO2e with factor citations and printable summary.
F6 Validation page: CV scores (not train), confusion matrix, feature importances, tier footnotes on every chart (T2/T3/SYN/REAL).
F7 Warnings engine: all browns warning fires, citrus overload fires, meat/dairy/oil selection blocked with warning text, P cap penalty applied in ranking.

## f. Features NOT to be tested (with why)

Hardware and sensors are out. Budget is Rs 0 and no physical bin exists, so probe accuracy or bin temperature claims can't be verified by this team.
CNN vision is out. No labeled compost image set exists and the plan killed it for scope; testing it would need data we don't have.
Exact days to maturity regression is out. Spike v1 CV R2 hit 0.47 and the team killed that target; maturity stays a 3 class problem (fast/med/slow) with a kill bar.
Cloud AutoML, marketplace matcher, and user accounts are out. Those sit on the future scope slide only and no code ships for them in v1.
Lab grade NPK guarantees are out. Blended NPK values are literature estimates, so tests check traceability and ranges, never lab equivalence.

## g. Approach

Unit level comes first. Blender faces assertion tests against hand computed rows plus the Cornell 30:1 check; datacheck.py asserts units on each load and fails loudly.
Model level uses 5 fold cross validation on SYN, always. Dummy then Ridge then RF run in that order; CV means reported, train scores never count toward pass.
Mutation style gate guards the impact method. RF perturbation (spike v1 bug that returned ~0 deltas) is the rejected method; LOO must route through blender.py and produce nonzero deltas on the reference mix, or TI-6 fails.
Integration runs the tomato plus rose plus spinach demo end to end: pick plants, pick waste, rank 3 recipes, open impact, open benefits, export summary. Each run logs inputs, blended values, model outputs, and rank order.
Proxy validation cross checks plants.csv against D1 centroids. Tomato band in plants.csv must sit within ±30 percent of the D1 tomato NPK centroid; otherwise that plant row gets flagged for resourcing before M2 closes.
Usability gets a 60 second timed trial. A first time user (gardener persona, no coaching) must reach a printed recipe from a cold start in under 60 seconds on the classroom laptop.
Regression stays light. After any blender or model change, the full TI-1 through TI-7 chain reruns and metrics.json gets diffed against the last signed values.

## h. Item pass/fail criteria (numbers rule)

TI-1 Blender passes when Cornell 30:1 reference reproduces within ±2, NPK equals weight averaged rows within 1e-6, and proportions sum to 1 within ±1e-6 on 50 random Dirichlet mixes.
TI-2 Datacheck passes when these asserts hold on every load: NPK each 0-10 percent, C/N 4-150, moisture 0-100 percent, pH effect mapped to output pH 3-10, proportions sum 1 ±1e-6. One violation fails the load with a named error.
TI-4 Quality model passes when 5 fold CV R2 exceeds 0.6 on SYN and the CV minus train gap stays under 0.20 (spike reference: CV 0.784, gap 0.119). Ridge baseline must also be reported alongside RF.
Maturity classifier passes when 5 fold CV accuracy beats the majority class baseline by more than 5 percentage points (spike reference: 0.941 vs 0.913 was marginal at +2.8pp, so this gate bites). Failure triggers ADR3 fallback to rule based labels, which must be recorded in metrics.json and on the validation page.
TI-5 Optimizer passes when it returns exactly 3 distinct recipes for at least 5 test plant sets, P over application rows get penalized below compliant rows, and stage aware notes appear (cut N at fruiting for tomato).
TI-6 Impact passes when LOO deltas through blender are nonzero on the reference mix (reference pattern: drop kitchen veg near -14, drop leaves near -10, drop banana near +3.5; sign and rough size must match, exact values will shift with the final 25 row table).
TI-8 App passes when cold load takes under 3 seconds on the classroom laptop offline, all 5 screens navigate with no console exception, empty selection shows guidance (not a crash), and the supplement disclaimer plus P guardrail note render on every recipe card.
Overall release fails if any TI-1, TI-4, or TI-8 criterion fails, or if CV scores appear anywhere without the "synthetic, cross validated, not field accuracy" footnote.

## i. Suspension criteria and resumption requirements

Pause testing when the app won't start offline, blender output drifts beyond ±2 on Cornell, or SYN generation isn't reproducible from seed 42. Resume only after the owner logs a fix, reruns the failed TI chain from scratch, and attaches fresh logs plus updated metrics.json. Second, pause when plant DB cross check fails beyond ±30 percent against D1. Work shifts to resourcing plant rows; model tuning done on top of bad plant bands doesn't count. Testing resumes after P2 signs the corrected plants.csv. Demo video recording stays suspended until TI-8 passes offline twice in a row.

## j. Test deliverables

D1 metrics.json (CV means and std, baselines, seed, row counts). D2 confusion matrix PNG plus feature importance PNG for the report. D3 test log CSV (date, tester, TI, input hash, expected, observed, pass/fail). D4 defect list with severity and owner. D5 signed validation page screenshot set (5 screens plus validation page). D6 demo video ≤3 min plus USB static backup (PDF recipe cards plus notebook HTML export). D7 one page limitations and viva Q/A sheet (prosecutor questions answered in plain words).

## k. Remaining test tasks at plan sign off

Finalize 25 row ingredients.csv and 15 row plants.csv from literature (Wk 1-2). Lock emission factors and Rs/kg fertilizer price used in benefits.py with citations. Recruit 2 gardener trial users and weigh canteen waste for 7 days (feeds REAL holdout). Run the full TI chain twice: once at M2 (model gate) and once at M3 (end to end). Record the demo video only after the second green run.

## l. Environmental needs

Classroom laptop (the actual viva machine) with Python 3.10+, frozen requirements.txt (streamlit, scikit-learn, pandas, numpy, matplotlib), no internet during TI-8 runs. USB stick with static backup, printed recipe cards, and offline installer wheels. Kitchen scale (borrowed) for the canteen survey; phone camera for video. No GPU, no cloud, no paid APIs.

## m. Staffing and training needs

Four students rotate but own gates: P1 data (owns TI-2, TI-3), P2 ML (owns TI-4, D1 proxy check), P3 app (owns TI-1, TI-5 through TI-8), P4 report (owns D5-D7, timed trials). Everyone must be able to run `python -m pytest`, `streamlit run app.py --server.offline=true`, and the seed 42 regeneration command before Wk 3. A 1 hour session in Wk 1 covers datacheck asserts and the "never report train as CV" rule.

## n. Responsibilities

| Role | Decides | Signs |
|------|---------|-------|
| P1 data lead | ingredients.csv, plants.csv, REAL survey quality | TI-2, TI-3, holdout sanity |
| P2 ML lead | Model choice, kill bar verdict (ship RF vs fall back to rules) | TI-4, metrics.json |
| P3 app lead | Blender math, optimizer ranking, offline build | TI-1, TI-5, TI-6, TI-7, TI-8 |
| P4 QA/report lead | Test log completeness, video, viva sheet | D3-D7, 60 second trial result |
| EVS evaluator | Final accept/reject at viva | Approval line in p |

## o. Schedule (Wk 1-6, Wk 7-8 reserve)

Wk 1-2: build ingredients.csv/plants.csv; blender unit tests; M1 gate (Cornell ±2). Owners P1+P3.
Wk 3: train baselines plus 5 fold CV; maturity kill bar verdict; D1 cross check ±30 percent. M2 gate (R2 >0.6, +5pp or fallback). Owner P2, reviewer P1.
Wk 4: optimizer, LOO, benefits integration; canteen survey runs; M3 gate (tomato end to end, nonzero deltas). Owners P3+P4, survey P1+P2.
Wk 5: edge cases (empty, all browns, meat block), offline load <3s x2, timed 60 second trials, video draft, methods plus results draft. Owner P4.
Wk 6: full regression, limitations page, viva Q/A bank, final sign off, USB backup. All hands.
Wk 7-8: reserve for viva reschedule or plant row resourcing; no new features.

## p. Planning risks, contingencies, and approvals

Top prosecutor risks: (1) "Your data is fake" sinks credibility. Contingency: SYN labeled everywhere, Kaggle proxy plus canteen holdout slide ready, MIT/IBM grounded synthetic citations in report. Owner P4. (2) Excess P recommendation harms plants or runoff. Contingency: ADR6 P cap plus pH guard in optimizer, warning text tested in F7, stage aware feeding note. Owner P3. (3) Offline demo failure on the viva laptop. Contingency: frozen requirements, two green offline runs logged, USB static backup carried. Owner P3.
Approval: team agrees this plan is the test contract. EVS evaluator sign off at viva closes it.

| Name | Role | Signature | Date |
|------|------|-----------|------|
| P1 | Data lead | __________ | ____ |
| P2 | ML lead | __________ | ____ |
| P3 | App lead | __________ | ____ |
| P4 | QA/report lead | __________ | ____ |
| EVS evaluator | Examiner | __________ | ____ |
