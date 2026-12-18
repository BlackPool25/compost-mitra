# CompostMitra — complete presentation pack

**Project:** Compost Mitra — an offline-first composting assistant for Indian households and campuses.
**Team:** Shreyas S. Joshi, Athmabhiram S. J., Gowtham M. R., P. Navadeep Reddy.
**Use this file in this order:** read Part 0, rehearse Part 2, print Part 7. Parts 1, 3–6 are your depth for slides and Q&A.

---

## Part 0 — The pitches

### 20 seconds (corridor, judge walking past)
> "CompostMitra turns the scraps a kitchen actually has into a plant-specific compost recipe, estimates when the pile is mature from four readings, and caps the dose so phosphorus does not lock out the plant. It runs offline in one Docker command, and we report the model's cross-dataset failure instead of hiding it."

### 60 seconds (if you get one minute)
> "About half of an Indian kitchen bin is organic. Buried, it becomes methane; composted, it becomes soil. The barrier is not willingness, it is three decisions: what to mix, when it is ready, how much to use. CompostMitra answers all three. Deterministic mass balance handles the mix. A random forest trained only on 452 real laboratory observations estimates maturity from pile age, temperature, moisture and pH. A plant-specific ceiling handles the dose. Every recipe shows which scrap supplied the carbon and which supplied the nitrogen, and what happens if you remove one. On six held-out batches the model reaches 0.876 balanced accuracy; on a different dataset it is at chance, and we say so. One Docker command, 129 tests."

### 2 minutes (opening if the panel asks for a summary first)
> "India throws away about 78 million tonnes of household food a year — 55 kilos per person. In a landfill that peel is buried without oxygen and leaves as methane, which traps about 28 times more heat than CO₂ over a century. Composting closes that loop, but home composting fails quietly at three points: a wrong carbon-to-nitrogen ratio or moisture, harvesting before the compost is biologically mature, and applying more than the plant can take.
>
> CompostMitra is a local web application that answers those three questions. It takes kitchen quantities, converts them through a dry-mass balance into C/N, moisture, pH and N-P-K, and ranks mixtures against a specific plant's nutrient bands with a phosphorus cap. A random forest then estimates the probability that the pile finishes with a germination index above 80, using only the four readings a household can take. A dose panel converts the recipe into grams per pot with two hard guardrails: the plant's phosphorus ceiling and a compost-to-soil volume ceiling.
>
> The important design choice is where we did *not* use machine learning. Mass balance, optimisation and dosing are deterministic and explainable. The model is used only for the biological question, and it was validated by holding out whole batches, not random rows. We also tested it on a second dataset where it failed, and we report that failure because it defines the boundary of the tool. Everything runs offline from one Docker command, with 129 tests and a CI pipeline that proves the model artifact loads."

---

## Part 1 — The full story (context, solution, uniqueness, real world)

### 1.1 Context: why this problem, why now

- **The waste is organic and local.** Roughly half of household waste in Indian cities is wet, biodegradable material: peels, stalks, tea leaves, coffee grounds, spoiled portions, garden trimmings.
- **The climate cost is methane, not distance.** Food buried in a landfill decomposes without oxygen. Over 100 years methane traps about 28 times more heat than the same mass of CO₂ (IPCC; AR6 gives 27–30 depending on fossil vs non-fossil origin).
- **The policy already points here.** The Solid Waste Management Rules, 2016 treat large institutions, hostels and campuses as bulk waste generators expected to process wet waste on their premises and keep garden waste separate. A campus canteen serving a few hundred meals a day is squarely in that category.
- **The campus already composts, blindly.** BMSIT and neighbouring campuses run compost pits. What they lack is not space or feedstock; it is a decision layer: how much browns today, whether the pile is too wet, when it is cured, and how much to apply.
- **The household version of the same problem.** A balcony gardener has a caddy of peels, a bag of dry leaves and a tomato seedling. The advice available is either a laboratory spreadsheet (dry-matter carbon and nitrogen percentages) or a generic poster ("add browns, turn it"). Neither answers today's question.

**The environmental framing for an EVS panel:** this is waste prevention at source, methane avoidance, soil organic matter, and a measurable contribution to SDG 11.6 (urban waste), 12.3 (food waste), 12.5 (recycle/reuse), 13.3 (climate awareness) and 2.4 (soil health).

### 1.2 The problem, stated precisely

A household or campus wants to compost but cannot answer three questions with confidence:

1. **What should go in?** The initial C/N ratio, moisture and pH decide whether the thermophilic phase starts. Too little carbon and the pile smells of ammonia; too little nitrogen and it stalls; too wet and it goes anaerobic.
2. **When is it mature?** Colour and smell are unreliable. The biological criterion is the germination index (GI): seed germination × root elongation against a water control. Below 50% is phytotoxic, 50–80% moderate, above 80% the target. Immature compost can stop seeds from sprouting.
3. **How much should I use?** Even cured compost can overload a pot with phosphorus or salts. The limit depends on the plant, the pot and the season.

