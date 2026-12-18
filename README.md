<!-- CompostMitra README — visual system: cream #FFF9EF, ink #24170E, deep green #1F3D2B, terracotta #B4531A -->

<p align="center">
  <a href="#quickstart">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.png">
      <source media="(prefers-color-scheme: light)" srcset="docs/brand/banner-light.png">
      <img alt="CompostMitra — offline-first composting assistant. Balance the mix, watch 45 days, judge maturity." src="docs/brand/banner-light.png" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <em>An offline-first composting assistant that answers the two questions that decide whether the bin works:<br>
  what goes in today, and is the output safe for roots yet.</em>
</p>

<p align="center">
  <a href="#why"><b>Why</b></a> ·
  <a href="#what-it-does">What it does</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#results">Results</a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#docs">Docs</a>
</p>

<p align="center">
  <img alt="Python 3.11" src="https://img.shields.io/badge/python-3.11-1F3D2B?style=flat-square&logo=python&logoColor=FFF9EF&labelColor=1F3D2B">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-typed%20JSON-B4531A?style=flat-square&logo=fastapi&logoColor=FFF9EF&labelColor=1F3D2B">
  <img alt="Next.js 14" src="https://img.shields.io/badge/Next.js-14-24170E?style=flat-square&logo=nextdotjs&logoColor=FFF9EF&labelColor=1F3D2B">
  <img alt="scikit-learn 1.5.1" src="https://img.shields.io/badge/scikit--learn-1.5.1-B4531A?style=flat-square&logo=scikitlearn&logoColor=FFF9EF&labelColor=1F3D2B">
  <img alt="Docker Compose" src="https://img.shields.io/badge/docker-one%20command-1F3D2B?style=flat-square&logo=docker&logoColor=FFF9EF&labelColor=1F3D2B">
</p>

<p align="center">
  <img alt="129 tests passing" src="https://img.shields.io/badge/tests-129%20passing-3F6B2E?style=flat-square&labelColor=1F3D2B">
  <img alt="Holdout balanced accuracy 0.876" src="https://img.shields.io/badge/holdout%20balanced%20accuracy-0.876-B4531A?style=flat-square&labelColor=1F3D2B">
  <img alt="452 lab samples from 46 batches" src="https://img.shields.io/badge/lab%20samples-452%20%C2%B7%2046%20batches-3F6B2E?style=flat-square&labelColor=1F3D2B">
  <img alt="Offline first" src="https://img.shields.io/badge/offline-no%20network-1F3D2B?style=flat-square&labelColor=3F6B2E">
</p>

<p align="center">
  <a href="docs/screenshots/01-home.png"><img src="docs/screenshots/01-home.png" alt="CompostMitra home screen" width="100%"></a>
</p>

---

## Why

Most composting advice is a poster in a break room. Add browns. Turn it. Wait.

It does not tell you that your bucket is mostly water, that the coffee grounds matter more to the C/N than the peels do, or that the pile you are about to spread will stop tomato seeds from sprouting. Composting fails quietly, and by the time it smells, the useful moment has passed.

CompostMitra is built for that moment. It takes the scraps you actually have, computes the mix you should build, models the 45 days that follow, and tells you when the compost is biologically finished instead of merely dark. Everything runs on one laptop, with no account and no network.

### Does it run on another machine?

- Needs Docker and Compose only. Python 3.11 and Node 24 images, `linux/amd64` and `linux/arm64` wheels.
- Ports 8420 (API) and 8421 (UI) are defaults. If either is taken, set `API_PORT`, `UI_PORT` and `NEXT_PUBLIC_API_URL` together — the compose file comments show the one-liner.
- `curl localhost:8420/api/health` now reports `model.loaded`, the estimator keys, and the first 16 hex of the pickle's SHA-256, so a deployment can prove it loaded the artifact it shipped.
- The 1 MB model is committed at `models/compost_models.pkl`; the numeric stack is pinned (scikit-learn 1.5.1, XGBoost 2.1.1, NumPy 2.4.6, SciPy 1.17.1) because a pickle is only portable across the versions that wrote it.

