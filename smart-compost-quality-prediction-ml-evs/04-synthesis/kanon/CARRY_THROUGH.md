# CARRY THROUGH: Plant-Need-Driven Compost Recipe Recommender

Source: PLAN.md + ARCHITECTURE.md in `04-synthesis/`. ADRs carried verbatim in intent with IDs preserved. Nothing renamed. Rejected options recorded so the team does not relitigate them.

## 1. ADRs (carried, IDs preserved)

### ADR1: Streamlit over Flask
We use Streamlit for the full app UI because the team has no frontend skill, the classroom demo must run offline from one command, and the choice is reversible later. Flask would need hand built HTML, CSS, routing, and form handling the team cannot staff in 6 weeks. Streamlit gives plant cards, checkboxes, sliders, and charts in pure Python.

### ADR2: Random Forest on proportions plus blended features
We train a Random Forest regressor (200 trees, max depth 10, min samples leaf 5) on proportions plus blended C/N, moisture, and pH, with Ridge as a mandatory baseline alongside Dummy. Spike v2 settled this: CV R2 0.784 with blended features vs 0.596 on raw proportions only, CV to train gap 0.119. Blended features carry the physics, the forest carries the nonlinearity. Ridge stays so the report can show the baseline ladder honestly.

### ADR3: Maturity as 3-class with kill bar
Maturity is a 3-class classifier (fast, medium, slow) WITH a kill bar: it ships only if validation accuracy beats the majority baseline by more than 5 percentage points, else it falls back to a rule table. Spike accuracy 0.941 vs baseline 0.913 was marginal, so the gate is the point. This keeps the team honest instead of shipping a classifier that looks smart and adds nothing.

### ADR4: Explainability as blender-routed leave-one-out
Per-scrap impact is computed as leave-one-out deltas THROUGH the deterministic blender, not by perturbing the RF. Spike v1 proved the naive method returns near zero deltas, a method bug caught before build. Blender-routed LOO gave real deltas in spike v2 (for example, minus 14.2 and plus 3.8), because removing an ingredient changes C/N and NPK first, then the model score. Every bar on screen traces to arithmetic anyone can check.

### ADR5: Synthetic data labeled as such everywhere
The training set (recipes.csv, about 2,000 rows from blender plus noise, seed 42) is synthetic but grounded, and it is labeled SYNTHETIC in the app, the report, and the demo. Prosecutor evidence (Ada Lovelace history, IBM guidance) says grounded synthetic is legit for student work if validated. So we supplement with Kaggle proxy validation (D1 Crop Recommendation, 2,200 rows; D3 Fertilizer Recommendation) plus our canteen survey, and we never present CV on synthetic as field accuracy.

### ADR6: Upper bound guardrails on phosphorus (and pH) in the optimizer
The optimizer penalizes over application of phosphorus and flags pH excursions. The prosecutor found the harm case: excess P causes runoff pollution and nutrient lockout, and a tomato recipe that overshoots P can hurt the plant it claims to help. Guardrails cap P against the plant need band and attach a plain words note when a cap binds. Stage aware feeding (cut nitrogen at fruiting) rides with this rule.

### ADR7: "Supplement, not fertilizer replacement" disclaimer on screen
Every recipe card carries the line that compost builds soil and supplements fertilizer but does not replace it for hungry crops, per UGA CAES evidence. This is viva armor. It answers the examiner's first attack before it lands and keeps the EVS framing correct.

## 2. Rejected alternatives (do not reopen)

* IoT smart bin with sensors: killed, zero budget and no hardware skill, contradicts software only scope.
* NPK probe predictions: killed, cheap probes measure conductivity not lab NPK (contradiction 1), claims would be false.
* Exact days to maturity regression: killed, spike v1 CV R2 0.47 is unusable, replaced by 3-class maturity with kill bar.
* CNN vision on waste photos: killed, no image dataset and no GPU, contradicts 6 week scope.
* Flask custom frontend: killed, frontend cost the team cannot pay, Streamlit covers all 5 screens offline.
* Cloud AutoML: killed, needs accounts, quota, and internet the classroom cannot promise.
* Marketplace or matcher: parked as future scope slide only, not built in v1.

## 3. Condensed PR/FAQ

Headline: "Know your plants. We will tell you what to compost."

Home gardeners guess compost recipes and hurt plants with wrong mixes (too much nitrogen at fruiting means leaves, no tomatoes). Our app takes 3 taps, your plants plus your waste, and returns an exact weekly recipe, a quality grade tuned to your plants, what each scrap adds, and how much waste, money, and CO2 you save. Built by 4 students in 6 weeks for Rs 0, tested with cross validation, honest about limits.

FAQ. Does it replace fertilizer? No, compost builds soil and supplements fertilizer, and the app says so on screen. Does it need sensors? No, it runs offline on a classroom laptop. Is the data real? It is literature grounded synthetic plus Kaggle proxies plus our canteen survey, and every screen and chart says which is which. What if my waste is weird? The warnings engine blocks meat, dairy, and oil for direct use and flags all browns or citrus overload before a recipe ships.
