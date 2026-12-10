# Literature Review: Smart Compost Quality Prediction using ML (EVS Project)

**Topic:** Smart compost quality prediction with ML — maturity, NPK/C-N, temperature–moisture, pH/EC, image-based classification
**Team context:** 4-person EVS undergrad team, 2-month timeline, India. Scope updated 2026-10-07: zero-budget, software-only (no physical bin, no hardware purchases). Industry hardware costs retained for report context only.
**Date merged:** 2026-09-30 | **Merger:** synthesis-merger (from review-academic.md + review-industry.md + both source tables)
**No invented sources:** every citation below appears in source-table.md (merged from reviewer tables).

---

## 1. Search strategy (PRISMA-style)

### 1.1 Inclusion / exclusion criteria

**Included:** (a) compost maturity / NPK / C-N / pH / EC prediction with ML; (b) IoT compost/soil monitoring builds (ESP32/Arduino) usable as project pattern; (c) low-cost NPK/moisture sensor evaluations; (d) image-based compost/waste maturity classification; (e) proxy datasets (soil/crop sensor data) + sklearn/ESP32 library docs; (f) compost maturity standards (GI, C/N, USCC/OSU).
**Excluded:** lab-instrument-only methods not replicable in 2 months (e.g., fluorescence spectroscopy — listed once to justify exclusion); cloud-AutoML/deep-learning-only demos with no dataset; papers with no methods/dataset section; non-English sources without accessible abstract.

### 1.2 Search-strategy table

Tool names are reviewer-verbatim (`searxng_academic_search`, `searxng_web_search`, tech search, Context7). N retrieved/screened were not numerically logged by reviewers; Kept = rows banked in source tables. `n.r.` = not reported.

| Angle | Tool | Verbatim query | Limits | N retrieved → screened → kept |
|---|---|---|---|---|
| Academic | searxng_academic_search | compost quality prediction ML | academic index, EN | n.r. → n.r. → part of 26 academic rows |
| Academic | searxng_academic_search | compost maturity NPK prediction paper | academic index, EN | n.r. → n.r. → part of 26 |
| Academic | searxng_academic_search | smart composting IoT sensors dataset | academic index, EN | n.r. → n.r. → part of 26 |
| Academic | searxng_academic_search | compost pH EC prediction regression | academic index, EN | n.r. → n.r. → part of 26 |
| Academic | searxng_academic_search | image-based compost classification waste segregation deep learning (returned noise — replaced) | academic index, EN | noisy → discarded → 0 |
| Academic | searxng_academic_search | CNN compost maturity digital photograph physicochemical | academic index, EN | n.r. → n.r. → part of 26 |
| Academic | searxng_academic_search | limitations failures ML compost overfitting small dataset [contradiction] | academic index, EN | n.r. → n.r. → npj 2024 overfit case + sensor-drift sources |
| Academic | searxng_academic_search | low-cost NPK sensor accuracy limitations Arduino [contradiction] | academic index, EN | n.r. → n.r. → CGIAR + Niubol + Hondetech rows |
| Academic | searxng_web_search | compost quality prediction ML RF regression student | web, EN | n.r. → n.r. → part of 26 |
| Academic | searxng_web_search | smart composting IoT sensors dataset India | web, EN | n.r. → n.r. → part of 26 |
| Academic | searxng_web_search | why low-cost NPK sensors fail [contradiction] | web, EN | n.r. → n.r. → NPK-fail rows |
| Academic | searxng_web_search | compost maturity GI C/N pH EC standard explained | web, EN | n.r. → n.r. → OSU + USCC standard rows |
| Industry | tech search | github smart compost ML | code/repos, EN | n.r. → n.r. → part of 21 industry rows |
| Industry | tech search | kaggle compost soil dataset | datasets, EN | n.r. → n.r. → 4 Kaggle proxy rows |
| Industry | tech search | ESP32 compost monitoring | tutorials/repos, EN | n.r. → n.r. → ESP32/DHT22/HA-community rows |
| Industry | tech search | NPK sensor Arduino accuracy | tutorials/forums, EN | n.r. → n.r. → How2Electronics/Zbotic/DFRobot/Arduino-forum/EEVblog rows |
| Industry | tech search | cheap NPK sensor inaccurate | contradiction probe, EN | hit → CGIAR + SDSU + Quora EC cross-talk rows |
| Industry | web search | smart compost bin IoT cost India | web, EN/INR pricing | n.r. → n.r. → Tier-1/Tier-2 price anchors |
| Industry | web search | compost ML demo feasibility critique | contradiction probe, EN | hit → R² 0.56–0.99 variance + "dashboards without ML" finding |
| Industry | web search | sklearn RF + sensor prices | web/docs, EN | n.r. → n.r. → sklearn pipeline + price rows |
| Industry | Context7 docs | RandomForestRegressor tabular regression small dataset usage example (`/websites/scikit-learn_stable`) | official docs | 1 doc → 1 row banked |
| Industry | Context7 docs | ESP32 sensor reading analog DHT22 WiFi logging example (`/espressif/arduino-esp32`) | official docs | 1 doc → 1 row banked |
| Industry | implicit follow-up | EEVblog Chinese RS485 NPK + Arduino forum Y=AX+B calibration pain | forums | 2 threads banked (calibration-pain evidence) |

