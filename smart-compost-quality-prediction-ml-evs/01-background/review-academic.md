# Academic Literature Review: Smart Compost Quality Prediction using ML
## EVS Undergraduate Project — Background Review (Academic Angle)

**Date:** 2026-09-30 (scope updated 2026-10-07: zero-budget, software-only — no physical bin, no hardware purchases) | **Context:** 4-person EVS undergrad team, 2-month timeline, India
**Scope (academic only):** compost maturity prediction, NPK / C-N estimation, temperature–moisture modeling, pH/EC regression, image-based compost classification — weighted toward **dataset-based tabular prediction reproducible without hardware** (public/secondary datasets, phone-camera images only). Industry/DIY hardware angle is covered by a teammate and deliberately excluded here.

---

## 1. What "compost quality" means in the literature

Compost quality is not one number. Papers converge on a maturity + stability + nutrient bundle:

- **Maturity indices:** seed germination index (GI; mature typically GI ≥ 80%), C/N ratio ≤ 20–25, Solvita maturity index, T-value (C/N_final ÷ C/N_initial) (Li & Xue; Shi et al. 2025; US Composting Council maturity framework via Buchanan & Brinton 2001; OSU Extension EM-9217).
- **Stability/process proxies:** temperature curve (thermophilic phase 55–65 °C), moisture 40–65%, pH drifting to near-neutral 6.5–8.5, electrical conductivity EC (salinity/phytotoxicity risk) (Ji et al. 2023 review, cited 174×; Milon et al. 2022).
- **Nutrient content:** total N, P, K, organic matter, C/N, NH₄⁺/NO₃⁻ forms (Milon et al. 2022; Deveron compost analysis standard panel).
- **Key caution:** no single uniform GI threshold works for all feedstocks; maturity cut-offs are feedstock-dependent (Morocco MSW phytotoxicity study; OSU Extension notes salts affect germination tests but are not in the formal maturity rating).

**Takeaway for EVS project:** frame the ML target as one of (a) maturity class (immature/mature), (b) GI or C/N regression, or (c) pH/EC regression — not a vague "quality score".

---

## 2. Thematic synthesis

### Theme A — ML for compost maturity prediction (tabular physicochemical inputs)
- Wan et al. 2022 (Bioresource Technology, cited 82×): ML predicts compost maturity and drives process regulation — foundational "automated composting" paper.
- Li & Xue (green-waste compost): 4 ML models predict GI and T-value from process variables.
- Shi et al. 2025 (Bioresource Technology, cited 39×): 6 models compared (RF, Extra Trees, XGBoost, GBDT…); tree ensembles win; identifies key parameters for manure composting.
- Livestock-manure composite maturity score study (Applied Sciences 2025): tests **five feature-availability scenarios** — directly useful for a student project with limited sensors (what can you predict with temperature+moisture+pH only vs. full lab panel?).
- Karimi et al. 2026 (Agronomy): 8 classifiers for maturity incl. RF and Logistic Regression.
- SSRN fluorescence + ML study (2025): 3D excitation-emission spectra + ML for maturity — high-accuracy but lab-instrument dependent, **not replicable** in 2 months.
- **Consensus:** Random Forest / Extra Trees / XGBoost dominate tabular compost prediction; reported R² often 0.85–0.99. **Contradiction (do not ignore):** npj Materials Sustainability critical review (2024) documents a case where RF **overfit and lost to plain least-squares (R² = 0.89)** on a small compost-energy dataset — small-n tree ensembles memorize noise. Student datasets (weeks of bin readings) are exactly this regime.

### Theme B — N, P, K and C/N estimation
- SSRN integrated ML study (ROSW composting): RF, XGBoost, and XGBoost–RF stack for **C content, N content and maturity** prediction.
- Mi et al. 2026 (Journal of Integrative Agriculture): 5 models on 307 samples predict **nitrogen loss** during composting; AdaBoost R² ≈ 0.9-class.
- npj review (2024): kitchen-waste maturity predicted from time, temperature, pH, EC, total N, C/N, NH₄⁺-N, organic matter, NO₃⁻, GI; RF best among LR/KNN/DT/SVM/RF.
- **Contradiction:** CGIAR low-cost sensor evaluation finds K estimable (adj-R² 0.40–0.54), P marginal (~0.47 on some probes), and **N-via-organic-matter estimation failed completely** (commercial probe adj-R² = 0.052). Cheap "NPK" probes are conductivity proxies, confounded by moisture/salinity/temperature — lab chemistry and field-probe readings should **not** be expected to match (Niubol technical note; Hondetech hype-vs-hope analysis; r/SoilScience practitioner consensus).

