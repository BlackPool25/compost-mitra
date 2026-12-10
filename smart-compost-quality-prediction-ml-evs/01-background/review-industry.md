# Industry / Practical Review: Smart Compost Quality Prediction using ML

**Scope:** What actually exists outside academia — student builds, GitHub/Kaggle, IoT hardware, ML libraries.
**Team context (UPDATED per lead scope): ZERO-BUDGET, SOFTWARE-ONLY. No physical bin/hardware. Team knows Python+ML. Final demo = report + analysis (notebooks + dashboard + write-up).**
**Date:** 2026-09-30. No invented links — every link below was returned by live search.

## 0. Scope note — hardware is now rejected-alternative context only

Per the scope update, the team builds **no physical bin**. All ESP32/sensor material from the first pass is retained in **Section 8 (Appendix: rejected hardware alternative with INR costs)** so the report can justify *why* software-only was chosen. The weighted recommendation below is datasets + tabular ML + software-only student-project patterns.

## 1. TL;DR verdict (software-only weighting)

- **Best news: a real open compost dataset exists on GitHub** — `hafsa-kibria/Compost-Dataset` (day-wise environmental features + gas emissions for maturity prediction). This is the closest thing to a purpose-built dataset for this project. Link: https://github.com/hafsa-kibria/Compost-Dataset
- **Strong proxy bench:** Kaggle Crop Recommendation (~2,200 rows, NPK+temp+humidity+pH+rainfall), Crop-and-Soil dataset (NPK+pH+moisture+organic), India crop-yield+soil+weather (1997–2020), plus waste-side datasets (waste image classification 30k+, messy-food-waste regression competition, garbage classification).
- **Recommended build (₹0):** notebooks-only pipeline — EDA + `RandomForestRegressor/Classifier` baseline vs `XGBoost` challenger on Hafsa-Kibria compost data + Kaggle proxy data; maturity/quality-score prediction; Streamlit dashboard; report with honest limitations. All runnable on student laptops, no GPU.
- **Differentiator vs existing student work:** every Indian student compost project found stops at monitoring dashboards with no ML. A trained, cross-validated tabular model with feature-importance analysis already beats the field.

## 2. Real existing projects (software-weighted)

### 2.1 Software-only / notebook ML projects (direct models to imitate)
| Project | What it does | Stack | Link |
|---|---|---|---|
| hafsa-kibria/Compost-Dataset | Open compost dataset: Day + environmental features + gas emissions for maturity prediction | CSV, ML-ready | https://github.com/hafsa-kibria/Compost-Dataset |
| Messy Food Waste Prediction (Kaggle competition) | Predict food waste (kg); explicitly suggests Linear Regression, Random Forest, XGBoost | Python ML | https://kaggle.com/competitions/messy-food-waste-prediction-dataset |
| sau240/Crop-prediction | Soil nutrients + rainfall + pH + temp + humidity → crop prediction | Python ML | https://github.com/sau240/Crop-prediction |
| Crop-yield RF/GBM regression repos (ManikantaSanjay et al. via topic page) | Random-Forest / Gradient-Boosting / Decision-Tree / SVR regressors on agri data | scikit-learn | https://github.com/topics/crop-yield-prediction |
| Biomass prediction 9-model framework (topic page) | RF + XGBoost + remote sensing, 4-layer validation pattern worth copying | R/Python, XGBoost | https://github.com/topics/biomass-prediction |
| Waste Classification notebooks (Kaggle code, e.g. wasifmahmood01) | Waste image classification models; shows notebook-demo conventions | Python | https://www.kaggle.com/code/wasifmahmood01/waste-classification-model/input |

### 2.2 Monitoring-only student builds (prove the gap: dashboards, no ML)
| Project | What it does | ML? | Link |
|---|---|---|---|
| Smart Compost System using IoT (IJNRD 2024, ALIET students) | Compost bin monitoring concept | No | https://www.ijnrd.org/papers/IJNRD2405289.pdf |
| Smart Compost Guardian (IJERT) | DHT11 + Raspberry Pi temp/humidity + alerts | No | https://www.ijert.org/smart-compost-guardian-an-iot-based-real-time-compost-monitoring-and-alert-system |
| DIY Smart Composting System Arduino (Chitti blog, 2026) | Arduino compost monitor tutorial | No | https://blog.chitti.app/diy-smart-composting-system-arduino-project |
| IIIT-Bangalore smart compost monitoring prototype (The Hindu) | IoT remote compost monitoring | No | https://www.thehindu.com/news/cities/bangalore/iiit-bangalore-develops-smart-compost-monitoring-solution/article69039824.ece |

**Takeaway for the report:** cite these as "prior student work stops at monitoring" — your ML layer is the novelty.

