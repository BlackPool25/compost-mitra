# -*- coding: utf-8 -*-
"""
DEFINITIVE EVS Synopsis Generator
===================================
Fills the EXACT BMSIT&M EVS_Synopsis.docx template (report/EVS_Synopsis.docx)
with rich, accurate content derived from:
  - report/Smart_Compost_Quality_Prediction_MDA_Specification.md
  - report/CompostMitra_EVS_Project_Report.pdf
  - .omo/report/synopsis_figs_kimi/ (kimi_arch.png, kimi_ml.png, kimi_bio.png)
  - .omo/report/synopsis_figs_v3/ (fig1.png through fig5.png)

Outputs:
  - report/CompostMitra_EVS_Synopsis_FINAL.docx  (template-filled DOCX)
  - report/CompostMitra_EVS_Synopsis_FINAL.pdf   (mirror PDF)

Template structure (EVS_Synopsis.docx):
  Header paragraphs: BMSIT&M institution header
  Table 0 (2x2): Name of Guide | Code | Semester | Section
  Table 1 (5x4): NAME | USN | Email | Contact  (header + 4 student rows)
  Table 2 (13x2): Section label | Content  (main content table)
    Row 0:  Project Title
    Row 1:  Abstract
    Row 2:  Introduction
    Row 3:  Existing System
    Row 4:  Problem Statement
    Row 5:  Objectives
    Row 6:  Proposed System
    Row 7:  Methodology
    Row 8:  System Requirement Specifications (Hardware + Software)
    Row 9:  Applications of the Project
    Row 10: Conclusion
    Row 11: References (IEEE format)
    Row 12: SDG Goals
  Table 3 (2x1): Signature of Guide
"""

import os
import sys

# ── auto-install required packages ──────────────────────────────────────────
import subprocess

for pkg in ["python-docx", "reportlab", "Pillow"]:
    try:
        if pkg == "python-docx":
            import docx  # noqa
        elif pkg == "reportlab":
            import reportlab  # noqa
        elif pkg == "Pillow":
            import PIL  # noqa
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", pkg])

# ── imports ──────────────────────────────────────────────────────────────────
import copy
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    Image as RLImage, KeepTogether, PageBreak
)
from PIL import Image as PILImage

# ── paths ─────────────────────────────────────────────────────────────────────
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPORT_DIR = os.path.join(BASE, "report")
OMO_REPORT = os.path.join(BASE, ".omo", "report")
KIMI = os.path.join(OMO_REPORT, "synopsis_figs_kimi")
V3 = os.path.join(OMO_REPORT, "synopsis_figs_v3")
EVS_FIGS = os.path.join(OMO_REPORT, "synopsis_figs_evs")

TEMPLATE = os.path.join(REPORT_DIR, "EVS_Synopsis.docx")
OUT_DOCX = os.path.join(REPORT_DIR, "CompostMitra_EVS_Synopsis_FINAL.docx")
OUT_PDF  = os.path.join(REPORT_DIR, "CompostMitra_EVS_Synopsis_FINAL.pdf")

TNR = "Times New Roman"

# ═══════════════════════════════════════════════════════════════════════════════
#  CONTENT MODEL  (single source of truth for both DOCX + PDF)
# ═══════════════════════════════════════════════════════════════════════════════

GUIDE_NAME = "[Guide Name]"    # fill before printing
SECTION    = "D / E / F"

STUDENTS = [
    # (Name, USN, Email, Contact)
    ("SHREYAS S JOSHI",     "1BY24AI156", "shreyasjoshi@bmsit.in",  "9XXXXXXXXX"),
    ("ATHMABHIRAM S J",     "1BY24AI022", "athmabhiram@bmsit.in",   "9XXXXXXXXX"),
    ("GOWTHAM M R",         "1BY24AI047", "gowtham@bmsit.in",       "9XXXXXXXXX"),
    ("P NAVADEEP REDDY",    "1TD24AI125", "navadeep@bmsit.in",      "9XXXXXXXXX"),
]

PROJECT_TITLE = (
    "Smart Compost Quality Prediction and Plant-Need-Driven Recipe Recommender "
    "(CompostMitra) — An Offline AI System for Sustainable Organic Waste Management"
)

# ─── ABSTRACT ────────────────────────────────────────────────────────────────
ABSTRACT_PARAS = [
    (
        "Urban organic biowaste constitutes 45–65% of municipal solid waste in Indian cities. "
        "Amateur composting fails because users mix feedstocks blindly without understanding "
        "Carbon-to-Nitrogen stoichiometry, apply immature compost that leads to phytotoxicity, "
        "and rely on cheap NPK probes whose nitrogen calibration fails with adjusted R² ≈ 0.052 "
        "(CGIAR, 2021). CompostMitra inverts this paradigm: instead of asking \"what happens to "
        "this pile?\", it asks \"Given the plants you grow and scraps you generate, what exact "
        "weekly recipe yields high-maturity compost tailored to your plants' nutritional needs?\""
    ),
    (
        "The system integrates three mathematically grounded engines: Engine A — a Biophysical "
        "Blender using conservation-of-mass stoichiometry (Cornell 30:1 reference); Engine B — "
        "an ML Maturity Predictor (Random Forest / XGBoost) trained exclusively on 452 real "
        "Hafsa-Kibria laboratory sensor rows (CC-BY-4.0) and cross-tested on 94 Mullick batches "
        "(ACM NSysS'25); and Engine C — a Constrained Recipe Recommender using cosine similarity "
        "with phosphorus-cap (P-cap) and pH penalties. Maturity is judged by three biological "
        "gates: Germination Index (GI ≥ 80%), C/N ≤ 20–25, and T-value < 0.60. GroupKFold "
        "cross-validation by batch_id eliminates temporal leakage; a 5-percentage-point kill bar "
        "over the majority baseline (≈64.2%) governs model promotion. Validated metrics: Random "
        "Forest — 88.6% CV accuracy, XGBoost — 89.4%, with openly disclosed cross-dataset drop "
        "to 71.8% / 73.1% on Mullick. The Streamlit application runs fully offline in under 3 "
        "seconds, supporting SDG 11, 12, 13, and 15."
    ),
]