Existing tools each solve one slice and miss the others:

| Tool | What it does well | Where it stops |
|---|---|---|
| Cornell / WSU calculators | correct dry-matter mass balance | requires lab percentages, no maturity, no dose |
| Municipal / sharing apps | drop-off maps, host matching | no process control |
| Countertop electric devices | dries and grinds food | not compost; expensive filters; inactive material |
| Garden tracking apps | watering and plant logs | treats compost as a generic input |
| Academic maturity models | often high reported accuracy | row-level splits leak piles; rarely validated on unseen batches; no product |

**The gap is integrative, not algorithmic.** Nobody connects household inputs → a scientifically balanced mix → a maturity estimate validated on unseen piles → a plant-specific explanation → a safe dose, offline.

### 1.3 The solution in one page

CompostMitra is a local web application with four answers:

1. **What to mix.** A deterministic dry-matter blender converts scrap masses into C/N, moisture, pH and N-P-K, validated against the Cornell 30:1 reference (our check lands at 30.0, inside the 28–32 band).
2. **Which mixture suits the plant.** A simplex-lattice search with Dirichlet refinement evaluates about 1,500 candidate blends, scores them by cosine similarity to the plant's N-P-K appetite, and penalises excess phosphorus, pH outside the plant band, and C/N away from 28. The top three are shown with their warnings, not instead of them.
3. **When it is mature.** A random forest estimates P(GI ≥ 80) from four readings a kitchen can take: pile age, temperature, moisture, pH. It is trained only on real laboratory observations, validated by holding out whole batches.
4. **How much to use.** A dose calculator converts the blend into grams per pot per season with two hard guardrails: the plant's phosphorus ceiling and a compost-to-soil volume ceiling. Drag the dose up and the binding constraint changes visibly.

Around those four answers sit the supporting pieces:

- **Plant guide** — 15 crops with N-P-K bands, pH range and phosphorus cap.
- **Feedstock library** — 25 ingredients with literature C, N, moisture, pH shift and source.
- **45-day digital twin** — an ODE model of substrate, heat, water and pathogen load; reports peak temperature, days above 55 °C and whether the PFRP sanitation condition was met.
- **Carbon ledger** — IPCC 2006 + US EPA WARM factors; 100 kg of vegetable scraps becomes 1.09 kg of avoided methane, 12.5 kg of compost and 14.43 kg CO₂e net.
- **Offline build** — two containers, one command, no cloud, no account.

### 1.4 How it works end to end (the real-world flow)

**Day 0 — the household.**
The user opens the app on a phone or laptop on the same network. They pick a plant (tomato, chilli, rose), enter what they have in kitchen units (handfuls, cups, kilograms) and press *Find a mix*. The engine returns three recipes. Each card shows the quantity of each scrap, the blend's C/N, moisture and pH, a warning when a value is outside the band, and a score.

**Day 0 — the explanation.**
The user flips the card. Two panels answer "why this recipe?":
- *Where the carbon and nitrogen come from*: per-scrap shares of dry carbon and dry nitrogen, with the scrap's own C:N. Example: dry leaves 56.8% of carbon, grass clippings 69.1% of nitrogen.
- *Leave-one-out*: the engine removes one scrap, renormalises and re-blends. A positive delta means the blend gets worse without it. Example: grass 0.89 (essential), dry leaves 0.37, coffee 0.00 (neutral at this proportion).

**Day 0 — the dose.**
The same page shows grams per pot per season. At 500 g, compost covers about 5–11% of tomato's seasonal nitrogen demand and stays under both ceilings. At 1500 g, phosphorus reaches 4.5 g against a 3 g ceiling while volume is still 15% of the 25% limit — so the panel explains which limit binds.

**Days 1–45 — the pile.**
The user builds the pile and can simulate what to expect. The digital twin takes mass, moisture, ambient temperature, insulation and duration, and returns a trajectory: peak 61.3 °C, four consecutive days above the 55 °C sanitation line, stabilisation around day 16, and cumulative CO₂. It also prints a turning plan (days 7, 14, 21, 28 in the default run).

**Day 21 and after — the check.**
The user enters day, temperature, moisture and pH. The model returns P(mature) from the forest and the booster, a GI estimate from ridge regression, and a consensus sentence. At day 60 with 27 °C, 42% moisture and pH 7.5, the forest — the model we report — says 88%, XGBoost says 60%, and the GI estimate is 117. The app calls it *ready*, but still asks for the two-day sprout test: 8 sprouts in compost water against 10 in plain water is 80%, the "as good as plain water" threshold.

**After harvest — impact.**
The impact ledger converts diverted mass into avoided methane, soil carbon credit, fertilizer offset, rupees and car-kilometres. A family of four diverting 26 kg/month sees about 5.9 kg of compost worth ₹133 and 8.0 kg CO₂e avoided. These are planning estimates, not verified carbon credits.