### 1.3 PRISMA flow line

`12 academic queries + ~10 industry/tech/web/Context7 probes → 26 academic rows + 21 industry rows banked → 1 exact-URL duplicate removed (CGIAR report in both) → 46 unique sources in source-table.md → all 46 cited or context-used in this review; 1 method explicitly excluded from replication (fluorescence spectroscopy, lab-instrument dependent).`

**Screening note:** image-query noise discarded and replaced; vendor/community rows (L5) kept only for limitation admissions or build patterns, flagged as low authority.

---

## 2. What "compost quality" means (merged consensus)

Compost quality = maturity + stability + nutrient bundle (academic standards + industry proxy agreement):

- **Maturity indices:** germination index GI ≥ 80%, C/N ≤ 20–25, Solvita index, T-value (C/N_final ÷ C/N_initial). No universal threshold — feedstock-dependent (academic §1; Morocco MSW study; OSU EM-9217).
- **Stability/process proxies:** thermophilic 55–65 °C, moisture 40–65%, pH 6.5–8.5, EC (salinity/phytotoxicity risk) (Ji et al. 2023; Milon et al. 2022; IJERT control table 35–48% moisture as demo-only ranges).
- **Nutrients:** total N, P, K, organic matter, NH₄⁺/NO₃⁻ forms.
- **Project framing (both angles agree):** predict one of (a) maturity class, (b) GI or C/N regression, or (c) pH/EC regression — never a vague "quality score". Industry adds: frame as "maturity/readiness score from cheap sensors", not lab-grade NPK.

---

## 3. Thematic synthesis (merged)

### Theme A — ML for maturity prediction (tabular inputs)
Wan et al. 2022 (82 cites) founds "automated composting"; Shi et al. 2025 (39 cites) finds tree ensembles (RF/Extra Trees/XGBoost/GBDT) win across 6 models; Li & Xue predict GI + T-value with 4 models; Karimi et al. 2026 benchmarks 8 classifiers; Appl. Sci. 2025 tests 5 feature-availability scenarios (directly useful for limited-sensor student builds); Mi et al. 2026 predicts N-loss on 307 samples (AdaBoost, R² ~0.9-class). Industry confirms the student-scale translation: `SimpleImputer → RandomForestRegressor(200 trees)` on 100–2,200-row tabular data, R² + MAE + Dummy/Linear baselines, `feature_importances_` chart for the report. **Caveat (held from academic):** R² 0.85–0.99 in papers is lab-scale; npj 2024 documents RF overfitting and losing to least-squares (R² 0.89) on small compost data — the exact student regime.

### Theme B — N, P, K and C/N estimation
ROSW SSRN stack (XGBoost–RF) predicts C, N, maturity; Mi et al. 2026 covers N-loss; npj benchmark uses N, C/N, NH₄⁺/NO₃⁻ as inputs. **Both angles converge on the contradiction:** cheap "NPK" probes are EC proxies — CGIAR field test (K ok-ish adj-R² 0.40–0.54, P marginal, N failed at 0.052), urea-EC cross-talk (Quora), vendor's own "reference only" disclaimer (DFRobot SEN0605), ±2% = repeatability not lab agreement (Zbotic), SDSU pH±1-ok/P-K-inconsistent finding. **Merged rule:** never claim lab NPK from cheap probes; predict NPK/C-N from datasets, use probes for trend display at most (or skip under zero-budget scope).