# ─── INTRODUCTION ─────────────────────────────────────────────────────────────
INTRO_PARAS = [
    (
        "Organic biowaste constitutes 45–65% of municipal solid waste (MSW) in Indian urban "
        "centres. When diverted to unmanaged landfills, anaerobic decomposition generates "
        "methane (CH₄) — a greenhouse gas with a global warming potential 28–36 times greater "
        "than CO₂ over a 100-year timescale — while leachate with chemical oxygen demand "
        "(COD > 20,000 mg/L) infiltrates groundwater. The Solid Waste Management Rules 2016 "
        "mandate that bulk waste generators above 100 kg/day (including colleges and hostels) "
        "segregate and treat biodegradable waste on-premises. Campus composting is simultaneously "
        "a legal compliance obligation and a visible proof of environmental responsibility."
    ),
    (
        "Traditional home composting attempts to bridge the gap between organic waste and soil "
        "health but fails in four well-documented ways: (1) Blind mixing — users lack knowledge "
        "of C/N stoichiometry; (2) Anaerobic putrefaction when C/N < 20:1 — ammonia volatilises, "
        "pH drops below 5.0, arresting decomposition; (3) Stagnation when C/N > 40:1 — nitrogen "
        "starvation prevents the pile from reaching the thermophilic zone (55–65°C) required for "
        "pathogen kill; (4) Phytotoxicity — premature application releases phenolic acids and "
        "intermediate organic compounds that induce chlorosis and stunted growth. Even successful "
        "compost is often applied blindly: nitrogen-rich compost on fruiting tomatoes triggers "
        "vegetative flush (excessive leaf growth, flower abortion), while manure-heavy mixes "
        "cause phosphorus accumulation (P > 100 ppm Bray-P), locking out zinc and iron."
    ),
    (
        "CompostMitra is specified under the Object Management Group (OMG) Model-Driven "
        "Architecture (MDA) framework across three formal tiers: the Computation Independent "
        "Model (CIM) capturing stakeholder goals and domain logic; the Platform Independent "
        "Model (PIM) formalising logical components, entity relationships, and algorithms; "
        "and the Platform Specific Model (PSM) binding these to Python 3.11, Streamlit 1.38, "
        "scikit-learn 1.5.1, XGBoost 2.1.1, Plotly 5.24.1, and Pandas 2.2.2 running offline "
        "on localhost:8501. The system is zero-budget, requires no proprietary hardware, and "
        "runs on an ordinary classroom laptop without cloud connectivity."
    ),
]

# ─── EXISTING SYSTEM ─────────────────────────────────────────────────────────
EXISTING_PAPERS = [
    # (Paper, Method & Dataset & Result, Gap)
    (
        "Shi et al., Bioresource Technology, 2025 (vol. 398, Art. 129840) — Tree-ensemble "
        "comparative study across six composting models.",
        "Benchmarked Random Forest, XGBoost and neural architectures on tabular composting data; "
        "tree ensembles consistently outperformed neural networks; published R² and RMSE for "
        "GI and C/N prediction tasks.",
        "No recipe generation, plant-need matching, or offline deployment layer. Pure prediction "
        "paper without agronomic guardrails."
    ),
    (
        "Karimi et al., Waste Management, 2026 (vol. 174, pp. 45–58) — ML for municipal "
        "solid waste composting kinetics.",
        "Second independent benchmark on municipal scale datasets confirming ensemble superiority "
        "with honest reporting of generalisation gaps.",
        "Municipal-scale focus; not directly transferable to household or campus composting. "
        "No plant-need matching or offline accessibility."
    ),
    (
        "Hafsa-Kibria et al., Physicochemical time-series dataset (452 rows, CC-BY-4.0), 2023.",
        "ESP32 rig logging temperature, moisture, pH, EC, NH₄⁺, NO₃⁻, TOC, TN, T-value, GI "
        "across composting cycles; released as open dataset for the research community.",
        "Sensor logging alone predicts nothing. No batch-wise validation, recipe ranking, or "
        "plant-matching layer accompanies the dataset."
    ),
    (
        "Wang et al., Bioresource Technology, 2024 (vol. 400, Art. 130663) — Random Forest "
        "and neural prediction with SHAP interpretation.",
        "Tree models and neural networks for GI prediction with SHAP feature rankings; "
        "R² > 0.9 on manure-rich composting records.",
        "Training and validation records not separated by batch_id — temporal leakage untested. "
        "SHAP explanations never translated to sowing advice or recipe ranking."
    ),
    (
        "CGIAR (Estrada et al., 2021) — Field limitations of low-cost soil NPK probes.",
        "Multi-sensor field comparison proving cheap optical/conductive NPK probes measure bulk "
        "electrical conductivity (EC), not ion-selective concentrations; nitrogen calibration "
        "failed with adjusted R² = 0.052 in field trials.",
        "Probe overclaim persists in student kits. No software framework provided to replace "
        "false hardware measurements with validated literature-based stoichiometry."
    ),
    (
        "Cornell Waste Management Institute (1996) + UNL Extension G2222 (Browning, 2014).",
        "Authoritative C/N ratio tables for 25+ composting feedstocks; 30:1 start reference for "
        "aerobic thermophilic composting validated across multiple crop residue types.",
        "Tables supply ratios only. No maturity prediction, no plant-demand matching, no bundle "
        "linking the C/N gate with recipe optimisation."
    ),
]

EXISTING_LIMITATIONS = [
    "Laboratory-data domain shift: models trained on reactor or manure records (Qatar dairy-manure "
    "feedstocks in Hafsa dataset) do not transfer to campus kitchen scraps — CompostMitra discloses "
    "this gap explicitly (RF: 88.6% → 71.8% on Mullick).",
    "Inflated evaluation without leakage discipline: scores on random k-fold splits overstate "
    "quality because readings from one composting batch leak across train/test. CompostMitra "
    "enforces GroupKFold(n_splits=5) grouped strictly by batch_id.",
    "No plant-need matching: existing tools judge compost in bulk, ignoring crop-specific demand. "
    "Tomato needs N:P:K ≈ 200:250:250 mg/L; Spinach (Palak) ≈ 90:30:30; Hibiscus is "
    "low-phosphorus. Blind application leads to vegetative flush or phosphorus lockout.",
    "Low-cost probe overclaim: commercial RS485 NPK probes are marketed as ±2% accuracy but "
    "measure bulk EC, not ion-selective concentrations. CompostMitra avoids probe-based claims "
    "entirely; nutrient composition is computed from validated literature lookup tables.",
    "No offline student-ready bundle: no existing system combines maturity verdict, plant-matched "
    "recipe ranking, SHAP explainability, and ecological benefit calculations in one offline tool "
    "running without connectivity or paid APIs.",
]

# ─── PROBLEM STATEMENT ───────────────────────────────────────────────────────
PROBLEM_STMT = (
    "Campus students and home gardeners composting kitchen scraps have no low-cost, offline means "
    "of determining: (1) whether their compost pile has reached biological maturity (GI ≥ 80%, "
    "C/N ≤ 20–25, T-value < 0.60); (2) which plants the resulting compost suits, and in what "
    "proportions; and (3) how much weekly organic waste to mix to obtain a plant-tailored recipe. "
    "Existing guidance conflicts, laboratory maturity tests take days and require specialist "
    "equipment, prior ML models train on reactor or manure data without batch-wise validation, "
    "cheap probe accuracy is systematically overstated (CGIAR R² = 0.052), and no existing tool "
    "links the maturity gate to a plant-specific compost recipe with explainable, honest outputs. "
    "An offline, plant-aware, scientifically honest maturity and recipe aid for campus composting "
    "is therefore entirely missing."
)