**Campus version.**
A canteen weighs its wet waste, builds a pile or windrow, logs temperature and moisture, and uses the same app to check maturity before giving compost to the campus gardens. The difference is scale and record-keeping, not science.

### 1.5 The science, engine by engine

**Blender (`scripts/blender.py`).** For each ingredient: dry fraction = 1 − moisture/100; dry mass = wet mass × dry fraction; carbon mass = dry mass × C%/100; nitrogen mass = dry mass × N%/100. C/N = total carbon / total nitrogen. Moisture is the wet-weighted average; pH is 7.0 + Σ(w × ΔpH) × 0.35, clamped. Grades: A for C/N 25–35 and pH 6.0–7.5; B for 20–45 and 5.5–8.5; C for outside; meat is blocked.

**Recipe optimiser (`scripts/recipe_engine.py`).** Builds a simplex lattice over up to 10 ingredients at 10% steps, caps any single ingredient at 80%, limits citrus, blends every candidate, computes cosine similarity to the plant's N-P-K midpoint, then subtracts penalties: 0.35 × phosphorus excess², 0.20 × pH excursion², 1.00 × relative C/N distance. The top candidates are refined with Dirichlet draws in 1% steps, deduplicated, and ranked.

**LP balancer (`scripts/convex_optimizer.py`).** A different question: the user already has a bucket and it is too wet or too green. The HiGHS linear program minimises the added bulking mass subject to C/N 25–35, moisture 50–65% and a citrus bound. It tells the user how much cardboard or leaves to add, instead of starting over.

**Maturity model (`scripts/score_maturity.py`).** Target: mature if GI ≥ 80. Features: day, temperature, moisture, pH. Models: dummy, logistic regression, random forest (200 trees, depth 10, balanced class weights), XGBoost (200 rounds, depth 3), and ridge regression for GI. Validation: six whole batches (44 rows) held out; five-fold stratified group cross-validation on the remaining 40 batches; five seeds; gates at balanced accuracy ≥ 0.70 and PR-AUC ≥ 0.50.

**Digital twin (`scripts/kinetic_digital_twin.py`).** Five state variables (biodegradable solids, temperature, water, cumulative CO₂, pathogen log-kill) integrated with RK45. Heat generation is proportional to substrate degradation; losses are convective and evaporative; the cardinal temperature curve and moisture factor gate microbial activity; turning events add aeration. PFRP is a check on consecutive days at or above 55 °C.

**Carbon ledger (`scripts/carbon_ledger.py`).** First-order landfill methane with degradable organic carbon fractions (food 0.15, yard 0.20, paper 0.40, wood 0.43), methane correction 0.8, oxidation 0.1, GWP-100 of 28 for methane and 265 for N₂O; compost fugitive factors, soil carbon credit and fertilizer offset from EPA WARM conventions.

**Dose (`scripts/dose_calculator.py`).** Finished compost yield 50% of wet mass, nitrogen retention 70%, first-year nitrogen availability 10–20%, phosphorus availability 75%, potassium 85%, finished moisture 40%, pot soil 10 kg, compost cap 25% by volume. It reports grams per pot, monthly rate, N/P/K coverage, phosphorus loading against the crop ceiling, and volume against the cap.

### 1.6 Data and validation — the part that earns trust

**Datasets**

| Dataset | Rows | Groups | Role |
|---|---|---|---|
| Hafsa–Kibria (CC BY 4.0) | 452 | 46 batches | Training, validation, holdout |
| Zhang GI subset (CC BY 4.0) | 310 | 96 study IDs | External sanity check only |
| Mullick (CC BY 4.0) | 1,314 | 46 batches | Excluded: 452 real rows duplicate Hafsa, 862 are SMOTE |
| Ingredient table | 25 | — | Blender catalog, literature sources |
| Plant table | 15 | — | N-P-K bands, pH range, P cap |

**Why the exclusions matter.** The Mullick "real" subset is the Hafsa records; the rest are synthetic. Training on them would inflate cross-validation while teaching interpolation, not biology. The Zhang set is late-stage, forced-aeration, higher-moisture compost with 77.7% mature rows — a different distribution, useful precisely because it should fail.

**Protocol.** Six batches (44 rows) held out before training; five-fold stratified group split on 40 batches; five seeds; dummy baseline; absolute gates. The target is biological, not a proxy like C/N ≤ 20.

**Results (holdout, sensor features)**

| Model | Accuracy | Balanced accuracy | F1 | ROC-AUC |
|---|---:|---:|---:|---:|
| Dummy (majority) | 0.591 | 0.500 | 0.000 | 0.500 |
| Logistic regression | 0.795 | 0.767 | 0.710 | 0.833 |
| **Random forest** | **0.864** | **0.876** | **0.850** | **0.944** |
| XGBoost | 0.795 | 0.793 | 0.757 | 0.934 |

