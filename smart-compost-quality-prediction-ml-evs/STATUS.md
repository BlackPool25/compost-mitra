# Research Status: Smart Compost Quality Prediction (EVS, software-only)

**Status:** Phase 1 ✅ Complete | **Confidence:** Moderate 70–85% (L2–L3, survived falsification)
**Last Activity:** 2026-09-30 | **Scope:** zero-budget, software-only, no bin, Python+ML, report+analysis demo

## Phase Summary
| Phase | Status | Output |
|-------|--------|--------|
| 1. Literature Review | ✅ Complete | 7 files: 2 angle reviews + 2 angle tables + merged review + merged table + 3-contradiction map |
| 2. Hypothesis Formation | 🔜 Next | 3–5 falsifiable hypotheses from contradictions |
| 3. Evidence Gathering | 🔜 Queued | confirmation vs falsification |
| 4. Synthesis | 🔜 Queued | findings + project recommendations |

## Key findings so far
- No public compost time-series dataset with lab labels → proxy/synthetic data strategy (70–85%, L2–L3).
- RF/XGBoost win on tabular compost data but overfit at student n≈30–200 → Ridge + shallow trees + k-fold CV, report CV scores (70–85%, L1 contradiction case).
- Cheap NPK probes are EC proxies (N adj-R² ≈ 0.05) → software-only scope dodges this; predict from data, never claim lab NPK.
- User direction locked: plant-need-driven compost recipe recommender (per-plant NPK/pH needs → waste-mix recipe + impact breakdown).

## Quick Links
- [Literature review](01-background/literature-review.md)
- [Source table](01-background/source-table.md)
- [Contradictions map](01-background/contradictions-map.md)