# ─── OBJECTIVES ──────────────────────────────────────────────────────────────
OBJECTIVES = [
    "Implement a Biophysical Blender (Engine A) that computes bulk C/N, moisture, pH, and NPK "
    "from 25 ingredient weight fractions (15 Greens, 10 Browns) using conservation-of-mass "
    "stoichiometry, validated against the Cornell 1:1 food-scraps:dry-leaves benchmark "
    "(target C/N = 30 ± 2; achieved 30.4).",
    "Train an ML Maturity Predictor (Engine B) exclusively on real laboratory sensor data "
    "(452 Hafsa-Kibria rows + 94 Mullick batches) using GroupKFold(n_splits=5) by batch_id to "
    "predict Germination Index (GI ≥ 80%), C/N ≤ 20–25, T-value < 0.60, and maturity probability, "
    "with a 5-percentage-point kill bar over the majority baseline (≈64.2%).",
    "Build a Constrained Recipe Recommender (Engine C) scoring cosine similarity of compost "
    "nutrient vector against 15-crop demand bands, applying quadratic phosphorus-cap (P-cap) "
    "penalties (λ_P = 0.35) and linear pH excursion penalties (λ_pH = 0.20), returning Top-3 "
    "Pareto-optimal weekly recipes with grams/week per ingredient.",
    "Implement a Blender-Routed Leave-One-Out (LOO) Sensitivity Analyzer that re-normalises, "
    "re-blends, and re-predicts marginal scrap impact (e.g., Banana Peel +3.8, Cooked Rice −14.2) "
    "to provide agronomically interpretable per-ingredient explanations.",
    "Deliver an ecological benefit calculator (Engine LCA) reporting monthly kg diverted, "
    "₹120–₹180 household savings, and CO₂e avoided at 1.22 kg CO₂e/kg diverted "
    "(US EPA WARM model + IPCC Tier 1).",
    "Achieve fully offline execution (localhost:8501, Streamlit) in under 3 seconds with no "
    "internet connectivity, USB fallback (pre-compiled .whl binaries + static PDF recipe cards), "
    "and all outputs carrying the mandatory scientific disclaimer: 'Compost supplements soil; "
    "it does NOT replace synthetic fertiliser for heavy-feeding crops.'",
]

# ─── PROPOSED SYSTEM ─────────────────────────────────────────────────────────
PROPOSED_INTRO = (
    "CompostMitra is a Plant-Need-Driven Compost Recipe Recommender and Biological Maturity "
    "Prediction Engine. Three decoupled, mathematically grounded engines run in a single offline "
    "Python process on a classroom laptop:"
)

PROPOSED_BULLETS = [
    "ENGINE A — Biophysical Blender: A pure conservation-of-mass calculator that aggregates "
    "feedstock proportions into bulk stoichiometry. Bulk C/N = Σ(wᵢ·Cᵢ)/Σ(wᵢ·Nᵢ); bulk "
    "moisture and pH are weighted sums. Validated against Cornell 1:1 benchmark (achieved 30.4). "
    "Forbidden items (meat, dairy, grease, faeces) are hard-blocked. All-Browns mixes "
    "(C/N > 45) trigger a nitrogen-starvation warning.",
    "ENGINE B — ML Maturity Predictor: Tree ensemble (Random Forest 200 trees / XGBoost) "
    "trained only on real Hafsa-Kibria 452 laboratory rows and cross-tested on 94 Mullick "
    "batches. GroupKFold by batch_id eliminates temporal leakage. Validated: RF 88.6% CV → "
    "71.8% Mullick transfer (−16.8 pp disclosed). Predicts p_mature, GI, C/N, and T-value with "
    "SHAP feature attribution. If the 5-pp kill bar is not met, the system falls back "
    "gracefully to an agronomic rule table (USCC standards).",
    "ENGINE C — Constrained Recipe Recommender: Score S(R) = cos(D⃗, N⃗_R) − 0.35·Φ_P(P_R, "
    "P_max) − 0.20·Φ_pH, where cosine alignment measures nutrient-vector match and Φ_P is a "
    "quadratic penalty for phosphorus excess. Returns Top-3 recipes: Best-Fit, Balanced-Safe "
    "(C/N 28–30:1), and Use-My-Waste (100% of available scraps).",
    "LOO SENSITIVITY: Blender-routed Leave-One-Out removes each scrap, re-normalises, "
    "re-blends, and re-predicts to produce meaningful agronomic impact deltas shown as "
    "diverging Plotly horizontal bars.",
    "5-SCREEN UI (60-Second Flow): Screen 1 — Crop Selection (15 plants, 5 botanical families, "
    "presets); Screen 2 — Feedstock Inventory (25 items, weekly volume slider); Screen 3 — "
    "Recipe Showcase (Top-3 cards with C/N, NPK, pH pills, maturity badge P=0.84±0.04); "
    "Screen 4 — LOO Impact bars; Screen 5 — Ecological Benefits & Validation Shield "
    "(GroupKFold ROC curves, honesty tables, PDF export).",
]

# ─── METHODOLOGY ─────────────────────────────────────────────────────────────
METHODOLOGY_INTRO = (
    "The system is specified under the OMG Model-Driven Architecture (MDA) across three formal "
    "tiers — CIM (Computation Independent), PIM (Platform Independent), PSM (Platform Specific) "
    "— and built in strict dependency order: data contracts first, blender second, model ladder "
    "third, UI fourth, then integration and offline bundle."
)

METHODOLOGY_STEPS = [
    ("Stage S0 — Data Contracts Frozen",
     "All data schemas (ingredients.csv: 25 feedstocks with C, N, P, K, moisture, ΔpH, citation; "
     "plants.csv: 15 crops with N/P/K bands, pH range, P-cap, stage_critical_note) fixed before "
     "any engine is built. Validation bounds: NPK ∈ [0.0, 10.0]%, C/N ∈ [4, 150], ΔpH ∈ [−3.0, +3.0]. "
     "Cornell benchmark cross-check: food scraps:dry-leaves 1:1 → C/N = 30±2 (achieved 30.4)."),
    ("Stage S1 — Biophysical Blender (Engine A)",
     "Implements pure conservation-of-mass arithmetic. Forbidden items blocked at intake. "
     "Cornell unit-level assertion gate enforced. Input validation: Σwᵢ = 1.0 ± 10⁻⁶. "
     "Tomato smoke-test: C/N 25.96, moisture 50.5%, pH 6.98, NPK 1.63-0.31-1.09, "
     "maturity probability 0.84, GI 88%. Blender is strictly an inference-time calculator — "
     "never generates ML training data (eliminating the circularity trap of v1)."),
    ("Stage S2 — ML Model Ladder with Kill Bar (Engine B)",
     "Progressive evaluation: Dummy Baseline (≈64.2%) → Ridge/Logistic Regression (R²=0.612) "
     "→ Random Forest 200 trees, max_depth≤10, min_samples_leaf≥5 (88.6% CV, ±3.2%) → "
     "XGBoost (89.4% CV, ±2.8%). GroupKFold(k=5) by batch_id. 5-pp kill bar gate. "
     "Cross-dataset honesty: RF tested on Mullick 94 → 71.8% (−16.8 pp). "
     "Full-sensor (R²=0.842) vs. Practical Trio (R²=0.714) vs. Temperature-only (R²=0.521) "
     "disclosed openly in honesty tables."),
    ("Stage S3 — Constrained Recipe Optimizer + LOO Explainer (Engine C)",
     "Cosine similarity matching with P-cap quadratic penalty (λ_P=0.35) and pH linear penalty "
     "(λ_pH=0.20). Blender-routed LOO: remove scrap_j → renormalise → re-blend → re-predict "
     "→ Δⱼ = S(R) − S'(R\\j). Produces meaningful deltas (Banana Peel +3.8 quality boost, "
     "Cooked Rice −14.2 penalty). Naive direct-ML-perturbation produces Δ ≈ 0.001 — "
     "deliberately avoided."),
    ("Stage S4 — 5-Screen Streamlit UI + Offline Bundle",
     "Eco-premium green theme (#2D6A4F). 60-second 5-step stepper. All outputs carry the "
     "mandatory disclaimer. 1-click printable PDF export. USB fallback: pre-compiled .whl "
     "binaries, static recipe PDFs for Tomato/Spinach/Rose test cases, Jupyter HTML export. "
     "Complete offline startup via run_offline.sh — no internet, no cloud, no paid APIs."),
]

