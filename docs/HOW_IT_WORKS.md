# CompostMitra — How It Works (team explainer)

> For Shreyas + team. Plain-English companion to `compost-mitra-v5-architecture.md` (`.omo/plans/`).
> No jargon without explanation. Every screen and number below exists in the code today.

## 1. The 30-second version

Hostel kitchens throw away food every day while campus gardens buy compost from shops.
CompostMitra is a laptop app that tells a student: **what to mix, whether it's ready,
which plants it suits, and what good it does** — with the maturity judgment backed by
machine learning trained only on real lab compost data.

## 2. Why this exists

- Indian homes waste about **78 million tonnes of food a year — roughly 55 kg per person**
  (UNEP Food Waste Index 2024). Rotting food in landfills breathes out methane:
  Hyderabad's Jawahar Nagar dump alone leaks **5.9 tonnes of methane every hour**,
  ranked 4th worst in the world (UCLA STOP Methane 2025).
- The law already points here: under **SWM Rules 2016**, colleges and hostels generating
  over 100 kg/day are bulk waste generators expected to compost wet waste on premises.
- It works near us: BMS College of Engineering runs its on-campus **Niranthara** unit
  (kitchen + garden waste → vermicompost since March 2024); NIRD-PR Hyderabad cooks
  hostel food on biogas from its own wet waste. **Our own BMSIT campus already composts
  kitchen waste in pits** — blind. We're giving it a brain.
- And guessing readiness is genuinely harmful: immature compost is still toxic and stops
  seeds sprouting. Scientists call compost safe only above a **germination index of 80%**,
  toxic below 50%. That number is the heart of this project.

## 3. What the user experiences (5 screens, all working offline today)

**Screen 1 — Which plants are you growing?** Tick from 10 plants (Tomato, Rose, Spinach,
Chili, Coriander, Basil, Hibiscus, Marigold, Pothos, Aloe Vera; Tomato+Rose+Spinach
pre-ticked). Slider: pots 1–50 (starts at 5). It shows compost need = pots × 0.5 kg,
so 5 pots → 2.5 kg/month.

**Screen 2 — What waste do you have this week?** Type 4 weights in kg: veggie peels
(2.0), coffee grounds (0.5), dry leaves (3.0), grass cuttings (1.5). It totals 7.0 kg
and splits wet greens (2.5) vs dry browns (4.5). Zeros get a gentle warning, never a crash.

**Screen 3 — 3 recipe cards.** The star screen. Card 1 (gold star, Recommended) shows
balance, wetness, sourness, plant-food mix, readiness. Card 2: extra coffee for leafy
growers. Card 3: extra dry leaves so the bin doesn't smell.

**Screen 4 — What good does this do?** Three big numbers: waste diverted that month,
money saved (at Rs 22.5/kg shop price), smelly gas avoided — labeled as rough
guidebook estimates, not lab proof.

**Screen 5 — How well does this suit YOUR plants?** Bars per plant (Tomato 0.91 best),
three scores (readiness 85%, baby-plant friendliness 88%, sureness 90%), three notes
on what pushed scores up or down, and an honest footnote: patterns from old data,
not a guarantee.

Honest status: Screens 1, 2, 4 run on **real math** today. Screens 3 and 5 still show
**saved example numbers** (from `mock/*.json`) — wiring the real calculator and model
behind the same screens is the next build step. Nothing the user sees will change shape.

## 4. What happens inside (three workers + one judge)

Think of a kitchen with three cooks and one strict judge:

1. **The Blender (cook 1, no AI).** Takes your waste mix and estimates its starting
   chemistry from textbook tables (Cornell 30:1 rule: start near 30 parts carbon to
   1 part nitrogen). Pure arithmetic — verified today (reference mix scores 30.4, PASS).
2. **The Predictor (cook 2, the ML model).** Learned from 452 real compost batches what
   temperature, moisture, acidity and chemistry patterns lead to mature compost. Outputs:
   readiness chance + baby-plant score + predicted chemistry, each with an explanation
   of which input mattered most.
3. **The Ranker (cook 3, no AI).** Compares the finished compost against what each of
   your 15 plants wants (tomatoes are heavy feeders; hibiscus hates excess phosphorus),
   returns the top 3 recipes with dose per plant plus kg/Rs/CO₂e benefits.
4. **The Judge (datacheck).** Runs before anything else: rejects any data that isn't
   real lab rows. Synthetic or sensor data can never sneak into training — ever.

Tomato trace (defaults): 5 pots → 2.5 kg need; 7 kg waste entered; card shows balance
28.5, wetness 55%, sourness 6.8, readiness 85%, friendliness 88%; Tomato match 0.91,
Rose 0.88, Spinach 0.84.