### Theme C — Temperature / moisture / process monitoring (IoT)
Academic: IJERT Arduino build (hourly control table, demo-grade), Compost Master (temp/moisture/methane/NPK + crop rec — closest concept), ResearchersLinks food-waste tracker; adjacent open sets (Narrabri 366 rows, Kaggle 500-farm India data, Mendeley plant-health); Hafsa-Kibria GitHub set = only public compost-specific ML data (small, unverified). Industry: every student build (IJNRD 2024, IJERT Guardian, Chitti Arduino, HA community, IIIT-B prototype) stops at dashboards/thresholds — no ML; reusable stack ESP32 + DHT22 + capacitive moisture + DS18B20 → ThingSpeak/Blynk → CSV → sklearn; compost kills sensors (HA reliability report; DHT22 drift; resistive corrosion → capacitive + DS18B20 core-temp + weekly recalibration). **Merged gap:** no open "compost day-0..60 + lab labels" time series exists; log own data when hardware allowed, else use public/secondary datasets honestly labeled.

### Theme D — pH / EC regression
Cvetnić et al. 2024 (PLR), Shi 2025 (pH/EC as key params/EC control), npj (pH+EC as inputs and targets). Industry has no counter-evidence — pH/EC regression from temp+moisture+time is the agreed cheapest defensible ML task (EC = agronomically honest salinity target; pH = easier sensor).

### Theme E — Image-based classification
Xue et al. 2019 (CNN, 84 cites, "SOTA"), Sangeetha et al. 2023 (Faster R-CNN, Amrita India, 34 cites), Chinese CNN ~98–99% per feedstock, Waste Manag. 2026 (phone photo → physicochemical, most EVS-relevant). **Both angles flag non-transfer:** single-lab/lighting/feedstock accuracies; surface ≠ internal NPK/pathogen kill; vision complements sensors, never sole maturity proof; student replication = transfer learning (MobileNet-class) or color/texture + RF with fixed camera protocol.

---

## 4. Gaps (merged, EVS-actionable)

1. **No public compost-bin time-series dataset** with lab labels — biggest gap; workarounds: Hafsa-Kibria set (validate first), rebuild small CSVs from paper tables (Shi/Wan/Mi, with provenance), Kaggle soil/crop proxy clearly labeled non-compost.
2. **Feature-scarcity guidance exists but is thin** — only Appl. Sci. 2025 tests reduced-feature scenarios; more "temp+moisture-only" honesty needed.
3. **Cheap-sensor calibration protocols** for compost matrix (not soil) are missing; moisture EC-confounding unquantified for compost.
4. **Cross-bin/cross-season image generalization** untested — all ~99% claims are narrow-domain.
5. **Student-scale overfitting guardrails** (CV discipline on 30–200 rows) discussed only via the npj counterexample; needs centering in every student report.
6. **No real "compost quality prediction" product** — all DIY builds stop at monitoring; the gap IS the EVS opportunity (monitoring + proxy-trained maturity score + honest limitations slide).

---

## 5. Feasible plan (merged, software-only zero-budget)

- **Primary (tabular):** public/secondary datasets (Hafsa-Kibria; literature-extracted tables; Kaggle proxy for prototyping, labeled as such) → Linear/Ridge baseline → RF → optional XGBoost; k-fold CV; R²/RMSE + confusion matrix; targets: maturity class / C-N / pH-EC. Mirrors Wan/Shi/Karimi at student scale.
- **Optional vision:** phone-photo classifier via transfer learning or color/texture + RF; fixed preprocessing; report train vs. held-out gap.
- **Do not attempt:** fluorescence, methane-pathway modeling, digital twins, buying NPK probes, lab-grade NPK claims.
- **Validation at zero cost:** held-out splits + literature thresholds (GI ≥ 80%, C/N ≤ 20–25); mung-bean bioassay only if a home pile already exists.
- **Viva shield:** cite sensor-skeptic evidence (CGIAR, DFRobot "reference only", EC cross-talk) yourself before the examiner does; show CSV + train/test split + R².

---

## 6. Key references

Full merged table in source-table.md (46 unique). Pillars: Wan 2022; Shi 2025; Li & Xue; npj 2024 critical review; Mi 2026; Karimi 2026; Appl. Sci. 2025 (5 scenarios); Cvetnić 2024; Xue 2019; Sangeetha 2023; Waste Manag. 2026; CGIAR sensor evaluation; OSU EM-9217 + USCC Maturity Index; Hafsa-Kibria dataset; Kaggle Crop Recommendation + Crop-and-Soil sets; IJNRD/IJERT student builds; How2Electronics/Zbotic/DFRobot/Arduino-forum/EEVblog NPK evidence; SDSU kit study; Quora cross-talk report; sklearn + ESP32 docs.