### 2.3 Maker NPK/ESP32 references (now background only — see Sec 8)
How2Electronics JXCT tutorial (https://how2electronics.com/measure-soil-nutrient-using-arduino-soil-npk-sensor), Zbotic NPK guide (https://zbotic.in/arduino-soil-npk-sensor-measure-fertilizer-levels-in-soil), DFRobot SEN0605 wiki (https://wiki.dfrobot.com/sen0605), Instructables ESP32 plant monitor (https://www.instructables.com/Plant-Monitor-Using-ESP32-Thing-and-Blynk), RNT ESP32+DHT guide (https://randomnerdtutorials.com/esp32-dht11-dht22-temperature-humidity-sensor-arduino-ide/feed).

## 3. Datasets (weighted core of the project)

### Tier A — use first (directly compost-relevant, tabular, free)
| Dataset | Features | Why first | Link |
|---|---|---|---|
| Hafsa-Kibria Compost-Dataset (GitHub) | Day, environmental features, gas emissions | Only purpose-built compost-maturity tabular data found; day-wise = maturity regression out of the box | https://github.com/hafsa-kibria/Compost-Dataset |
| Crop Recommendation Dataset (Kaggle) | N, P, K, temp, humidity, pH, rainfall; ~2,200 rows, 22 crops | Clean, famous, great for warm-start + methodology comparison | https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset |
| Crop and Soil Dataset (Kaggle) | NPK, pH, moisture, organic matter | Closest proxy to "quality from soil features" regression | https://www.kaggle.com/datasets/shankarpriya2913/crop-and-soil-dataset |

### Tier B — supporting / framing
| Dataset | Use | Link |
|---|---|---|
| Crop Yield + Soil + Weather India 1997–2020 (Kaggle) | India-framing slide; state-level NPK/pH + yields | https://www.kaggle.com/datasets/anshumish/crop-yield-data-with-soil-and-weather-dataset |
| Waste Classification Dataset 30k+ images (Kaggle, phenomsg) | Optional waste-segregation extension or related-work citation | https://www.kaggle.com/datasets/phenomsg/waste-classification |
| Recyclable & Household Waste incl. Organic (Kaggle, alistairking) | Organic/food-waste category examples for compost feedstock framing | https://www.kaggle.com/datasets/alistairking/recyclable-and-household-waste-classification |
| Garbage Classification 6-class (Kaggle) | Related-work baseline for waste-side ML | https://www.kaggle.com/datasets/asdasdasasdas/garbage-classification |
| Messy Food Waste Prediction (Kaggle competition) | Regression framing precedent (RF/XGBoost suggested by hosts) | https://kaggle.com/competitions/messy-food-waste-prediction-dataset |
| Soil moisture/temp/nutritions (Kaggle, r3trovision) | Tiny; smoke-test only | https://www.kaggle.com/datasets/r3trovision/soil-moisture-temp-and-nutritions |

**Dataset honesty note (keep in report):** no open dataset pairs *pile sensor logs with lab-certified compost quality labels*. Hafsa-Kibria (gas + day features) is the best direct fit; Kaggle soil sets are proxies. State this openly — it pre-empts the viva question.

## 4. ML libraries: scikit-learn first, XGBoost challenger (Context7-verified)

- **Docs checked:** `RandomForestRegressor` via `/websites/scikit-learn_stable` — `fit(X,y)`/`predict()`, multi-output, works at n≈100 (`make_regression(n_samples=100)` example). ESP32 Arduino core via `/espressif/arduino-esp32` — retained for appendix context only.
- **Why RandomForest is the baseline:** tabular, small-n tolerant (100–2,000 rows), no scaling, mixed features OK, `feature_importances_` gives a free report chart, zero install beyond sklearn, runs on any laptop.
- **Why XGBoost as challenger (not baseline):** often +1–3% on tabular data (bagging-RF vs sequential-boosting per IBM: https://www.ibm.com/think/topics/xgboost; API: https://xgboost.ai/about), but needs `pip install xgboost`, is more sensitive to noise/outliers and overfits small data more easily (GeeksforGeeks: https://www.geeksforgeeks.org/machine-learning/xgboost). Report framing: "RF baseline → XGB challenger → keep RF if within noise."
- **Suggested pipeline (all free, CPU-only):** `SimpleImputer → (RandomForest | HistGradientBoosting | XGBRegressor)`; `train_test_split` + k-fold CV; metrics R² + MAE (+ accuracy/F1 if maturity-stage classification: fresh/active/curing/ready); 1-line baselines (`DummyRegressor`, `LinearRegression`) so the RF/XGB lift is proven, not asserted.
- **What NOT to use:** deep learning (no data, no GPU, no need); cloud AutoML (kills "we built it"); sensor-fusion firmware (out of scope — software only).

## 5. Failure modes + contradiction findings (viva armor)

1. **Cheap NPK probes are conductivity meters in disguise** (Quora: urea+water raised all 3 N/P/K readings): https://www.quora.com/What-are-your-thoughts-about-NPK-Soil-Sensors-I-tried-testing-it-by-adding-water-and-urea-mixture-to-the-soil-and-the-other-nutrients-also-increased-instead-of-just-nitrogen — cited as *reason hardware was rejected*.
2. **CGIAR "Low-Cost Portable Soil Fertility Sensors: Myth or Reality?"** — field evaluation finds low-cost NPK unreliable vs lab: https://cgspace.cgiar.org/bitstreams/fe955214-2ee7-490a-9f63-1d5a7fa09f96/download
3. **SDSU Extension: cheap kits get pH ±1 but P/K inconsistent vs lab:** https://extension.sdstate.edu/are-cheap-home-garden-soil-test-kits-accurate
4. **"Compost ML" demos are usually thin:** IJNRD/IJERT student builds show dashboards, claim "smart," contain no dataset/model section — your report beats them by showing CSV + split + CV + R².
5. **XGBoost-is-always-better is false on small data:** boosting overfits small/noisy sets more readily than bagged RF — which is why RF stays the baseline (https://www.geeksforgeeks.org/machine-learning/xgboost).
6. **Accuracy-brag risk:** any 95%+ claim on ≤200 self-framed rows without CV is overfitting until proven otherwise — use k-fold and say so.

## 6. Recommended 2-month plan (4 people, ₹0, software-only)

- **Wk 1–2:** Pull Hafsa-Kibria + Kaggle Crop Recommendation + Crop-and-Soil; EDA notebook; Dummy → Linear → RandomForest baselines with train/test + CV.
- **Wk 3–4:** Maturity/quality-target engineering (day→stage bins; quality-score regression); XGBoost challenger; feature-importance + error analysis; Streamlit dashboard skeleton.
- **Wk 5–6:** Waste-side extension (food-waste regression or organic-vs-rest classification on Tier-B data) OR hyperparameter report; demo video; poster.
- **Wk 7–8:** Report write-up (report+analysis deliverable), limitations section (Sec 5), viva Q&A prep, reproducibility pass (requirements.txt, seeds, one-command rerun).
- **Roles:** data+EDA (1), ML baselines (1), ML challenger+eval (1), dashboard+report (1); rotate for viva coverage.

## 7. Queries executed
- tech (8): github smart compost ML / kaggle compost soil dataset / ESP32 compost monitoring / NPK Arduino accuracy / cheap NPK inaccurate / kaggle food-waste compost / github compost RF XGBoost notebook / XGBoost vs RF small data.
- web (3): smart compost bin India / compost ML demo critique / sklearn RF + sensor prices.
- contradiction (≥2): cheap-NPK-inaccurate + compost-ML-demo-critique (+ XGBoost-overfit caveat).
- Context7: scikit-learn `/websites/scikit-learn_stable` (RandomForestRegressor) + ESP32 `/espressif/arduino-esp32` (appendix only).

## 8. APPENDIX — Rejected hardware alternative (costs in INR, for report context)

*Why rejected: zero budget + 2-month timeline + NPK accuracy evidence (Sec 5) + team strength is Python/ML, not firmware.*

| Part | Approx INR | Note |
|---|---|---|
| ESP32 DevKit V1 | ₹450–650 | WiFi logging; proven DHT22 pattern in Arduino core docs |
| DHT22 (AM2302) | ₹250–450 | ±0.5 °C, ±2–5% RH; air-space only, drifts in condensing humidity |
| Capacitive soil moisture v1.2/v2.0 | ₹150–300 | Better than resistive (corrodes); needs wet/dry calibration |
| DS18B20 waterproof probe | ₹150–300 | Core pile temp (thermophilic 40–65 °C); DHT22 cannot do this |
| RS485-to-TTL module | ₹150–250 | Required for JXCT NPK probe |
| JXCT/clone RS485 NPK probe | ₹2,500–4,500 | "High precision" marketing; disputed (Sec 5) |
| DFRobot SEN0605 NPK | ₹5,000–8,000 | Better build; own wiki says "reference only, not professional-grade" |
| Enclosure, PSU, bin, jumpers | ₹300–500 | IP65 box essential — compost humidity kills bare boards |
| **Tier-1 bin total** | **₹1,500–2,500** | **Tier-2 with NPK: ₹4,000–7,000+** |

One-line report justification: *"A Tier-1 monitoring bin (₹1.5–2.5k) was costed and rejected: zero-budget constraint, plus low-cost NPK sensing lacks lab-grade validity (CGIAR; SDSU; EC cross-talk reports), so the project delivers its ML value on open datasets instead."*
