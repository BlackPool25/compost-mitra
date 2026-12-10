# Source Table — Industry / Practical (Smart Compost ML)

Every row = live search hit. No invented links. Accessed 2026-09-30.
Scope update: software-only weighting; hardware rows retained as rejected-alternative context.

## Software-first: compost/soil/waste datasets + notebook projects
| # | Title | Type | URL | What it proves |
|---|---|---|---|---|
| 1 | hafsa-kibria/Compost-Dataset (GitHub) | Open compost dataset (Day + env + gas emissions) | https://github.com/hafsa-kibria/Compost-Dataset | Only purpose-built compost-maturity tabular data found — Tier-A dataset |
| 2 | Crop Recommendation Dataset (Kaggle) | ~2,200 rows NPK+temp+humidity+pH+rainfall | https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset | Clean warm-start / methodology comparison |
| 3 | Crop and Soil Dataset (Kaggle) | NPK+pH+moisture+organic | https://www.kaggle.com/datasets/shankarpriya2913/crop-and-soil-dataset | Closest "quality from soil features" proxy |
| 4 | Crop Yield + Soil + Weather India 1997–2020 (Kaggle) | State NPK/pH + yields + weather | https://www.kaggle.com/datasets/anshumish/crop-yield-data-with-soil-and-weather-dataset | India-framing data |
| 5 | Messy Food Waste Prediction (Kaggle competition) | Food-waste kg regression; hosts suggest RF/XGBoost | https://kaggle.com/competitions/messy-food-waste-prediction-dataset | Regression framing precedent |
| 6 | Waste Classification 30k+ images (Kaggle) | Hazardous/Non-Recyclable/Organic/Recyclable | https://www.kaggle.com/datasets/phenomsg/waste-classification | Optional waste-side extension |
| 7 | Recyclable & Household Waste incl. Organic (Kaggle) | Food waste / eggshells / grounds categories | https://www.kaggle.com/datasets/alistairking/recyclable-and-household-waste-classification | Compost feedstock framing |
| 8 | Garbage Classification 6-class (Kaggle) | cardboard/glass/metal/paper/plastic/trash | https://www.kaggle.com/datasets/asdasdasasdas/garbage-classification | Waste-ML related work |
| 9 | sau240/Crop-prediction (GitHub) | Soil+rain+pH+temp+humidity → crop | https://github.com/sau240/Crop-prediction | Notebook-project pattern to imitate |
| 10 | Crop-yield RF/GBM regression repos (GitHub topics) | RF/GBM/DT/SVR agri regression | https://github.com/topics/crop-yield-prediction | Tabular-ML precedent stack |
| 11 | Biomass 9-model RF+XGBoost framework (GitHub topics) | 4-layer validation pattern | https://github.com/topics/biomass-prediction | Validation rigor to copy |
| 12 | Soil moisture/temp/nutritions (Kaggle) | Small toy set | https://www.kaggle.com/datasets/r3trovision/soil-moisture-temp-and-nutritions | Smoke-test only |

## Monitoring-only student builds (prove the gap: no ML)
| # | Title | URL | Note |
|---|---|---|---|
| 13 | Smart Compost System using IoT (IJNRD 2024) | https://www.ijnrd.org/papers/IJNRD2405289.pdf | Monitoring concept, no model |
| 14 | Smart Compost Guardian (IJERT) | https://www.ijert.org/smart-compost-guardian-an-iot-based-real-time-compost-monitoring-and-alert-system | DHT11+RPi alerts, no model |
| 15 | DIY Smart Composting Arduino (Chitti 2026) | https://blog.chitti.app/diy-smart-composting-system-arduino-project | Tutorial, no model |
| 16 | IIIT-B smart compost prototype (The Hindu) | https://www.thehindu.com/news/cities/bangalore/iiit-bangalore-develops-smart-compost-monitoring-solution/article69039824.ece | Closest Indian prototype, monitoring |

## NPK/hardware evidence (rejected-alternative context)
| # | Title | Stance | URL |
|---|---|---|---|
| 17 | How2Electronics JXCT NPK + Arduino | How-to | https://how2electronics.com/measure-soil-nutrient-using-arduino-soil-npk-sensor |
| 18 | Zbotic Arduino NPK guide | Neutral (±2% FS, trend use) | https://zbotic.in/arduino-soil-npk-sensor-measure-fertilizer-levels-in-soil |
| 19 | DFRobot SEN0605 wiki | Vendor-honest ("reference only") | https://wiki.dfrobot.com/sen0605 |
| 20 | Arduino Forum RS485 calibration pain | Con | https://forum.arduino.cc/t/yet-another-rs485-soil-sensor-thread-question-about-configuration/1199254 |
| 21 | EEVblog Chinese RS485 NPK thread | Skeptic | https://www.eevblog.com/forum/dodgy-technology/chinese-rs485-npk-soil-sensor |
| 22 | Quora NPK EC cross-talk report | Con | https://www.quora.com/What-are-your-thoughts-about-NPK-Soil-Sensors-I-tried-testing-it-by-adding-water-and-urea-mixture-to-the-soil-and-the-other-nutrients-also-increased-instead-of-just-nitrogen |
| 23 | CGIAR low-cost NPK myth-or-reality | Con | https://cgspace.cgiar.org/bitstreams/fe955214-2ee7-490a-9f63-1d5a7fa09f96/download |
| 24 | SDSU cheap soil kits accuracy | Con | https://extension.sdstate.edu/are-cheap-home-garden-soil-test-kits-accurate |
| 25 | ESP32 plant monitor + Blynk (Instructables) | Pattern (rejected) | https://www.instructables.com/Plant-Monitor-Using-ESP32-Thing-and-Blynk |
| 26 | RNT ESP32 + DHT guide | Reference (rejected) | https://randomnerdtutorials.com/esp32-dht11-dht22-temperature-humidity-sensor-arduino-ide/feed |

## Library docs (Context7) + ML references
| # | Item | Query / use | ID / URL |
|---|---|---|---|
| 27 | scikit-learn RandomForestRegressor | tabular regression small-n usage | /websites/scikit-learn_stable |
| 28 | Arduino-ESP32 core (appendix only) | DHT22/WiFi logging pattern | /espressif/arduino-esp32 |
| 29 | IBM: What is XGBoost (RF-bagging vs boosting) | challenger justification | https://www.ibm.com/think/topics/xgboost |
| 30 | XGBoost official about | library validity | https://xgboost.ai/about |
| 31 | GeeksforGeeks XGBoost (overfit/small-data caveat) | why RF stays baseline | https://www.geeksforgeeks.org/machine-learning/xgboost |

## Rejected-hardware price anchors (INR, retail approx)
ESP32 450–650 / DHT22 250–450 / capacitive moisture 150–300 / DS18B20 150–300 / RS485-TTL 150–250 / JXCT NPK 2,500–4,500 / SEN0605 5,000–8,000 / enclosure+PSU+bin 300–500. Tier-1 bin ₹1,500–2,500; with NPK ₹4,000–7,000+.

## Queries executed (tech 8, web 3, contradiction ≥2)
- tech: github smart compost ML / kaggle compost soil dataset / ESP32 compost monitoring / NPK Arduino accuracy / cheap NPK inaccurate / kaggle food-waste compost / github compost RF-XGBoost notebook / XGBoost-vs-RF small data
- web: smart compost bin India / compost ML demo critique / sklearn RF + sensor prices
- contradiction: cheap-NPK-inaccurate + compost-ML-demo-thin + XGBoost-overfit caveat