The forest's 95% Wilson interval is 0.733–0.936. All five seeds pass both gates.

**The failure we report.** On Zhang, the same forest gets 62.6% accuracy, 0.465 balanced accuracy and 0.493 ROC-AUC — chance. The base rate is 77.7%, so accuracy alone would have looked acceptable. The model is a screening aid for piles that resemble its training distribution, not a universal maturity meter. A different region would need recalibration.

**What we did not do.** No synthetic training rows. No shuffling rows across batches. No claiming the probability is calibrated (the Brier score is slightly worse after Platt scaling, so the UI uses verbal bands). No field trial.

### 1.7 Uniqueness — what is actually different

1. **Household inputs, not laboratory inputs.** Kitchen units are translated into a dry-mass balance. The Cornell calculator is scientifically right but unusable in a kitchen; generic apps are usable but say nothing specific.
2. **Deterministic where the science is known, learned only where it is not.** Mixing, balancing, ranking and dosing are arithmetic and optimisation. The model answers one biological question. This makes most of the system explainable by construction.
3. **Validation that respects piles.** Whole batches are held out; folds never split a pile. This is why we can report a number that survives new batches — and why we can report the dataset where it does not.
4. **Explanation as a first-class feature.** Per-scrap carbon and nitrogen shares, leave-one-out deltas, visible warnings, and the consensus between two models. A user can see *why* a recipe is ranked where it is.
5. **A dose with hard ceilings.** Most tools stop at "use compost". The dose panel makes the phosphorus ceiling and the volume ceiling visible and shows which one binds.
6. **Offline and verifiable.** One Docker command, no account, no cloud; the health endpoint reports the model artifact hash, and CI boots the image to prove the model loads.

**What we are not:** not a fertilizer replacement, not a carbon-credit issuer, not an IoT probe company, not a CNN that guesses maturity from a photo.

### 1.8 How it works in the real world

**Household (primary user).** A balcony gardener with 5 pots and 7 kg of scraps a week. They use the recipe page once a week, the twin once at build, the ready check every fortnight, and the dose panel each season. Cost: zero software, optional thermometer/moisture probe under ₹300, pH strips. Savings: about 5.9 kg of compost a month for a family of four, worth roughly ₹133 at the ₹22.5/kg nursery price used in the ledger.

**Campus canteen (bulk user).** A canteen clearing 100 kg/day of wet waste is a bulk generator under SWM 2016. A pile or windrow on campus converts roughly half that mass into compost over 45–60 days. The app supplies the recipe maths, the sanitation check (55 °C for three consecutive days), the maturity estimate before the compost goes to the gardens, and a record for the department.

**Apartment/RWA.** A shared bin with several households can use the same flow; the balancer answers "we have too much wet waste today, how much browns do we add?" without rebuilding the pile.

**What deployment looks like.**
- One laptop or small server on the campus LAN runs `docker compose up --build`.
- Users open `http://<server>:8421` on a phone; the API is on port 8420.
- No internet is needed after the build; ports are configurable if 8420/8421 are taken.
- Data stays local; the only persistence is a pile record in the browser.

**Adoption path (realistic, not hypothetical).**
1. Pilot with 20 households and one canteen for 12 weeks.
2. Weigh feedstock, log temperature/moisture, run the sprout test at harvest.
3. Replace the current holdout with local labels; recalibrate the probability.
4. Add a mobile build and a printable one-page protocol for staff.

**Sustainability of the project itself.** Open-source, no subscription, no server bill; the cost is the laptop that already exists. Institutional value is compliance evidence and diverted waste; household value is compost and money.

### 1.9 Limits and what we would do next

- **Dataset:** 452 rows from one protocol cannot represent every feedstock and climate; no field trial yet.
- **Calibration:** probabilities are not calibrated; verbal bands are used.
- **Zhang:** cross-dataset performance is chance; recalibration is required before another region.
- **Scope:** vision and ESG certificate are API-only; the monthly impact block treats the entered quantity as kilograms, so it is a planning figure.
- **Packaging:** no installable PWA service worker yet; the app is offline after the image is built, not installable from a store.

**Next 12 weeks:** canteen trial with weighed feedstock and germination tests; recalibrate; then a static phone build. **Next 12 months:** a shared protocol for campus compost data across institutions.

### 1.10 Engineering — why it can be trusted to run