### Theme C — Temperature / moisture / process modeling with IoT sensors
- IJERT smart-composting system (Arduino Uno + moisture + temperature + LCD + pump/fan control): publishes an hourly control table holding moisture ~35–48% and temperature 32–39 °C. Proof that a 2-month Arduino build is feasible — but note these are **bin-maintenance ranges**, not peer-reviewed science.
- Compost Master (ResearchGate 2025): web-IoT system monitoring temperature, moisture, methane, NPK + crop recommendation — closest to "our project" conceptually.
- ResearchersLinks food-waste IoT monitoring study: real-time moisture + temperature tracking validated for compost management.
- Open datasets exist adjacent to composting: Narrabri soil-sensor workbook (366 daily rows, multi-depth temp/moisture), Kaggle smart-farming sensor data (500 farms incl. India, soil moisture/temp/humidity/NPK/weather), Mendeley plant-health IoT dataset. **No large open compost-bin time-series dataset was found** — under the software-only scope, build on the small public compost set (Hafsa-Kibria GitHub Compost-Dataset: gas + environment features) and/or literature-extracted tables, with adjacent farming IoT sets used only for pipeline practice and clearly labeled non-compost.
- **Contradiction:** low-cost moisture sensors drift with soil volume/temperature/salinity (SABRAO assessment; Schwamback et al. 2023, cited 77×, on cost–accuracy trade-off). Calibration against gravimetric moisture is mandatory, not optional.

### Theme D — pH / EC prediction by regression
- Cvetnić et al. 2024 (PMC): multivariate/PLR models describe and predict compost physicochemical properties through the process — supports simple-regression baselines.
- Shi et al. 2025 / ResearchGate variant: pH and EC rank among key parameters; findings framed as "practical data-driven approach to EC control".
- npj review: pH + EC are standard inputs *and* targets.
- **Student implication:** pH/EC regression from temperature+moisture+time is a defensible, cheap-sensor ML task. EC is the more agronomically honest target (salinity → phytotoxicity), pH the easier sensor.

### Theme E — Image-based compost / waste classification
- Xue et al. 2019 (cited 84×): CNN predicts agricultural-waste compost maturity from stage images — "state of the art" claim for image-based maturity.
- Sangeetha et al. 2023 (cited 34×, Amrita Univ. — India): Faster R-CNN extracts multi-level image features to assess compost maturity stage.
- Chinese compost-image CNN study (Plant Nutrition & Fertilizer Science): 3 conv + 3 pool + 2 FC network reaches **~98–99% maturity-classification accuracy** across vegetable/straw/manure/mixed feedstocks, beating classical baselines per dataset.
- 2026 Waste Management study (ScienceDirect): standard digital photographs + automated segmentation + ML to **predict physicochemical properties non-destructively** — the most EVS-relevant image paper (phone camera → property estimate).
- **Contradictions:** near-99% accuracies are single-lab, single-lighting, single-feedstock results; cross-bin/cross-season generalization is untested. Image tells surface appearance, not internal NPK or pathogen kill. Treat vision as a complement to sensors, never the sole maturity proof.

---

## 3. Contradictions and failure modes (explicitly sought)