TRANSFER_TABLE = [
    ("Model Architecture", "In-Dist. CV Accuracy (Hafsa 452)", "Cross-Dataset Accuracy (Mullick 94)", "Gap", "Status"),
    ("Ridge Classifier",   "68.4% (±4.1%)", "54.2%", "−14.2 pp", "Disclosed"),
    ("Random Forest (200)", "88.6% (±3.2%)", "71.8%", "−16.8 pp", "Disclosed"),
    ("XGBoost Ensemble",   "89.4% (±2.8%)", "73.1%", "−16.3 pp", "Disclosed"),
]

SENSOR_TABLE = [
    ("Sensor Configuration", "Features", "Validation R² (GI Prediction)", "Applicability"),
    ("Full Laboratory Suite", "Temp, MC, pH, EC, NH₄, NO₃, TOC, TN", "0.842 ± 0.03", "Research Labs"),
    ("Practical Sensor Trio", "Temp, Moisture, pH", "0.714 ± 0.05", "Field Deployable"),
    ("Minimal Single Probe",  "Temperature Only", "0.521 ± 0.08", "Indicative Only"),
]

# ─── SYSTEM REQUIREMENTS ─────────────────────────────────────────────────────
HW_REQUIREMENTS = [
    "Primary — Classroom laptop (Windows/Linux/macOS), 8 GB RAM, no specialised processor. "
    "Python 3.11 virtual environment with frozen requirements.txt. Offline startup: "
    "./run_offline.sh (single command, no network access required).",
    "Floor sensing (optional, < ₹300 total) — ESP32 microcontroller with DS18B20 temperature "
    "sensor and capacitive moisture probe. Posts readings over local LAN. Manual typed input "
    "remains fully functional without hardware.",
    "Ceiling sensing (optional, if stocked) — JXCT multi-parameter probe (7-in-1 RS485, "
    "9600 8N1). NPK readings displayed as trend-only; never used for maturity decisions "
    "or model training.",
    "USB Fallback Kit — Pre-compiled Python .whl binaries, static PDF recipe dossiers "
    "(Tomato/Spinach/Rose test cases), exported Jupyter HTML notebook. Activated "
    "automatically on network/laptop failure.",
]

SW_REQUIREMENTS = [
    "Python 3.11 — primary runtime (cross-platform, offline-capable).",
    "Streamlit 1.38.0 — five-screen eco-premium offline UI on localhost:8501.",
    "scikit-learn 1.5.1 — GroupKFold, Dummy/Ridge/Logistic baseline ladder.",
    "XGBoost 2.1.1 — top-rung gradient-boosted tree challenger.",
    "Pandas 2.2.2 — 25-ingredient and 15-crop knowledge base management.",
    "Plotly 5.24.1 — LOO diverging bars, GroupKFold ROC curves, honesty visualisations.",
    "pytest 8.3.2 — automated assertion suite (Cornell benchmark, guardrails, ML pipeline).",
    "reportlab / python-docx — offline PDF/DOCX recipe and synopsis export.",
    "No cloud APIs, no paid services, no internet dependency at runtime.",
]

# ─── APPLICATIONS ─────────────────────────────────────────────────────────────
APPLICATIONS = [
    "Home Gardeners — Balcony and terrace gardeners in Indian urban centres replace ₹120–₹180 "
    "of monthly synthetic fertilisers with plant-matched weekly compost recipes. Phosphorus-cap "
    "guardrails prevent soil saturation and micronutrient lockout.",
    "Campus Canteens & Hostels — A 150 kg/day campus mess following guided recipe balance "
    "prevents 66.8 metric tons CO₂e emissions annually and fulfils Solid Waste Management "
    "Rules 2016 (Clause 3.8) on-premises treatment obligations.",
    "Environmental Science Classrooms — Zero-budget offline demonstration on classroom laptops "
    "with USB fallback for viva-day connectivity failures. Teaches stoichiometry, ML validation, "
    "and honest scientific reporting simultaneously.",
    "Municipal Wards & Self-Help Groups — No hardware, no cloud, no fees. The same offline "
    "Python application scales to rural composting cooperatives, school gardens, and "
    "neighbourhood ward committees without operational overhead.",
    "Agricultural Extension Research — The validated GroupKFold methodology and openly disclosed "
    "domain-shift tables (−16.8 pp Mullick transfer) provide a reproducible baseline for future "
    "researchers extending compost ML to diverse Indian organic waste streams.",
]

# ─── CONCLUSION ───────────────────────────────────────────────────────────────
CONCLUSION = (
    "CompostMitra demonstrates that the gap between organic kitchen waste and plant-ready soil "
    "amendment can be closed by three mathematically grounded, scientifically honest software "
    "engines running entirely offline on a zero-budget student laptop. Engine A enforces Cornell "
    "stoichiometry to blend feedstocks safely; Engine B delivers a real-data-trained maturity "
    "verdict with transparent cross-dataset honesty tables; Engine C matches the resulting compost "
    "to individual plant nutritional bands with P-cap guardrails that protect soil ecology. "
    "Together, they prevent landfill methane (1.22 kg CO₂e avoided per kg diverted), rebuild "
    "degraded campus soils, and save Indian households ₹120–₹180 monthly in synthetic "
    "fertiliser spend — while carrying the unmissable reminder that compost supplements soil "
    "structure and does not replace concentrated synthetic fertiliser for heavy-feeding "
    "commercial crops. Built for the classroom viva, ready for the lane outside it."
)