- **Two containers:** FastAPI + Python 3.11 backend, Next.js 14 / React 18 frontend. Two-stage builds; non-root runtime.
- **One command:** `docker compose up --build`; defaults 8420 (API) and 8421 (UI), overridable with `API_PORT`, `UI_PORT`, `NEXT_PUBLIC_API_URL`.
- **129 tests:** blender and edge fixtures, optimiser, LP balancer, digital twin, carbon ledger, vision heuristic, dose guardrails, contribution shares, ML fallback, wording guard, frontend wiring.
- **CI:** lint, dependency import check, data contract good/bad fixtures, tests, SBOM, compose validation, image build, a boot test that asserts `model.loaded` and the estimator keys, then an in-container data check. A separate job builds the frontend.
- **Model integrity:** the 1 MB pickle is committed and shipped; scikit-learn 1.5.1, XGBoost 2.1.1, NumPy 2.4.6 and SciPy 1.17.1 are pinned; `/api/health` reports `model.loaded`, estimators and the SHA-256 prefix; if the artifact is missing, the API returns a labelled rule score instead of a fabricated probability.

---

## Part 2 — The 13-minute speaking script

**Cast**

| Time | Speaker | Section |
|---|---|---|
| 0:00–3:00 | Shreyas | Hook, context, problem, insight |
| 3:00–7:00 | Athmabhiram | Live demo: mix → recipe → explanation → dose |
| 7:00–10:00 | Gowtham | Data, validation, failure, integrity |
| 10:00–12:30 | Navadeep | Engineering, uniqueness, limits, close |
| 12:30–13:00 | All | Buffer, hand to Q&A |

**Rules:** one clicker; never read slides; say a number then its meaning; name a limitation before a judge does; never say "AI-powered" as the headline, "100% accurate", "fertilizer replacement" or "carbon credits".

### Shreyas — 0:00–3:00

**0:00 — Hook, no team introduction first.**

> "Quick show of hands: who here has a balcony, a terrace, or a kitchen garden?"
>
> "[pause] Keep your hand up if you have kept a compost bin for more than a month."
>
> "[hands drop] That is the problem in one gesture."

> "India throws away about 78 million tonnes of household food a year — roughly 55 kilos per person. In a landfill that peel is buried without oxygen and leaves as methane. Over a hundred years methane traps about 28 times more heat than the same mass of CO₂. The same peel, composted, becomes soil."

**0:50 — Context and policy.**

> "Our own campus is already in this position. Under the Solid Waste Management Rules 2016, a canteen or hostel generating over a hundred kilos a day is a bulk waste generator expected to process wet waste on site. The waste is here, the rule is here, the space is here. What is missing is the decision."

> "Composting fails at three points. The mix: wrong carbon-to-nitrogen or moisture and the pile smells or stalls. The timing: immature compost is phytotoxic and can stop seeds germinating. The use: even good compost, applied without a limit, can overload a pot with phosphorus. All three are invisible until it is too late."

**1:50 — The insight and the difference.**

> "Existing tools split into two camps. Lab calculators like Cornell are correct but ask for dry-matter carbon and nitrogen percentages — nobody in a kitchen has those. Consumer apps ask nothing and say nothing specific. Electric devices dry food; they do not compost. Academic maturity models often report 98% after splitting rows from the same pile across train and test."

> "We built the layer in between. The user gives what a kitchen has: a caddy of scraps, a handful of leaves, a coffee filter. The system answers four questions: what to mix, how the pile behaves over 45 days, whether it is mature, and how much to apply."

> "The design rule: where the science is known — mass balance, C/N, moisture, phosphorus limits — use deterministic mathematics. Use machine learning for exactly one hard question: will this pile finish mature? Every number on screen traces to a calculation or a holdout result."

**2:40 — Handoff.**

> "That is the idea. Let me show you the build. Athmabhiram will drive."

### Athmabhiram — 3:00–7:00 (demo)

**Setup:** app open at `http://localhost:8421`, zoom 100%, one tab.

**3:00 — Frame.**

> "Everything you see is running locally. No internet, no account, no mock data — the same Docker build we ship."

**3:10 — Studio.**

> "[/studio] This is the first question: what do I put in today? I have dry leaves, grass, vegetable scraps and coffee grounds, about 6.8 kilos."

> "[Leaves 2, Grass 2, Veg 2.5, Coffee 0.35] The system computes a dry-mass blend. C/N 34, inside the 25–35 band; moisture 62%; Grade A."

> "Notice it does not just say fine. It checks the squeeze test, pH and grade; if I ask it to fix a mix it tells me what to add."

**4:00 — Recipes.**

> "[/recipes, tomato, 4/6/3/2 handfuls, click Find] The engine evaluates about 1,500 candidate blends — 1,486 here — in under a tenth of a second. Each candidate goes through the blender, then is scored against tomato's N-P-K appetite with a cosine match, minus penalties for excess phosphorus, pH outside the band, and C/N away from 28."

> "The top card: score 97.1%, C/N 28.1, wetness 67%, pH 7.03. Two warnings are visible — a bit wet, pH outside tomato's range. We show the warnings because they are the reason the card is useful."

**5:00 — Turn the card.**

> "[Turn over] First, where the carbon and nitrogen come from. Carbon: 57% browns, 43% greens. Nitrogen: 30% browns, 70% greens. Dry leaves supply 56.8% of the carbon; grass supplies 69.1% of the nitrogen. Same mass balance as the C/N ratio."