1. **Small data beats fancy models.** RF overfit where least-squares won (npj review §composting). With ~30–60 daily readings, prefer regularized linear / shallow-tree baselines + k-fold CV. Report CV scores, not train scores.
2. **Cheap NPK probes do not measure NPK.** Conductivity-based "NPK" probes (e.g., JXCT-style) infer nutrients from EC; moisture/salinity/temperature confound them; N estimation fails outright in independent tests (CGIAR study; Arduino forum 0xFF failure reports; vendor's own ±2% claim is repeatability, not lab agreement).
3. **Moisture sensors need calibration.** Capacitive probes drift; calibrate against oven/gravimetric method and log soil/compost temperature alongside.
4. **Maturity has no universal threshold.** GI/C/N cut-offs vary by feedstock; validate against at least two indices (e.g., C/N + GI bioassay with mung-bean/green-gram germination test — cheap, India-appropriate).
5. **Image accuracy does not transfer.** Lab 98%+ CNN numbers assume controlled imaging; student phone photos across lighting/moisture conditions will score lower. Fix camera distance/lighting/background in protocol.
6. **No public compost-bin dataset → use small public/secondary datasets honestly.** Under the software-only scope there is no own-bin logging; Hafsa-Kibria Compost-Dataset is the only public compost-specific set found (small, unverified — validate before use). Alternatives: rebuild small CSVs from published paper tables (with provenance noted) or prototype the pipeline on adjacent Kaggle/IoT farming data clearly labeled as non-compost. All of these are small-n regimes — prefer regularized linear / shallow-tree baselines + k-fold CV, and use transfer learning (not from-scratch CNNs) for any vision component.

---

## 4. What is feasible in 2 months / 4 people (India) — software-only, zero budget

- **Recommended ML track (primary):** tabular regression/classification on **public or secondary datasets** — no own-bin logging. Best bets: Hafsa-Kibria Compost-Dataset (env + gas features → maturity); literature-extracted tables from Shi 2025 / Wan 2022 / Mi 2026 (rebuild small CSVs from published tables/figures, citing provenance); Kaggle smart-farming sensor data (practice/prototyping only — NOT compost, label it as such). Inputs: day/time, temperature, moisture, pH (, EC); targets: maturity class, C/N, or pH/EC. Models: Linear/Ridge baseline → Random Forest → (optional) XGBoost; evaluation: k-fold CV, R²/RMSE + confusion matrix. This mirrors Wan 2022 / Shi 2025 / Karimi 2026 at student scale without hardware.
- **Recommended vision track (optional second model, zero-cost):** phone-photo maturity classifier with transfer learning (MobileNet-class) or classical color/texture + RF on published compost-stage images (Sangeetha 2023 / Xue 2019 paradigms); fixed preprocessing protocol; report train vs. held-out gap honestly.
- **Do not attempt:** fluorescence spectroscopy, methane-pathway modeling, multi-bin digital twins, buying NPK probes, or claiming lab-grade NPK from cheap sensors.
- **Validation that costs nothing:** mung-bean germination bioassay only if a home compost pile is already available (no new bin); otherwise validate purely on held-out data + literature-threshold comparison (GI ≥ 80%, C/N ≤ 20–25).

---

## 5. Query log (12 queries: 8 academic + 4 web)

Academic (via searxng_academic_search): compost quality prediction ML; compost maturity NPK prediction paper; smart composting IoT sensors dataset; compost pH EC prediction regression; image-based compost classification waste segregation deep learning (returned noise — replaced); CNN compost maturity digital photograph physicochemical; limitations failures ML compost overfitting small dataset [contradiction]; low-cost NPK sensor accuracy limitations Arduino [contradiction].
Web (via searxng_web_search): compost quality prediction ML RF regression student; smart composting IoT sensors dataset India; why low-cost NPK sensors fail [contradiction]; compost maturity GI C/N pH EC standard explained.

---

## 6. Key references (full table in source-table-academic.md)

Wan et al. 2022; Shi et al. 2025; Li & Xue (GI/T-value); Sangeetha et al. 2023 (Faster R-CNN, Amrita); Xue et al. 2019 (CNN maturity); npj Mater. Sustain. critical review 2024; Cvetnić et al. 2024 (PLR compost properties); Mi et al. 2026 (N-loss AdaBoost); Karimi et al. 2026 (8 classifiers); Appl. Sci. 2025 (composite maturity, 5 feature scenarios); Waste Manag. 2026 (photo → physicochemical); CGIAR low-cost fertility-sensor evaluation; IJERT Arduino smart-composting build; Compost Master IoT 2025; OSU EM-9217 + USCC maturity index (standards).
