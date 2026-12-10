# Follow-up: Plant-Driven Recipe Gap — datasets, compost uses, plant needs, user needs

**Date:** 2026-09-30 | **Parent:** smart-compost-quality-prediction-ml-evs Phase 1
**Question:** use cases + datasets + where compost is used + plant/recipe needs + bridging dataset

## Datasets found (no compost-recipe↔plant-need paired dataset exists — gap confirmed)
| # | Dataset | Rows/features | Link |
|---|---------|---------------|------|
| D1 | Crop Recommendation (atharvaingle) | ~2,200 rows; N,P,K,temp,humidity,pH,rainfall; 22 crops | kaggle.com/datasets/atharvaingle/crop-recommendation-dataset |
| D2 | Crop and Soil Dataset (shankarpriya2913) | N,P,K,pH,moisture,organic matter; +N/P/K role notes | kaggle.com/datasets/shankarpriya2913/crop-and-soil-dataset |
| D3 | Fertilizer Recommendation (nishchalchandel) | soil+env → fertilizer; RF-ready beginner set | kaggle.com/datasets/nishchalchandel/fertilizer-recommendation |
| D4 | Crop Recommender w/ Soil Nutrients (manikantasanjayv) | India soil-nutrient DB values | kaggle.com/datasets/manikantasanjayv/crop-recommender-dataset-with-soil-nutrients |
| D5 | Crop Yield India 1997–2020 (anshumish) | state soil NPK/pH + weather + yield | kaggle.com/datasets/anshumish/crop-yield-data-with-soil-and-weather-dataset |
| D6 | Soil moisture/temp/nutritions (r3trovision) | tiny; pipeline smoke-test only | kaggle.com/datasets/r3trovision/soil-moisture-temp-and-nutritions |
| D7 | Islamabad NPK+weather (Nature Sci Rep 2025) | N,K,P + temp + rainfall → crop | nature.com/articles/s41598-025-88676-z |
| D8 | Dey 2024 Heliyon (214 cites) | NPK + pH + temp/rain/humidity, 10 agri + 10 horti crops | sciencedirect.com/science/article/pii/S2405844024011435 |
| D9 | Hafsa-Kibria Compost-Dataset (GitHub) | rare compost-specific: gas + env features | github (see industry review) |
| D10 | Literature C/N tables (Cornell, UNL Nebraska G2222) | per-material C/N: coffee 20:1, veg 12–20:1, fruit 35:1, grass 12–25:1, banana peel ~30 | compost.css.cornell.edu/chemistry.html; extensionpubs.unl.edu/publication/g2222 |
| D11 | Permies NPK values list | per-material N-P-K (coffee 2.0/0.36/0.67 etc.) | permies.com/t/25816/composting/Values |

## Where compost is used (EPA + RHS + NC State + India)
Agriculture, horticulture, landscaping, home gardening, topsoil/sod, roadside/construction,
wetlands, remediation, sports fields/golf, erosion control, green infra, mushroom/spent-mushroom
compost (disease suppression), potting/seed compost (coir/bark/sand mixes), India: tea plantations
(Howard Indore legacy), urban terrace gardens, municipal compost plants, campus canteens.

## Plant need families
Leafy (N-heavy) / fruiting (P+K, cut N at fruit-set or leaves-only tomatoes) / root (P+K, low N) /
flowering ornamental (P+K) / herbs (lean) / succulents (lean+gritty) / legumes (fix own N, want P) /
stage shift veg-N → bloom-P/K / pH 6.0–7.0 typical, acidic exceptions (blueberry).
Key ingredients: coffee grounds = green not brown (N 2.0, C/N 20:1); banana peel C/N ~30, K real but
hyped (debunked); eggshell = Ca + pH up; citrus/onion = acidic, sparing; browns = leaves/paper (carbon).

## User personas → needs
Beginner (tell-me-what-to-do, 3 taps) / terrace gardener (pot-scale grams, stage feeding) /
eco-family (waste diverted ₹ saved CO₂) / teacher-canteen (class data + policy brief).
Needs: personalization, simplicity, trust (show why), low effort, visible results.

## Bridge = 3-table schema (ingredients × plants × recipes) — see chat answer.