> "Second, leave-one-out. Remove one scrap, renormalise, re-blend, re-score. Grass 0.89 — essential. Dry leaves 0.37. Coffee 0.00 — neutral here. A user can act on that."

> "[point] The model says 40% XGBoost, 47% forest, GI 74.4. It is not claiming ready. That is deliberate."

**6:00 — Dose.**

> "[scroll to How much to use] At 500 grams per pot, compost covers about 5–11% of tomato's seasonal nitrogen demand; phosphorus 1.5 grams against a 3-gram ceiling; volume 5% — both green."

> "[set 1500] Watch what turns red first. Phosphorus 4.5 against 3. Volume still 15% of the 25% limit. The binding constraint is phosphorus, not salinity — the mistake nobody sees by eye."

> "And the honest line is printed: compost is a soil conditioner; it does not replace fertilizer."

**6:40 — Handoff.**

> "So the app returns a recipe, an explanation and a dose. The question is whether the numbers hold. Gowtham will take you through validation."

### Gowtham — 7:00–10:00

**7:00 — Data.**

> "We train on 452 real observations from 46 experimental batches — Hafsa–Kibria, CC BY 4.0. The target is biological: mature means germination index at least 80."

> "Two other datasets exist and we do not train on them. Mullick has 1,314 rows, but its 452 real rows duplicate Hafsa and 862 are SMOTE. Zhang gives 310 external rows; we use it only as a sanity check."

**7:40 — Protocol.**

> "The split is by batch. Six whole batches — 44 rows — are held out before training. The remaining 40 are used in a five-fold stratified group split, so no row from a pile is on both sides. Five seeds."

> "Features are only what a kitchen can measure: day, temperature, moisture, pH. We exclude C/N, total nitrogen and organic carbon from the operational model because at prediction time they are laboratory measurements — that would be leakage."

**8:20 — Results.**

> "[table] Dummy baseline 0.50 balanced accuracy. Logistic 0.767. XGBoost 0.793. Random forest 0.876 balanced, 0.850 F1, 0.944 ROC-AUC on held-out batches. All five seeds pass both gates: balanced accuracy at least 0.70 and PR-AUC at least 0.50."

> "The interval matters: 44 rows, 95% Wilson 0.733–0.936. One pile moves the number. We report the interval."

**9:00 — Failure.**

> "The slide most teams would not show. On Zhang — different protocol, later piles, higher moisture, 78% mature — accuracy is 62.6%, which sounds acceptable until you notice that always saying 'mature' scores 77.7%. Balanced accuracy 0.465, ROC-AUC 0.493. Chance."

> "We report it as chance. The model is a screening aid for piles that look like its training distribution. Another region needs recalibration, and we say that before a judge asks."

**9:30 — Integrity.**

> "The model is a 1 MB artifact shipped in the image. The health endpoint reports whether it loaded and the first 16 characters of its SHA-256. If it fails, the API returns the documented rule score, labels the mode 'rule', and shows a badge — it does not invent a probability. The tests also scan the source for causal claims like 'proves' or 'causes'."

**9:50 — Handoff.**

> "The science is narrow and honest. Navadeep will close with engineering, difference, and what we have not solved."

### Navadeep — 10:00–12:30

**10:00 — Engineering.**

> "Two containers: FastAPI and a Next.js 14 frontend. One command, `docker compose up --build`; after the build it runs without a network."

> "129 tests: blender and edge fixtures, optimiser, twin, carbon ledger, dose guardrails, wording guard, contribution shares, fallback. CI builds the frontend, runs the tests, builds the image, boots it and asserts the model loaded before it passes."

> "Supporting numbers: the twin peaks at 61.3 °C and holds four consecutive days above 55; the carbon ledger turns 100 kg of vegetable scraps into 1.09 kg of avoided methane, 12.5 kg of compost and 14.43 kg CO₂e net; the dose panel makes phosphorus and volume ceilings visible."

**11:00 — Difference.**

> "[comparison table] Cornell needs dry-matter percentages; apps give generic advice; devices dry food; academic models leak batches. Our difference is the combination: household inputs, deterministic science, grouped validation, explanation, a safe dose, offline."

> "And the boundary: no field trial yet. 0.876 is an internal holdout, not a promise for your balcony."

**11:40 — Limits and next step.**

> "Three limits. 452 rows from one protocol. The probability is not calibrated, so we use verbal bands. The monthly impact figure is a planning estimate, not a carbon credit."

> "Next: a twelve-week canteen trial — weighed feedstock, replicated piles, temperature and moisture logs, germination at harvest. That gives the model local labels."

**12:10 — Close.**

> "Every household that composts asks four questions: what do I have, what should I mix, is it ready, what good does it do? CompostMitra answers all four with arithmetic you can check, a model that reports its own failure, and a build that runs on one laptop. Thank you — we are happy to take questions."