## What it does

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Balance before it smells</h3>
      Dry-matter C/N, moisture, pH and NPK from weighed scraps. The Cornell 30:1 reference lands at <b>30.0</b>, and a hard phosphorus cap stops “more is better”.
    </td>
    <td width="50%" valign="top">
      <h3>Know when it is ready</h3>
      A random forest estimates <b>P(GI ≥ 80)</b> from four readings a kitchen can take: pile age, temperature, moisture, pH. Holdout balanced accuracy <b>0.876</b> on six unseen batches.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>See the 45 days</h3>
      A kinetic twin integrates substrate, heat, water and pathogen load, then prints the turning plan and whether the pile held <b>55 °C for three days</b>.
    </td>
    <td width="50%" valign="top">
      <h3>Show the impact</h3>
      Diverted kilograms, rupees saved, methane avoided, trees and car-kilometres. Factors come from <b>IPCC 2006</b> and <b>US EPA WARM</b>, not from a vibe.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>See where the carbon and nitrogen come from</h3>
      Every recipe card breaks the blend down scrap by scrap: share of dry carbon, share of dry nitrogen, the scrap's own C:N, and how much of the mix it represents.
    </td>
    <td width="50%" valign="top">
      <h3>Explain every ranking</h3>
      Leave-one-out bars show what happens to the score when a single scrap is removed. A positive change means the blend gets worse without it, so the “essential stabilizer” label is earned, not asserted.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>Use it, don’t guess</h3>
      A dosing panel turns a ranked recipe into a rate: grams per pot per season, the share of seasonal nitrogen, phosphorus and potassium it covers, and hard ceilings for phosphorus loading and compost volume.
    </td>
    <td width="50%" valign="top">
      <h3>Keep the ceiling visible</h3>
      Drag the dose up and the phosphorus chip turns red before the volume chip does. The panel says when compost is a soil conditioner that needs supplementary feeding, not a fertilizer replacement.
    </td>
  </tr>
</table>

## How it works

<p align="center">
  <img src="docs/brand/architecture.png" alt="Four-layer architecture: immutable inputs, deterministic engines, a bounded model, and the interface" width="100%">
</p>

1. **Arithmetic first.** A pure blender converts scrap masses into C/N, moisture, pH and NPK. A simplex optimiser ranks mixtures; every score is explained by removing one scrap and re-blending, and every card shows which scrap supplied the carbon and which supplied the nitrogen.
2. **Learning second, and narrowly.** The classifier sees only `day`, `temp`, `moist_pct`, `ph`. Laboratory columns are deliberately withheld, because a kitchen does not have an ammonia analyser.
3. **Honesty as a feature.** No synthetic training rows. Grouped validation by batch. A model that cannot beat the gate falls back to a labelled rule set. Every estimate says it is an estimate.

## Results

Validation uses 452 Hafsa–Kibria observations from 46 batches, with **six whole batches (44 rows) held out** before any training. Five-fold cross-validation never splits a pile.

| Model | Holdout balanced accuracy | F1 | ROC-AUC |
|---|---:|---:|---:|
| Majority baseline | 0.500 | 0.000 | 0.500 |
| Logistic regression | 0.767 | 0.710 | 0.833 |
| **Random forest** | **0.876** | **0.850** | **0.944** |
| XGBoost | 0.793 | 0.757 | 0.934 |

**The honest part:** the same model scores at chance on the Zhang et al. dataset (balanced accuracy 0.465, ROC-AUC 0.493). Different protocol, later piles, higher moisture. We report the failure instead of hiding it — see [`docs/holdout/zhang_aux.json`](docs/holdout/zhang_aux.json).

<details>
<summary><b>Why the numbers are trustworthy (and where they stop)</b></summary>

- Splits are grouped by `batch_key`; rows from one pile never appear on both sides.
- Five seeds are swept; all five pass the gates.
- The target is biological: `mature = 1 if GI ≥ 80`.
- Gates are absolute: balanced accuracy ≥ 0.70 and PR-AUC ≥ 0.50.
- Probabilities are **not calibrated** (uncalibrated Brier 0.096; Platt-scaled 0.107), so the UI uses verbal bands.
- No field trial has been run. Treat the model as a screening aid, not a certificate.

</details>

## Screens

<p align="center">
  <a href="docs/screenshots/02-balance-card.png"><img src="docs/screenshots/02-balance-card.png" alt="Balancer with Grade A mix" width="49%"></a>
  <a href="docs/screenshots/03-recipes-card.png"><img src="docs/screenshots/03-recipes-card.png" alt="Top-ranked recipe card for tomato" width="49%"></a>
</p>
<p align="center">
  <sub><b>Balance</b> — C/N, moisture and pH from real scrap masses.</sub>
  &nbsp;&nbsp;&nbsp;
  <sub><b>Feed a plant</b> — top-3 mixes, scaled to what you have.</sub>
</p>

<p align="center">
  <a href="docs/screenshots/04-twin-card.png"><img src="docs/screenshots/04-twin-card.png" alt="45-day temperature and moisture simulation" width="49%"></a>
  <a href="docs/screenshots/05-ready-card.png"><img src="docs/screenshots/05-ready-card.png" alt="Maturity estimate with germination index" width="49%"></a>
</p>
<p align="center">
  <sub><b>Watch the pile</b> — 45 days, turning marks and the 55 °C line.</sub>
  &nbsp;&nbsp;&nbsp;
  <sub><b>Is it ready?</b> — probability, GI estimate and a sprout test.</sub>
</p>