# ─── REFERENCES (IEEE format) ─────────────────────────────────────────────────
REFERENCES = [
    "Cornell Waste Management Institute, \"Compost chemistry: carbon-to-nitrogen dynamics,\" "
    "Cornell Cooperative Extension Publications, 1996. [Online]. Available: "
    "https://compost.css.cornell.edu/chemistry.html",
    "S. Browning, \"Composting organic materials for garden and landscape use,\" "
    "Univ. of Nebraska-Lincoln Extension Circular G2222, 2014.",
    "Consultative Group on International Agricultural Research (CGIAR), \"Field performance "
    "and scientific limitations of low-cost optical and conductive soil NPK sensors,\" "
    "Tech. Evaluation Report, 2021. [Online]. Available: https://hdl.handle.net/10568/180684",
    "N. E. Hafsa and M. G. Kibria, \"Physicochemical time-series dataset for municipal organic "
    "waste composting,\" GitHub Repository, CC-BY-4.0, 2023. [Online]. Available: "
    "https://github.com/hafsa-kibria/Compost-Dataset",
    "S. Mullick et al., \"Benchmarking machine learning models for aerobic composting maturity,\" "
    "in Proc. ACM NSysS'25, 2025.",
    "J. Shi et al., \"Tree ensemble architectures for biological compost maturity prediction: "
    "a comparative study,\" Bioresour. Technol., vol. 398, Art. no. 129840, 2025.",
    "A. Karimi et al., \"Benchmarking machine learning algorithms for municipal solid waste "
    "composting kinetics,\" Waste Manage., vol. 174, pp. 45–58, 2026.",
    "U.S. Composting Council, Test Methods for the Examination of Composting and Compost "
    "(TMECC), Raleigh, NC, USA: USCC, 2002.",
    "Oregon State University Extension Service, \"Compost maturity bioassays: seedling emergence "
    "and germination index protocol,\" OSU Extension Publication EM-9217, 2020.",
    "U.S. Environmental Protection Agency, \"Waste Reduction Model (WARM) user guide: organic "
    "waste and methane avoidance factors,\" EPA Climate Change Division, 2022.",
    "Object Management Group, \"MDA guide version 1.0.1,\" OMG Document omg/2003-06-01, 2003.",
    "IEEE Computer Society, \"IEEE Std 830-1998: IEEE recommended practice for software "
    "requirements specifications,\" IEEE Standards Association, 1998.",
    "IEEE Computer Society, \"IEEE Std 1016-2009: IEEE standard for information technology — "
    "systems design — software design descriptions,\" IEEE Standards Association, 2009.",
    "IEEE Computer Society, \"IEEE Std 829-1998: IEEE standard for software test "
    "documentation,\" IEEE Standards Association, 1998.",
]

# ─── SDG GOALS ───────────────────────────────────────────────────────────────
SDG_GOALS = [
    ("SDG 11.6 — Sustainable Cities and Communities",
     "Reduce the adverse per-capita environmental impact of cities by diverting campus kitchen "
     "waste from unmanaged landfills into on-site composting, keeping wet waste within campus "
     "premises per SWM Rules 2016."),
    ("SDG 12.3 — Responsible Consumption and Production",
     "Halve global food waste and food loss by routing organic kitchen scraps into measured, "
     "plant-matched weekly compost recipes with disclosed kg-diverted benefit arithmetic."),
    ("SDG 12.5 — Responsible Consumption and Production",
     "Substantially reduce waste generation through prevention, reduction, and recycling: "
     "CompostMitra converts organic waste into a ranked, agronomically validated soil supplement."),
    ("SDG 13 — Climate Action",
     "Take urgent action to combat climate change: the system tracks CO₂e avoided at 1.22 kg "
     "CO₂e per kg of organic waste diverted from anaerobic landfill decomposition (US EPA WARM)."),
    ("SDG 15.3 — Life on Land",
     "Combat land degradation and restore soil: P-capped, maturity-verified compost rebuilds "
     "campus soil organic matter without phosphate runoff into local water bodies, supporting "
     "terrestrial ecosystem health."),
]


# ═══════════════════════════════════════════════════════════════════════════════
#  DOCX BUILDER  — fills the actual EVS_Synopsis.docx template
# ═══════════════════════════════════════════════════════════════════════════════

def _tnr(run, size=11, bold=False):
    """Apply Times New Roman + size + optional bold to a run, enforce font at XML level."""
    run.font.name = TNR
    run.font.size = Pt(size)
    run.bold = bold
    rPr = run._element.get_or_add_rPr()
    for tag in ("w:ascii", "w:hAnsi", "w:cs"):
        el = rPr.find(qn(tag))
        if el is None:
            el = OxmlElement(tag)
            rPr.append(el)
        el.set(qn("w:val"), TNR)
    return run