---

## Part 3 — Slide blueprint (14 slides)

1. **Title.** CompostMitra; "From kitchen scraps to a safe recipe, in 45 days." Names, USNs, guide.
2. **The bin.** 78 Mt / 55 kg; methane 28×; SWM 2016 bulk generator. One photo of a kitchen caddy.
3. **Why it fails.** Three icons: mix, timing, use. One line each.
4. **The gap.** Four existing tool types and what they miss. Table.
5. **Our answer.** Four questions → four answers. No architecture yet.
6. **Live demo marker.** "Demo: a bucket to a dose." (switch to app)
7. **The science.** Blender formula, optimiser penalties, model features. One diagram.
8. **Data.** 452/46/188; Mullick excluded; Zhang external.
9. **Validation.** Holdout table and the 0.733–0.936 interval; gates.
10. **The failure.** Zhang 0.465/0.493; "chance, reported".
11. **Engineering.** One command, 129 tests, CI, model hash, offline.
12. **Difference.** Comparison table; one sentence on what we are not.
13. **Real world.** Household journey and campus canteen; cost and savings; SDG strip.
14. **Limits + close.** Three limits, 12-week plan, thank you.

---

## Part 4 — Demo runbook

**10 minutes before**

```bash
cd ~/projects/compost-mitra
docker compose up -d app frontend
# if 8420/8421 are taken:
# API_PORT=13000 UI_PORT=18080 NEXT_PUBLIC_API_URL=http://localhost:13000 docker compose up -d --build
```

- Open `/`, `/studio`, `/recipes`, `/ready-check`, `/pile-twin`, `/impact` once to warm the API.
- Browser zoom 100%, one tab, notifications off, second window with the PDF as fallback.

**Exact inputs**

| Screen | Input | Point at |
|---|---|---|
| Studio | Leaves 2, Grass 2, Veg 2.5, Coffee 0.35 | Grade A, C/N 34.0, moisture 62.1% |
| Recipes | Tomato, 4/6/3/2 | 1,486 mixes, 97.1%, C/N 28.1, two warnings |
| Card back | Turn over | C 57/43, N 30/70; LOO 0.89 / 0.37 / 0.00 |
| Dose | 500 → 1500 | 5–11% N; P 1.5/3 green → 4.5/3 red; volume 15% green |
| Ready check | "Looks finished" (60 d, 27 °C, 42%, 7.5) | 88% chance (forest), XGB 60%, GI 117 — sprout test still advised |

**If the demo fails**

> "The build is fine; the laptop is not. I have the same screens from the container in this PDF, and the API is still running."

Show the PDF figures, then `curl localhost:3000/api/health` in a terminal — it prints `model.loaded: true` and the artifact hash. Do not restart Docker on stage.

---

## Part 5 — Q&A bank

1. **Why not a calculator?** Calculators need dry-matter percentages; we translate kitchen quantities and add maturity and dose.
2. **Is 0.876 real?** Held-out whole batches, 44 rows, five seeds, Wilson 0.733–0.936; not a field result.
3. **Why did Zhang fail?** Domain shift: day 45 vs 12, moisture 63 vs 49, prevalence 78%. It is a screening aid.
4. **Why not a CNN?** Surface colour does not measure ammonium, salinity or pathogens; reported 98% comes from single-lab studies.
5. **Why forest over XGBoost?** XGBoost had better CV but dropped to 0.793 holdout; the forest held 0.876.
6. **What is GI?** Germination × root elongation vs water; <50 phytotoxic, 50–80 moderate, >80 target.
7. **Can I trust "ready"?** No single number is a certificate; probability + GI + sprout test.
8. **Synthetic data?** Excluded; Mullick real rows duplicate Hafsa, rest SMOTE.
9. **Leakage?** Grouped folds by batch, whole-batch holdout, C/N/TN/TOC excluded.
10. **Model missing?** Rule score, `mode: rule`, badge; health reports hash.
11. **Unit caveat?** Monthly impact treats entered quantity as kg; rough planning figure. Dose uses composition.
12. **What is new?** The integration and the validation discipline, not one algorithm.
13. **Cost?** Zero software; optional probe under ₹300; no subscription.
14. **Offline?** Yes after image build; no PWA service worker yet.
15. **Another computer?** Docker Compose, ports overridable, model shipped and hash-verified, Python 3.11 pinned.
16. **Mobile?** Browser on LAN works; packaged build is roadmap.
17. **Data source?** Hafsa–Kibria, Zhang, Mullick (excluded); licences and ranges in the report.
18. **Why phosphorus cap?** Excess P locks out micronutrients/mycorrhizae; tomato ceiling 3 g/pot-season.
19. **Field trial?** Not yet; 12-week canteen trial is next.
20. **What did you learn?** Where to stop using ML; proving it on unseen piles; refusing to overclaim.
21. **Why is the twin not ML?** It is an ODE forecast, not a learned model.
22. **Does the model decide the recipe?** No; ranking is deterministic, ML is display-only.
23. **What about meat/dairy?** Blocked by the blender guard; compost hygiene.
24. **What about odour?** C/N and moisture targets, plus the symptom guide; the model does not smell the pile.
25. **What would ₹1 lakh buy?** Probes, a canteen trial, germination tests, and calibration labels.

