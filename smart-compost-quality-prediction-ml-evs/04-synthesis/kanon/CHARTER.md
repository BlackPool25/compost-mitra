# PROJECT CHARTER: Plant-Need-Driven Compost Recipe Recommender
EVS Student Software Project | Version 1.0, 30 Sep 2026

## 1. Purpose

Home gardeners mix kitchen waste by guesswork and sometimes hurt plants with unbalanced compost. Canteen food waste also goes to landfill though it could feed campus gardens. This project ships a zero budget Streamlit app in 6 weeks (plus 2 reserve weeks) where a gardener ticks plants and waste, then gets 3 ranked weekly recipes with predicted quality, per scrap impact, and diversion benefits. Work rests on literature grounded data and cross validated sklearn models, with limits stated openly. Demo runs offline in 60 seconds on a classroom laptop.

## 2. Measurable objectives

1. Publish ingredients.csv (25 rows) and plants.csv (15 rows) traced to Cornell, UNL G2222, and cited NPK sources by end of Wk 2.
2. Hit model gates by end of Wk 3: quality RF 5 fold CV R2 above 0.6 (spike reference 0.784) and maturity classifier beating majority baseline by 5pp or documented fallback to rules.
3. Deliver end to end tomato demo by end of Wk 4: 3 ranked recipes, nonzero LOO deltas, benefits math with cited factors.
4. Pass offline acceptance by end of Wk 5: cold load under 3 seconds with no internet, 60 second first use trial, demo video of 3 min or less.
5. Submit report plus viva pack by end of Wk 6: methods, CV honest results, limitations, prosecutor Q/A, USB static backup.

## 3. Success criteria (ship gate)

App runs offline and returns 3 distinct recipes for at least 5 test plant sets. CV numbers appear with synthetic data footnotes, never as field accuracy. Blender reproduces the Cornell 30:1 reference within ±2 and proportions sum to 1. Maturity kill bar resolves one way (ship RF or ship rules, no silence). Every displayed number traces to ingredients.csv or plants.csv. Report holds a limitations chapter plus canteen survey results. Evaluator sees the supplement disclaimer on screen ("compost builds soil; it doesn't replace fertilizer") and the P guardrail note on high P recipes.

## 4. Scope

IN: 25 ingredient DB, 15 plant DB, deterministic blender (C/N, NPK, moisture, pH), recipes.csv near 2,000 rows (seed 42), RF quality regressor plus Ridge baseline, 3 class maturity classifier with kill bar, need matching ranker with 3 options, leave one out impact panel through blender, benefits panel (kg, Rs, CO2), validation page, warnings engine, canteen survey chapter, report plus demo video.
OUT: hardware or sensors, lab grade NPK claims, exact days regression (killed after spike CV R2 0.47), deep learning or CNN vision, cloud AutoML, marketplace matcher, user accounts, direct application advice for meat/dairy/oil (blocked with warning text).
Constraints: Rs 0 budget, no physical bin, Python plus school ML skill, graded on report and analysis, 4 people, 8 week window.

## 5. Milestones

M1 (end Wk 2): data plus blender green. Ingredients and plants tables complete with citations; blender matches Cornell 30:1 within ±2; datacheck asserts live (NPK 0-10 percent, C/N 4-150, pH 3-10, proportions sum 1).
M2 (end Wk 3): model gate decided. RF CV R2 reported with gap; maturity verdict recorded (ship or fallback); D1 proxy cross check within ±30 percent or plant rows flagged.
M3 (end Wk 4): recipe demo live. Tomato plus rose plus spinach path works; LOO deltas nonzero; canteen mix runs through blender plus model as sanity check.

## 6. Roles

P1 Data lead owns ingredients.csv, plants.csv, and the canteen survey; signs data quality. P2 ML lead owns train.py, CV protocol, and the kill bar verdict; signs metrics.json. P3 App lead owns blender.py, optimizer, impact, benefits, and the offline Streamlit build; signs demo readiness. P4 QA and report lead owns test log, timed trials, video, report draft, and viva Q/A bank; signs completeness. Rotation is expected for survey shifts and video duty, but gate ownership above doesn't rotate. EVS evaluator acts as sponsor and acceptor at viva.

## 7. Budget and resources

Cash budget is Rs 0. Laptops are student owned, hosting is localhost, libraries are open source (Streamlit, scikit-learn, pandas), data is open tables plus a borrowed kitchen scale. Time budget is roughly 6 hours per person per week for 6 weeks. Contingency is Wk 7-8 reserve with no new features allowed.

## 8. Risks summary (detail in REGISTERS.md)

Synthetic validity challenge at viva, excess P harm from a bad recipe, offline demo failure on the viva laptop, plant DB band errors vs D1 centroids, and scope creep into hardware or CNN work. Each risk carries an owner and a tested mitigation (proxy validation, P caps, frozen offline build with USB backup, ±30 percent cross check gate, explicit OUT list).

## 9. Approval

This charter authorizes Wk 1-2 work to start and freezes IN/OUT until M2. Changes to scope need all four signatures plus a dated note.

| Name | Role | Signature | Date |
|------|------|-----------|------|
| P1 | Data lead | __________ | ____ |
| P2 | ML lead | __________ | ____ |
| P3 | App lead | __________ | ____ |
| P4 | QA/report lead | __________ | ____ |
| EVS evaluator | Sponsor/acceptor | __________ | ____ |