<p align="center">
  <a href="docs/screenshots/06-validation-card.png"><img src="docs/screenshots/06-validation-card.png" alt="Validation metrics rendered in the app" width="49%"></a>
  <a href="docs/screenshots/07-impact-card.png"><img src="docs/screenshots/07-impact-card.png" alt="Monthly waste and carbon ledger" width="49%"></a>
</p>
<p align="center">
  <sub><b>Validation, in the product</b> — same numbers as the table above.</sub>
  &nbsp;&nbsp;&nbsp;
  <sub><b>Impact</b> — kilograms, rupees, CO₂e, with sources.</sub>
</p>

## Quickstart

```bash
git clone https://github.com/BlackPool25/compost-mitra.git
cd compost-mitra
docker compose up --build
```

Open **http://localhost:8421** for the app. The API and interactive docs live at **http://localhost:8420/docs**.

<details>
<summary><b>Run it without Docker (development)</b></summary>

```bash
python3.11 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
PORT=8420 python server.py             # API on :8420

cd frontend
printf 'NEXT_PUBLIC_API_URL=http://localhost:8420\n' > .env.local
npm ci
npm run dev -- -p 8421                 # UI on :8421
```

Verify the core before trusting the UI:

```bash
python scripts/blender.py --cornell-check          # CN=30.0 PASS (28–32)
python scripts/datacheck.py --strict data/clean/*.csv data/ingredients.csv data/plants.csv
python -m pytest tests/ -q                         # 129 passed
```

</details>

## Repository map

<details>
<summary><b>What lives where</b></summary>

```text
├── server.py                  FastAPI service (14 routes) + static UI mount
├── scripts/
│   ├── blender.py             dry-matter C/N · moisture · pH · NPK
│   ├── convex_optimizer.py    least-bulking-mass and SLSQP recipes
│   ├── recipe_engine.py       top-k recipes, LOO sensitivity, ML projection
│   ├── kinetic_digital_twin.py 45-day ODE for heat, water, pathogens
│   ├── carbon_ledger.py       IPCC 2006 + EPA WARM accounting
│   ├── vision_pipeline.py     colour heuristic for photo mass (API only)
│   └── datacheck.py           strict schema/range contract
├── models/                    compost_models.pkl + metrics_s2_v2.json
├── data/
│   ├── clean/                 hafsa_452 · mullick_1314 · zhang_848
│   ├── ingredients.csv        25 feedstocks with literature sources
│   └── plants.csv             15 plants, nutrient bands, P-cap
├── frontend/src/app/         8 routes: home, studio, recipes, pile-twin,
│                              ready-check, plants, library, impact
├── tests/                     129 tests, including a causal-wording guard
└── docs/                      architecture, data contract, ADRs, holdout notes,
                               evs-report/ (BAIP508 LaTeX source + PDF)
```

</details>

## Stack

| Layer | Choice | Why |
|---|---|---|
| Service | FastAPI + Uvicorn | Typed JSON, no external daemon |
| Interface | Next.js 14 · React 18 · TypeScript · Tailwind | Static build, works offline |
| Modelling | scikit-learn 1.5.1 · XGBoost 2.1.1 · SciPy | Forest, boosting, constrained optimisation |
| Data | pandas · CSV · one pickle | Small enough to inspect, no database |
| Runtime | Docker Compose · Python 3.11 | Reproducible on a laptop |

## Docs

- [Architecture and scope](docs/ARCH_LOCKED.md) — what was built and what was deliberately killed
- [Data contract v3.1](docs/DATA_CONTRACT_v3.1.md) — keys, units, ranges
- [Pipeline](docs/PIPELINE.md) and [how it works](docs/HOW_IT_WORKS.md)
- [Architecture decision records](docs/ADRS.md) — 13 ADRs, including the duplicate-dataset exclusion
- [Holdout notes](docs/holdout/split_definition.md) — the split, and what it does not prove
- [EVS report](docs/evs-report/Compost_Mitra_EVS_Report.pdf) and [LaTeX source/build guide](docs/evs-report/README.md) — 20-page BAIP508 report

## Limits

- **One dataset, one protocol.** 452 rows from a single laboratory design. The Zhang transfer result is the size of the gap, not a footnote.
- **A screening aid, not a certificate.** The model estimates `P(GI ≥ 80)`; only the two-day sprout test measures it.
- **Some endpoints have no screen.** Dosing, vision and the ESG certificate are implemented and tested, but not wired into the UI yet.
- **No field trial.** Every domestic claim is an extrapolation until a campus canteen trial is run.

---

<p align="center">
  <img src="docs/brand/mark-animated.svg" alt="" width="68">
</p>
<p align="center">
  <b>Built on real lab data. Zero synthetic training rows.</b><br>
  <sub>T1 real · literature calculation · D1 proxy — every number carries its provenance.<br>
  Supplement, builds soil — not a fertilizer replacement.</sub>
</p>
<p align="center">
  <sub>BMS Institute of Technology &amp; Management · Department of AIML · 2026–27</sub>
</p>