---

## Part 6 — Facts, corrections, do/don't

**Memorise**

- 78 Mt/year, 55 kg/person; methane ≈ 28× CO₂ over 100 years.
- 452 rows / 46 batches / 188 mature; holdout 6 batches / 44 rows.
- RF 0.864 acc / **0.876 balanced** / 0.850 F1 / 0.944 ROC; XGB 0.795/0.793/0.757; LR 0.795/0.767; dummy 0.500.
- Zhang 0.626 acc / 0.465 balanced / 0.493 ROC; prevalence 77.7%.
- Blender Cornell check 30.0 (band 28–32).
- Demo mix 34.0 / 62.1% / Grade A; default recipe 1,486 candidates, C/N 28.1, 97.1%.
- C/N sources 57/43 and 30/70; LOO 0.89 / 0.37 / 0.00.
- Dose 500 g → 5–11% N, P 1.5/3, volume 5%; 1500 g → P 4.5/3 red, volume 15% green.
- Twin peak 61.3 °C, 4 days ≥55, PFRP pass.
- Carbon 100 kg veg → 1.09 kg CH₄, 14.43 kg CO₂e, 12.5 kg compost; impact 26 kg/month → 8.0 kg CO₂e, ₹133.
- 129 tests, 14 endpoints, 8 screens, one Docker command.

**Corrections to the old document — do not repeat**

| Old | Current |
|---|---|
| Nine API routes | 14 endpoints; 10 used by screens |
| Carbon ledger not exposed | `/api/carbon-ledger` powers Impact |
| Dose not exposed | `/api/dose` live; dose panel on /recipes |
| Vision not an endpoint | `/api/vision/estimate` exists, API-only |
| 95 tests, 56 pass | 129 pass; CI green |
| Three-stage Docker with Node in one image | Two images, each two-stage |
| PWA caching pending | No service worker; offline after build |
| ML re-scores recipes | ML display-only; ranking deterministic |
| Mullick used for ablation | Excluded: duplicate + SMOTE |
| 86.4% accuracy | 0.864 accuracy, **0.876 balanced** |
| Zhang 848 | Usable GI subset 310 |
| All 95 tests pass | 129 pass |

**Never say:** "100% accurate", "fertilizer replacement", "carbon credits", "revolutionary", "we trained on 10,000 rows", "the model decides the recipe".

---

## Part 7 — Roles, rehearsal, cue cards

**Roles:** Shreyas — room, context, close. Athmabhiram — demo and recovery. Gowtham — every number and hard Q&A. Navadeep — engineering, difference, limits. Everyone answers one Q&A; the person who owns the number answers first.

**Two rehearsals**

1. **Timing only, no slides.** Each reads once with a timer; cut 10% from anyone over. Mark long sentences.
2. **Full dress with demo.** One clicker, one planted question per section, record on a phone; watch only the first 20 seconds and the handoffs.

**Cue card — Shreyas**
- Show of hands; 78 Mt/55 kg; methane 28×.
- Three failures: mix, timing, use.
- Lab calculators need lab inputs; apps say nothing; devices dry food.
- Our rule: deterministic where known, ML only for maturity.
- Handoff: "Athmabhiram will drive."

**Cue card — Athmabhiram**
- "Runs locally, no internet."
- Studio: 2/2/2.5/0.35 → 34.0, 62.1%, Grade A.
- Recipes: 1,486; 97.1%; warnings visible.
- Back: C 57/43, N 30/70; LOO 0.89/0.37/0.00.
- Dose: 500 → 5–11% N; 1500 → P red, volume green.
- Handoff: "Gowtham will show whether it holds."

**Cue card — Gowtham**
- 452/46/188; features day/temp/moist/pH.
- 6 batches/44 rows; 5 seeds; dummy 0.50.
- RF 0.876/0.850/0.944; XGB 0.793; interval 0.733–0.936.
- Zhang 0.465/0.493 — chance, reported.
- Model hash in health; rule fallback labelled.
- Handoff: "Navadeep will close."

**Cue card — Navadeep**
- Two containers, one command, offline.
- 129 tests; CI builds both halves + model smoke.
- Difference: household inputs + grouped validation + explanation + dose + offline.
- Limits: no field trial, uncalibrated, 452 rows.
- Close: four questions; thank you.

**Last 10 minutes:** health endpoint open, screens warm, PDF fallback open, phone silent, water, printed cue cards.
