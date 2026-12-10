# Source Table (Merged, Deduped): Smart Compost Quality Prediction using ML

**Merged from:** source-table-academic.md (26 rows) + source-table-industry.md (21 rows) = 47 rows → **1 exact-URL duplicate removed** (CGIAR low-cost sensor report, academic #16 = industry #14) → **46 unique sources.**
**Date:** 2026-09-30 merged | **Rule:** no invented sources; every URL came from live reviewer search.
**Levels:** L1 systematic review · L2 peer-reviewed journal · L3 conference/preprint/low-tier journal/thesis · L4 credible report/standard/dataset · L5 vendor/community (low authority, use flagged).

## A. Peer-reviewed + reviews + standards (academic backbone)

| # | Source | URL | Type / Level | Key claim | Limitation |
|---|---|---|---|---|---|
| A1 | Wan et al. 2022 — ML framework for intelligent compost-maturity prediction (Bioresource Technol., 82 cites) | https://www.sciencedirect.com/science/article/abs/pii/S0960852422014407 | Journal / L2 | ML predicts maturity + enables automated regulation | Lab/pilot scale; data not public; feedstock-specific maturity |
| A2 | Shi et al. 2025 — ML prediction of maturity & key params, manure composting (39 cites) | https://www.sciencedirect.com/science/article/abs/pii/S0960852424017280 | Journal / L2 | 6 models; tree ensembles (RF/ET/XGBoost/GBDT) best | Manure only; small-n; needs recalibration |
| A3 | Li & Xue — green-waste maturity, GI + T-value, 4 models | https://www.semanticscholar.org/paper/Prediction-of-composting-maturity-and-of-critical-Li-Xue/12552a00d78a9f644ff2407ef325d46f341ba1b5 | Journal / L2 | GI and T-value predictable from process vars | Green-waste only; GI threshold not universal |
| A4 | Livestock manure maturity, 5 feature scenarios (Appl. Sci. 2025) | https://www.mdpi.com/2076-3417/16/19/9560 | Journal / L2 | Composite score predictable even with reduced features | Temp/moisture-only scenario weakest |
| A5 | Karimi et al. 2026 — 8 classifiers incl. RF/LogReg (Agronomy) | https://www.mdpi.com/2077-0472/16/8/834 | Journal / L2 | RF/LogReg benchmarked for maturity | Very recent; replication pending |
| A6 | Fluorescence + ML maturity (SSRN 2025) | https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7315738 | Preprint / L3 | 3D spectra + ML predicts maturity | Lab fluorometer required — EXCLUDED from replication |
| A7 | Integrated ML for C/N & maturity, ROSW, XGBoost–RF stack (SSRN) | https://papers.ssrn.com/sol3/Delivery.cfm/381ad3e0-cb61-458d-8536-0f64436831f0-MECA.pdf?abstractid=5280841&mirid=1 | Preprint / L3 | Stack predicts C, N, maturity | Preprint; ROSW only; no public data |
| A8 | Mi et al. 2026 — N-loss prediction, 307 samples, AdaBoost (J. Integr. Agric.) | https://www.sciopen.com/article/10.1016/j.jia.2025.09.002 | Journal / L2 | AdaBoost R² ~0.9-class for N loss | Still small-n; N-loss ≠ N-content |
| A9 | npj Mater. Sustain. 2024 — critical review, ML for organic-waste treatment | https://www.nature.com/articles/s44296-024-00009-9 | Review / L1 | RF best in kitchen-waste benchmark AND RF overfit losing to least-squares (R² 0.89) on small compost-energy data | Core contradiction source |
| A10 | Cvetnić et al. 2024 — multivariate/PLR compost properties (PMC) | https://pmc.ncbi.nlm.nih.gov/articles/PMC10967755 | Journal / L2 | PLR describes/predicts properties through process | Linear assumptions; baseline framing |
| A11 | Image-based physicochemical prediction (Waste Manag. 2026) | https://www.sciencedirect.com/science/article/pii/S0956053X26004393 | Journal / L2 | Photos + segmentation + ML predict properties non-destructively | Single-lab imaging; generalization unproven |
| A12 | Xue et al. 2019 — CNN agri-waste maturity (84 cites) | https://pubmed.ncbi.nlm.nih.gov/31302465 | Journal / L2 | CNN "state of the art" maturity | Controlled images; surface-vs-internal gap |
| A13 | Sangeetha et al. 2023 — Faster R-CNN maturity (Amrita, India, 34 cites) | https://www.sciencedirect.com/science/article/abs/pii/S2214785323001645 | Journal / L2 | Multi-level image features assess stage | GPU + labeled stages; transfer-learning only for students |
| A14 | Compost-image CNN ~98–99% per feedstock (Plant Nutr. Fert. Sci.) | https://www.plantnutrifert.org/en/article/doi/10.11674/zwyf.18477 | Journal / L2 | 3-conv/3-pool/2-FC ≈98.7% across 4 feedstocks | Narrow domain; lighting/feedstock locked |
| A15 | Schwamback et al. 2023 — low-cost soil-moisture sensors (PMC, 77 cites) | https://pmc.ncbi.nlm.nih.gov/articles/PMC10007478 | Journal / L2 | Cost–accuracy trade-off quantified | Moisture only; soil ≠ compost matrix |
| A16 | IJERT — Arduino Uno smart composting over 5G/IoT | https://www.ijert.org/design-and-implementation-of-a-smart-composting-system-using-iot-over-5g-enabled-network-infrastructure-ijertv15is052462 | Low-tier journal / L3 | Hourly control table; pump/fan automation 35–48% moisture | Weak review; demo numbers, not science |
| A17 | Compost Master — Web-IoT household monitoring + crop rec (ResearchGate 2025) | https://www.researchgate.net/publication/403865794_Compost_Master_A_Web-Based_IoT_System_for_Real-Time_Household_Compost_Monitoring_and_Crop_Recommendation | Conf./preprint / L3 | Temp/moisture/methane/NPK + recommendation | Full text gated; unverified |
| A18 | IoT food-waste compost monitoring (ResearchersLinks) | https://researcherslinks.com/current-issues/Development-of-an-IoT-Based-Monitoring-System/14/1/12550/html | Journal / L3 | Real-time moisture+temp validated | Single deployment; no ML |
| A19 | CAS Insights — compost ML roundup | https://www.cas.org/resources/cas-insights/composting | Report / L4 | Maturity forecasting, anomaly detection, digital twins as field direction | Vendor-adjacent; no methods |
| A20 | OSU Extension EM-9217 — interpreting compost analyses | https://extension.oregonstate.edu/catalog/em-9217-interpreting-compost-analyses | Standard / L4 | Maturity = suitability for use; salts note | US-centric; adapt to Indian feedstocks |
| A21 | USCC Maturity Index (Buchanan & Brinton 2001) | https://woodsend.com/wp-content/uploads/2019/09/Compost-Maturity-Index_CA-Compost-Quality-Council_Buchanan_Brinton_2001.pdf | Standard / L4 | C/N > 25 immature; stability + maturity tests | Old; GI thresholds debated |

## B. Sensor-evidence core (shared by both angles — deduped)

| # | Source | URL | Type / Level | Key claim |
|---|---|---|---|---|
| B1 | CGIAR — Low-cost portable soil fertility sensors evaluation [DUPLICATE REMOVED: was academic #16 + industry #14] | https://cgspace.cgiar.org/bitstreams/fe955214-2ee7-490a-9f63-1d5a7fa09f96/download | Report / L4 | K adj-R² .40–.54, P marginal ~.47, N FAILED (.052); moisture confounds |
| B2 | Niubol — NPK sensor principle & limitations | https://www.niubol.com/Product-knowledge/Soil-NPK-Sensors-Principle.html | Vendor tech note / L5 | EC-inference; moisture/salinity/temp confound; don't expect lab match |
| B3 | Hondetech — NPK sensor types: hype vs hope | https://www.hondetechco.com/news/types-of-soil-npk-sensors-sorting-out-the-hype-from-the-hope | Vendor analysis / L5 | Optical/EC inconsistent across textures |
| B4 | SDSU Extension — cheap soil-kit accuracy | https://extension.sdstate.edu/are-cheap-home-garden-soil-test-kits-accurate | Extension / L4 | pH ±1 ok; P/K inconsistent vs lab |
| B5 | Quora NPK cross-talk report (urea raised N+P+K) | https://www.quora.com/What-are-your-thoughts-about-NPK-Soil-Sensors-I-tried-testing-it-by-adding-water-and-urea-mixture-to-the-soil-and-the-other-nutrients-also-increased-instead-of-just-nitrogen | Community / L5 | Bulk-EC response, not ions |
| B6 | Arduino Forum — RS485 config + Y=AX+B calibration pain (lab N306/P1130/K1637) | https://forum.arduino.cc/t/yet-another-rs485-soil-sensor-thread-question-about-configuration/1199254 | Forum / L5 | Calibration painful without lab |
| B7 | EEVblog — Chinese RS485 NPK thread | https://www.eevblog.com/forum/dodgy-technology/chinese-rs485-npk-soil-sensor | Forum / L5 | ~2% only on legit selective-ion units |

## C. Builds, tutorials, datasets, docs, prices (industry angle)

| # | Source | URL | Type | What it proves |
|---|---|---|---|---|
| C1 | Smart Compost System using IoT (IJNRD 2024, ALIET/JNTUK) | https://www.ijnrd.org/papers/IJNRD2405289.pdf | Student paper | Indian compost-IoT baseline, no ML |
| C2 | Smart Compost Guardian (IJERT) | https://www.ijert.org/smart-compost-guardian-an-iot-based-real-time-compost-monitoring-and-alert-system | Student project | DHT11+RPi monitoring+alerts, no ML |
| C3 | DIY Smart Composting Arduino (Chitti 2026) | https://blog.chitti.app/diy-smart-composting-system-arduino-project | Tutorial | Arduino monitor pattern |
| C4 | Robust compost monitoring (HA community) | https://community.home-assistant.io/t/robust-compost-monitoring-hardware-that-isnt-bluetooth/601181 | Forum build | ESP32+DS18B20 reliability issues in compost |
| C5 | IIIT-B smart compost prototype (The Hindu) | https://www.thehindu.com/news/cities/bangalore/iiit-bangalore-develops-smart-compost-monitoring-solution/article69039824.ece | News | Closest Indian real prototype |
| C6 | Plant Monitor ESP32+DHT22+Blynk (Instructables) | https://www.instructables.com/Plant-Monitor-Using-ESP32-Thing-and-Blynk | Tutorial | Reusable ESP32+DHT22+moisture+Blynk stack |
| C7 | ESP32 DHT11/DHT22 Arduino IDE (RNT) | https://randomnerdtutorials.com/esp32-dht11-dht22-temperature-humidity-sensor-arduino-ide/feed | Tutorial | DHT22 bring-up reference |
| C8 | How2Electronics — JXCT NPK + Arduino wiring/code | https://how2electronics.com/measure-soil-nutrient-using-arduino-soil-npk-sensor | Tutorial | Canonical JXCT RS485 wiring |
| C9 | Zbotic Arduino NPK guide | https://zbotic.in/arduino-soil-npk-sensor-measure-fertilizer-levels-in-soil | Vendor tutorial | ±2% FS = repeatability; trend framing |
| C10 | DFRobot SEN0605 wiki | https://wiki.dfrobot.com/sen0605 | Vendor wiki | "Reference only, not professional-grade" |
| C11 | Crop and Soil Dataset (Kaggle) | https://www.kaggle.com/datasets/shankarpriya2913/crop-and-soil-dataset | Dataset | Proxy NPK+pH+moisture+organic rows |
| C12 | Crop Recommendation Dataset ~2,200 rows (Kaggle) | https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset | Dataset | Best-documented warm-start set |
| C13 | Crop Yield + Soil + Weather India 1997–2020 (Kaggle) | https://www.kaggle.com/datasets/anshumish/crop-yield-data-with-soil-and-weather-dataset | Dataset | India-framing slide data |
| C14 | Soil moisture/temp/nutritions (Kaggle, toy) | https://www.kaggle.com/datasets/r3trovision/soil-moisture-temp-and-nutritions | Dataset | Pipeline smoke test only |
| C15 | Hafsa-Kibria Compost-Dataset (GitHub, env+gas) | https://github.com/hafsa-kibria/Compost-Dataset | Dataset / L4 | Only public compost-specific ML set; small, unverified |
| C16 | Kaggle smart-farming sensor data, 500 farms incl. India | https://www.kaggle.com/datasets/atharvasoundankar/smart-farming-sensor-data-for-yield-prediction | Dataset / L4 | Adjacent IoT practice data, NOT compost |
| C17 | scikit-learn docs via Context7 (`/websites/scikit-learn_stable`) | official docs (queried, not URL-banked) | Docs | RF fit/predict, multi-output, n=100 works; SimpleImputer+RF pipeline |
| C18 | Arduino-ESP32 docs via Context7 (`/espressif/arduino-esp32`) | official docs (queried, not URL-banked) | Docs | DHT22 read + WiFi/NTP logging patterns |

**Price anchors (retail approx INR, Sep 2026 ±20%, context only under zero-budget scope):** ESP32 450–650 · DHT22 250–450 · capacitive moisture 150–300 · DS18B20 150–300 · RS485-TTL 150–250 · JXCT NPK clone 2,500–4,500 · SEN0605 5,000–8,000.