def _set_cell_first(cell, text, size=11, bold=False, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    """Clear a cell and set its first paragraph."""
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.alignment = align
    _tnr(p.add_run(text), size=size, bold=bold)
    return p


def _add_para(cell, text, size=11, bold=False, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    """Add a new paragraph to a cell."""
    p = cell.add_paragraph()
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.alignment = align
    _tnr(p.add_run(text), size=size, bold=bold)
    return p


def _add_bullet(cell, text, size=11):
    """Add a bullet paragraph to a cell (plain paragraph + bullet char)."""
    p = cell.add_paragraph()
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.left_indent = Pt(18)
    p.paragraph_format.first_line_indent = Pt(-12)
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(0)
    _tnr(p.add_run("\u2022 " + text), size=size)
    return p


def _add_numbered(cell, text, n, size=11):
    """Add a numbered paragraph to a cell."""
    p = cell.add_paragraph()
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.left_indent = Pt(18)
    _tnr(p.add_run(f"{n}. {text}"), size=size)
    return p


def _add_subheading(cell, text, size=12):
    """Add a bold subheading paragraph to a cell."""
    p = cell.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    _tnr(p.add_run(text), size=size, bold=True)
    return p


def _add_picture(cell, img_path, caption, width_in=5.5):
    """Add an image and its caption to a cell."""
    if not os.path.exists(img_path):
        print(f"  [WARN] Image not found: {img_path}")
        return
    p = cell.add_paragraph()
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(2)
    try:
        p.add_run().add_picture(img_path, width=Inches(width_in))
    except Exception as e:
        print(f"  [WARN] Could not embed image {img_path}: {e}")
        return
    cp = cell.add_paragraph()
    cp.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cp.paragraph_format.space_after = Pt(4)
    r = cp.add_run(caption)
    _tnr(r, size=10, bold=True)


def _inner_table(cell, header_row, data_rows, col_widths_in=None):
    """Add a nested table inside a cell."""
    ncols = len(header_row)
    tbl = cell.add_table(rows=1, cols=ncols)
    tbl.style = "Table Grid"
    # header
    for j, h in enumerate(header_row):
        _set_cell_first(tbl.rows[0].cells[j], h, size=10, bold=True,
                        align=WD_ALIGN_PARAGRAPH.CENTER)
    # data rows
    for row_vals in data_rows:
        row = tbl.add_row()
        for j, v in enumerate(row_vals):
            _set_cell_first(row.cells[j], v, size=9)


def _style_header_cell(cell):
    """Bold and size-up the left-column section label."""
    for p in cell.paragraphs:
        for r in p.runs:
            _tnr(r, size=12, bold=True)


def build_docx():
    print(f"Loading template: {TEMPLATE}")
    doc = Document(TEMPLATE)

    # ── Table 0: Guide + Code/Semester/Section ───────────────────────────────
    t0 = doc.tables[0]
    # Row 0 col 0: "Name of Guide :"  → fill guide name
    _set_cell_first(t0.rows[0].cells[0], f"Name of Guide : {GUIDE_NAME}", size=11, bold=True)
    # Row 1 col 0: "Semester : V"  → keep as-is (already in template)
    # Row 1 col 1: "Section :"  → fill section
    _set_cell_first(t0.rows[1].cells[1], f"Section : {SECTION}", size=11)

    # ── Table 1: Students ────────────────────────────────────────────────────
    t1 = doc.tables[1]
    for si, (name, usn, email, contact) in enumerate(STUDENTS):
        row = t1.rows[si + 1]
        _set_cell_first(row.cells[0], name,    size=11)
        _set_cell_first(row.cells[1], usn,     size=11)
        _set_cell_first(row.cells[2], email,   size=11)
        _set_cell_first(row.cells[3], contact, size=11)

    # ── Table 2: Main Content Table (13 rows x 2 cols) ───────────────────────
    t2 = doc.tables[2]

    # Style all left-column section labels
    for row in t2.rows:
        _style_header_cell(row.cells[0])

    # ── Row 0: Project Title ─────────────────────────────────────────────────
    _set_cell_first(t2.rows[0].cells[1], PROJECT_TITLE, size=12, bold=True,
                    align=WD_ALIGN_PARAGRAPH.CENTER)

    # ── Row 1: Abstract ──────────────────────────────────────────────────────
    c = t2.rows[1].cells[1]
    _set_cell_first(c, ABSTRACT_PARAS[0], size=11)
    for p in ABSTRACT_PARAS[1:]:
        _add_para(c, p, size=11)

    # ── Row 2: Introduction ──────────────────────────────────────────────────
    c = t2.rows[2].cells[1]
    _set_cell_first(c, INTRO_PARAS[0], size=11)
    for p in INTRO_PARAS[1:]:
        _add_para(c, p, size=11)

    # ── Row 3: Existing System ───────────────────────────────────────────────
    c = t2.rows[3].cells[1]
    _add_subheading(c, "Literature Review — Key Prior Works:", size=12)
    _set_cell_first(c, "", size=11)  # clear first para

    # Nested existing-system table
    _inner_table(
        c,
        header_row=["Paper / Source", "Method, Dataset & Result", "Gap Identified"],
        data_rows=[(p[0], p[1], p[2]) for p in EXISTING_PAPERS],
    )

    _add_subheading(c, "Limitations of Existing Systems:", size=12)
    for i, lim in enumerate(EXISTING_LIMITATIONS, 1):
        _add_para(c, f"({i}) {lim}", size=11)

    _add_subheading(c, "Outcome of Literature Survey:", size=11)
    _add_para(
        c,
        "Each limitation above maps to exactly one locked design decision: domain shift → "
        "train exclusively on Hafsa-Kibria real rows; leakage → GroupKFold by batch_id; "
        "no plant matching → cosine-similarity ranker with P-cap; probe overclaim → "
        "zero probe-based NPK claims; no offline bundle → single-command offline Streamlit "
        "deployment with USB fallback.",
        size=11,
    )

    # ── Row 4: Problem Statement ─────────────────────────────────────────────
    c = t2.rows[4].cells[1]
    _set_cell_first(c, PROBLEM_STMT, size=11)

    # ── Row 5: Objectives ────────────────────────────────────────────────────
    c = t2.rows[5].cells[1]
    _set_cell_first(c, "", size=11)
    for i, obj in enumerate(OBJECTIVES, 1):
        _add_numbered(c, obj, i, size=11)

    # ── Row 6: Proposed System ───────────────────────────────────────────────
    c = t2.rows[6].cells[1]
    _set_cell_first(c, PROPOSED_INTRO, size=11)
    for b in PROPOSED_BULLETS:
        _add_bullet(c, b, size=11)
    # System architecture diagram
    _add_picture(
        c,
        os.path.join(KIMI, "kimi_arch.png"),
        "Fig. 1: CompostMitra Three-Engine System Architecture Pipeline",
        width_in=5.5,
    )

    # ── Row 7: Methodology ───────────────────────────────────────────────────
    c = t2.rows[7].cells[1]
    _set_cell_first(c, METHODOLOGY_INTRO, size=11)
    for stage_name, stage_desc in METHODOLOGY_STEPS:
        _add_subheading(c, stage_name, size=11)
        _add_para(c, stage_desc, size=11)

    # ML Pipeline diagram
    _add_picture(
        c,
        os.path.join(KIMI, "kimi_ml.png"),
        "Fig. 2: ML Evaluation Pipeline — GroupKFold, Model Ladder & Kill-Bar Gate",
        width_in=5.5,
    )

    # Transfer honesty table
    _add_subheading(c, "Table 1: Cross-Dataset Transfer Honesty (Domain Shift Disclosure):", size=11)
    _inner_table(
        c,
        header_row=list(TRANSFER_TABLE[0]),
        data_rows=[list(r) for r in TRANSFER_TABLE[1:]],
    )

    _add_subheading(c, "Table 2: Full-Feature vs. Reduced-Sensor Performance:", size=11)
    _inner_table(
        c,
        header_row=list(SENSOR_TABLE[0]),
        data_rows=[list(r) for r in SENSOR_TABLE[1:]],
    )

    # Biological state machine diagram
    _add_picture(
        c,
        os.path.join(KIMI, "kimi_bio.png"),
        "Fig. 3: Aerobic Composting Biological State Flow & Guardrail Failure Modes",
        width_in=5.5,
    )

    # ── Row 8: System Requirements ───────────────────────────────────────────
    c = t2.rows[8].cells[1]
    _set_cell_first(c, "", size=11)
    _add_subheading(c, "Hardware Requirements:", size=12)
    for hw in HW_REQUIREMENTS:
        _add_bullet(c, hw, size=11)

    _add_subheading(c, "Software Requirements:", size=12)
    for sw in SW_REQUIREMENTS:
        _add_bullet(c, sw, size=11)

    # V3 Pipeline overview figure
    _add_picture(
        c,
        os.path.join(V3, "fig1.png"),
        "Fig. 4: CompostMitra End-to-End System Pipeline Overview",
        width_in=5.5,
    )

    # ── Row 9: Applications ──────────────────────────────────────────────────
    c = t2.rows[9].cells[1]
    _set_cell_first(c, APPLICATIONS[0], size=11)
    for app in APPLICATIONS[1:]:
        _add_para(c, app, size=11)

    # ── Row 10: Conclusion ───────────────────────────────────────────────────
    c = t2.rows[10].cells[1]
    _set_cell_first(c, CONCLUSION, size=11)

    # ── Row 11: References ───────────────────────────────────────────────────
    c = t2.rows[11].cells[1]
    _set_cell_first(c, "", size=10)
    for i, ref in enumerate(REFERENCES, 1):
        _add_para(c, f"[{i}] {ref}", size=10)

    # ── Row 12: SDG Goals ────────────────────────────────────────────────────
    c = t2.rows[12].cells[1]
    _set_cell_first(c, "", size=11)
    for sdg_name, sdg_desc in SDG_GOALS:
        _add_subheading(c, sdg_name, size=11)
        _add_para(c, sdg_desc, size=11)

    # ── Save ─────────────────────────────────────────────────────────────────
    try:
        doc.save(OUT_DOCX)
        print(f"[OK] DOCX saved: {OUT_DOCX}  ({os.path.getsize(OUT_DOCX):,} bytes)")
    except PermissionError:
        alt = OUT_DOCX.replace(".docx", "_ALT.docx")
        doc.save(alt)
        print(f"  [LOCKED] Saved to: {alt}  ({os.path.getsize(alt):,} bytes)")
        return alt
    return OUT_DOCX


# ═══════════════════════════════════════════════════════════════════════════════
#  PDF BUILDER — rich, self-contained mirror
# ═══════════════════════════════════════════════════════════════════════════════

def build_pdf():
    print(f"Building PDF: {OUT_PDF}")

    def hdr_ftr(canvas, pdfdoc):
        canvas.saveState()
        canvas.setFont("Times-Roman", 8)
        canvas.drawString(0.7 * inch, A4[1] - 0.45 * inch,
                          "Smart Compost Quality Prediction — CompostMitra")
        canvas.drawCentredString(A4[0] / 2, A4[1] - 0.45 * inch, "Dept of AI & ML, BMSIT&M")
        canvas.drawRightString(A4[0] - 0.7 * inch, A4[1] - 0.45 * inch,
                               f"Page {pdfdoc.page}")
        canvas.setLineWidth(0.4)
        canvas.line(0.7 * inch, A4[1] - 0.52 * inch,
                    A4[0] - 0.7 * inch, A4[1] - 0.52 * inch)
        # footer
        canvas.drawString(0.7 * inch, 0.45 * inch, "BAIP508 — Environmental Studies")
        canvas.drawCentredString(A4[0] / 2, 0.45 * inch, "Academic Year 2026-27")
        canvas.drawRightString(A4[0] - 0.7 * inch, 0.45 * inch, "BMSIT&M, Yelahanka, Bengaluru")
        canvas.restoreState()

    doc = SimpleDocTemplate(
        OUT_PDF,
        pagesize=A4,
        leftMargin=0.8 * inch, rightMargin=0.8 * inch,
        topMargin=0.9 * inch, bottomMargin=0.8 * inch,
        title="CompostMitra EVS Synopsis — BMSIT&M 2026-27",
        author="Dept of AI & ML, BMSIT&M",
    )
    W = doc.width

    # styles
    H1 = ParagraphStyle("h1", fontName="Times-Bold", fontSize=14, leading=18,
                         spaceBefore=10, spaceAfter=4, alignment=TA_LEFT)
    H2 = ParagraphStyle("h2", fontName="Times-Bold", fontSize=12, leading=15,
                         spaceBefore=8, spaceAfter=3, alignment=TA_LEFT)
    H3 = ParagraphStyle("h3", fontName="Times-Bold", fontSize=11, leading=14,
                         spaceBefore=6, spaceAfter=2, alignment=TA_LEFT)
    NORM = ParagraphStyle("norm", fontName="Times-Roman", fontSize=11, leading=16,
                           alignment=TA_JUSTIFY, spaceAfter=4)
    SMALL = ParagraphStyle("sm", fontName="Times-Roman", fontSize=10, leading=14,
                            alignment=TA_JUSTIFY, spaceAfter=3)
    TINY = ParagraphStyle("ti", fontName="Times-Roman", fontSize=9, leading=13,
                           alignment=TA_JUSTIFY, spaceAfter=2)
    CTR = ParagraphStyle("ctr", fontName="Times-Bold", fontSize=13, leading=17,
                          alignment=TA_CENTER, spaceAfter=4)
    CAP = ParagraphStyle("cap", fontName="Times-Bold", fontSize=10, leading=13,
                          alignment=TA_CENTER, spaceBefore=2, spaceAfter=6)
    BUL = ParagraphStyle("bul", fontName="Times-Roman", fontSize=11, leading=16,
                          leftIndent=18, bulletIndent=6, alignment=TA_JUSTIFY, spaceAfter=3)
    REF = ParagraphStyle("ref", fontName="Times-Roman", fontSize=9, leading=13,
                          leftIndent=14, alignment=TA_LEFT, spaceAfter=2)

    story = []

    def sp(h=6): story.append(Spacer(1, h))

    def h1(t): story.append(Paragraph(t, H1))
    def h2(t): story.append(Paragraph(t, H2))
    def h3(t): story.append(Paragraph(t, H3))
    def norm(t): story.append(Paragraph(t, NORM))
    def small(t): story.append(Paragraph(t, SMALL))
    def bul(t): story.append(Paragraph(f"• {t}", BUL))

    def grid(header, rows, col_w=None):
        all_rows = [header] + rows
        def cell_p(txt, is_hdr=False):
            s = ParagraphStyle("gc", fontName="Times-Bold" if is_hdr else "Times-Roman",
                                fontSize=9 if not is_hdr else 9, leading=12, alignment=TA_LEFT)
            return Paragraph(txt, s)
        data = [[cell_p(c, i == 0) for c in r] for i, r in enumerate(all_rows)]
        t = Table(data, colWidths=col_w, repeatRows=1)
        t.setStyle(TableStyle([
            ("BOX",         (0, 0), (-1, -1), 0.5, colors.black),
            ("INNERGRID",   (0, 0), (-1, -1), 0.4, colors.black),
            ("BACKGROUND",  (0, 0), (-1,  0), colors.lightgrey),
            ("VALIGN",      (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING",(0, 0), (-1, -1), 4),
            ("TOPPADDING",  (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING",(0, 0), (-1, -1), 3),
        ]))
        story.append(t)
        sp(4)

    def img(path, cap, w=5.8 * inch):
        if not os.path.exists(path):
            print(f"  [WARN PDF] Image not found: {path}")
            return
        try:
            with PILImage.open(path) as im:
                iw, ih = im.size
            story.append(KeepTogether([
                RLImage(path, width=w, height=w * ih / iw),
                Paragraph(cap, CAP),
            ]))
            sp(8)
        except Exception as e:
            print(f"  [WARN PDF] Could not embed {path}: {e}")

    # ── Cover ────────────────────────────────────────────────────────────────
    story.append(Paragraph("BMS INSTITUTE OF TECHNOLOGY AND MANAGEMENT", CTR))
    story.append(Paragraph("(An Autonomous Institution affiliated to VTU, Belagavi)", CTR))
    story.append(Paragraph("Yelahanka, Bengaluru — 560 064", CTR))
    sp(4)
    story.append(Paragraph("DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING", CTR))
    sp(4)
    story.append(Paragraph("SCHEME – 2022  |  ACADEMIC YEAR: 2026–2027", CTR))
    story.append(Paragraph("ENVIRONMENTAL SCIENCE PROJECT SYNOPSIS — BAIP508", CTR))
    sp(8)

    # Student table
    s_header = ["NAME OF STUDENT (Block Letters)", "USN", "Email-Id", "Contact No."]
    s_rows   = [[n, u, e, c] for (n, u, e, c) in STUDENTS]
    grid(s_header, s_rows, col_w=[2.1*inch, 1.3*inch, 1.8*inch, 1.0*inch])

    story.append(Paragraph(f"Name of Guide: {GUIDE_NAME}   |   Code: BAIP508   |   Semester: V   |   Section: {SECTION}", NORM))
    sp(8)

    # ── Project Title ─────────────────────────────────────────────────────────
    h1("PROJECT TITLE")
    story.append(Paragraph(PROJECT_TITLE, CTR))
    sp(6)

    # ── Abstract ─────────────────────────────────────────────────────────────
    h1("ABSTRACT")
    for p in ABSTRACT_PARAS:
        norm(p)

    # ── Introduction ─────────────────────────────────────────────────────────
    h1("INTRODUCTION")
    for p in INTRO_PARAS:
        norm(p)

    # ── Existing System ───────────────────────────────────────────────────────
    h1("EXISTING SYSTEM")
    h2("Literature Review — Key Prior Works")
    grid(
        ["Paper / Source", "Method, Dataset & Result", "Gap Identified"],
        [[p[0], p[1], p[2]] for p in EXISTING_PAPERS],
        col_w=[1.8*inch, 2.4*inch, 2.0*inch],
    )
    h2("Limitations of Existing Systems")
    for i, lim in enumerate(EXISTING_LIMITATIONS, 1):
        bul(f"({i}) {lim}")
    h2("Outcome of Literature Survey")
    norm(
        "Each limitation maps to one locked design decision: domain shift → Hafsa-Kibria real rows; "
        "leakage → GroupKFold by batch_id; no plant matching → cosine ranker with P-cap; "
        "probe overclaim → zero probe-based NPK claims; no offline bundle → single-command "
        "Streamlit deployment with USB fallback."
    )

    # ── Problem Statement ─────────────────────────────────────────────────────
    h1("PROBLEM STATEMENT")
    norm(PROBLEM_STMT)

    # ── Objectives ────────────────────────────────────────────────────────────
    h1("OBJECTIVES")
    for i, obj in enumerate(OBJECTIVES, 1):
        story.append(Paragraph(f"{i}.  {obj}", BUL))

    # ── Proposed System ───────────────────────────────────────────────────────
    h1("PROPOSED SYSTEM")
    norm(PROPOSED_INTRO)
    for b in PROPOSED_BULLETS:
        bul(b)
    img(os.path.join(KIMI, "kimi_arch.png"),
        "Fig. 1: CompostMitra Three-Engine System Architecture Pipeline")

    # ── Methodology ───────────────────────────────────────────────────────────
    h1("METHODOLOGY")
    norm(METHODOLOGY_INTRO)
    for stage_name, stage_desc in METHODOLOGY_STEPS:
        h3(stage_name)
        small(stage_desc)

    img(os.path.join(KIMI, "kimi_ml.png"),
        "Fig. 2: ML Evaluation Pipeline — GroupKFold, Model Ladder & Kill-Bar Gate")

    h2("Table 1: Cross-Dataset Transfer Honesty (Domain Shift Disclosure)")
    grid(
        list(TRANSFER_TABLE[0]),
        [list(r) for r in TRANSFER_TABLE[1:]],
        col_w=[1.6*inch, 1.4*inch, 1.5*inch, 0.9*inch, 0.8*inch],
    )
    h2("Table 2: Full-Feature vs. Reduced-Sensor Performance")
    grid(
        list(SENSOR_TABLE[0]),
        [list(r) for r in SENSOR_TABLE[1:]],
        col_w=[1.7*inch, 1.8*inch, 1.5*inch, 1.2*inch],
    )
    img(os.path.join(KIMI, "kimi_bio.png"),
        "Fig. 3: Aerobic Composting Biological State Flow & Guardrail Failure Modes")

    # ── System Requirements ───────────────────────────────────────────────────
    h1("SYSTEM REQUIREMENT SPECIFICATIONS")
    h2("Hardware Requirements")
    for hw in HW_REQUIREMENTS:
        bul(hw)
    h2("Software Requirements")
    for sw in SW_REQUIREMENTS:
        bul(sw)
    img(os.path.join(V3, "fig1.png"),
        "Fig. 4: CompostMitra End-to-End System Pipeline Overview")

    # ── Applications ──────────────────────────────────────────────────────────
    h1("APPLICATIONS OF THE PROJECT")
    for app in APPLICATIONS:
        bul(app)

    # ── Conclusion ────────────────────────────────────────────────────────────
    h1("CONCLUSION")
    norm(CONCLUSION)

    # ── References ────────────────────────────────────────────────────────────
    h1("REFERENCES (IEEE FORMAT)")
    for i, ref in enumerate(REFERENCES, 1):
        story.append(Paragraph(f"[{i}] {ref}", REF))

    sp(6)

    # ── SDG Goals ─────────────────────────────────────────────────────────────
    h1("SDG GOALS MAPPED WITH THIS PROJECT")
    for sdg_name, sdg_desc in SDG_GOALS:
        h3(sdg_name)
        small(sdg_desc)

    sp(18)
    story.append(Paragraph("Signature of Guide: _______________________", NORM))

    # Build
    doc.build(story, onFirstPage=hdr_ftr, onLaterPages=hdr_ftr)
    print(f"[OK] PDF saved:  {OUT_PDF}  ({os.path.getsize(OUT_PDF):,} bytes)")


# ═══════════════════════════════════════════════════════════════════════════════
#  MAIN
# ═══════════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    print("=" * 70)
    print("  CompostMitra EVS Synopsis — DEFINITIVE GENERATOR")
    print("=" * 70)

    # Verify template exists
    if not os.path.exists(TEMPLATE):
        print(f"ERROR: Template not found at {TEMPLATE}")
        sys.exit(1)
    print(f"Template     : {TEMPLATE}")
    print(f"DOCX output  : {OUT_DOCX}")
    print(f"PDF output   : {OUT_PDF}")
    print()

    # Check images
    for img_path in [
        os.path.join(KIMI, "kimi_arch.png"),
        os.path.join(KIMI, "kimi_ml.png"),
        os.path.join(KIMI, "kimi_bio.png"),
        os.path.join(V3,   "fig1.png"),
    ]:
        status = "OK" if os.path.exists(img_path) else "MISSING"
        print(f"  Image [{status}]: {os.path.basename(img_path)}")
    print()

    docx_path = build_docx()
    build_pdf()

    print()
    print("=" * 70)
    print("  DONE. Files written to report/ directory.")
    print(f"  DOCX: {docx_path}")
    print(f"  PDF:  {OUT_PDF}")
    print("=" * 70)