## 5. The data story (why "real only" is our superpower)

- **Hafsa-Kibria 452 rows — the textbook.** Real lab compost batches with full chemistry
  and maturity scores, openly licensed (CC BY 4.0). The ONLY data the model trains on.
- **Mullick filtered subset — the practice exams.** Same family, different batches;
  used only to test whether the model survives new batches (expect a 10–20 point drop;
  reporting it honestly is the point).
- **Zhang file (310 rows) — the sanity check.** Different kind of data (emissions);
  used only to check our inputs look like the real world, never for training.
- **Ingredient + plant tables — the cookbook.** 25 ingredients (15 greens + 10 browns)
  from Cornell/UNL tables; 15 plants with need bands. Calculator input, never training.
- **Canteen weighing survey — parked.** No survey file exists yet; on hold by team
  decision, replaced by public cross-tests above.
- **Sensor readings — quarantined by design.** Live bin data goes to a separate log
  table and is physically blocked from training. Sensors show trends; lab data judges.

Rule of thumb for the team: fake data makes models confidently wrong. 452 honest rows
beat 10,000 invented ones — and evaluators know the difference.

## 6. The ML story (no jargon)

The model answers one question: **"given these bin conditions, will this compost turn
out mature?"** plus two supporting numbers (baby-plant score, final chemistry).
We train simple models first, then smarter ones, and ship a smart one only if it beats
the dumb baseline by 5+ points — otherwise the textbook rules ship instead. Three
honesty checks are mandatory: (a) does it still work using only temperature + moisture
+ acidity? (b) does it survive new batches? (c) does it fail on shuffled nonsense
like it should? Every prediction also says *why* (which input pushed most).

## 7. The hardware story (demo + monitoring, never training)

- **Floor (default, borrowable, <Rs300):** waterproof temperature probe + soil-moisture
  probe on an ESP32 chip, posting readings over lab WiFi to the laptop app.
- **Ceiling (only if the lab stocks it):** 7-in-1 soil probe over industrial wiring.
- **The honest line the team must repeat:** cheap nutrient probes don't measure nutrients —
  they guess from saltiness (lab accuracy 5–54%). So the app shows their numbers as
  **trend only** and judges maturity from temperature + moisture + lab/strip acidity.
- **60-second demo:** live temperature tile → "Use live snapshot" → recipe re-ranks.
  If hardware fails that morning, typed values give the same demo. No brittleness.

## 8. Built today vs next

**Working now:** 5 offline screens (<3 s load), impact math, blender calculator (tested),
data + quarantine plumbing, 13 passing tests, this doc set.
**Next, in order:** plug blender into Screen 3 → train model, swap mocks for it →
thin phone/computer-friendly API on the same core → ESP32 live snapshot → plant-health
 diary over time. Screens don't change shape; only the numbers behind them get real.

## 9. Glossary (one line each)

- **GI (germination index):** seed-sprouting test; >80% = safe compost, <50% = toxic.
- **C/N:** carbon-to-nitrogen balance; start near 30:1, finished compost under ~20–25.
- **T-value:** final C/N ÷ starting C/N; under 0.6 = fully mature.
- **LOO (leave-one-out):** remove one scrap, re-score — shows each scrap's contribution.
- **SHAP:** the model's "why" — which input pushed the prediction up or down.
- **GroupKFold:** testing on whole unseen batches, not random rows (no cheating).
- **P-cap:** penalty stopping high-phosphorus mixes reaching sensitive plants.
- **Quarantine:** sensor data kept in a separate table, blocked from training.

## 10. Run it yourself (Windows, 5 minutes)

```powershell
py -3.11 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python scripts/blender.py --cornell-check   # expect CN=30.4 PASS
python -m pytest tests/ -q                  # expect 13 passed
streamlit run app.py                        # open http://localhost:8501
```

Weird characters on Screen 5? Run `$env:PYTHONUTF8=1; streamlit run app.py` first.

## 11. Where everything lives

- `app.py` — the 5 screens · `scripts/blender.py` — the real calculator
- `mock/*.json` — today's stand-in numbers (being replaced, same screens)
- `data/clean/` — Hafsa 452, Mullick 1314, Zhang 310 · `data/ingredients.csv` (25) + `plants.csv` (15)
- `docs/` — frozen specs (v3 architecture, contracts, pipeline)
- `.omo/plans/compost-mitra-v5-architecture.md` — full technical blueprint
- `.omo/report/` — synopsis templates + FINAL docx/pdf
- `smart-compost-quality-prediction-ml-evs/` — EVS research tracker (reference only)
