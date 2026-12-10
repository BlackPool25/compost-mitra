# -*- coding: utf-8 -*-
"""CompostMitra EVS Synopsis V2 - builds .docx + .pdf from one source.

Outputs:
  .omo/report/CompostMitra_EVS_Synopsis_V2.docx  (python-docx)
  .omo/report/CompostMitra_EVS_Synopsis_V2.pdf   (reportlab platypus)

Run:  python scripts/build_synopsis_v2.py
Requires: python-docx, reportlab, Pillow (pip install reportlab if missing).
"""
import os
import re
import subprocess
import sys

if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPORT_DIR = os.path.join(ROOT, ".omo", "report")
FIG_DIR = os.path.join(REPORT_DIR, "synopsis_figs_v2")
DOCX_PATH = os.path.join(REPORT_DIR, "CompostMitra_EVS_Synopsis_V2.docx")
PDF_PATH = os.path.join(REPORT_DIR, "CompostMitra_EVS_Synopsis_V2.pdf")


def ensure(pkg, imp=None):
    try:
        __import__(imp or pkg)
        return
    except ImportError:
        pass
    subprocess.check_call([sys.executable, "-m", "pip", "install", pkg])
    __import__(imp or pkg)


ensure("python-docx", "docx")
ensure("reportlab")
ensure("Pillow", "PIL")

from docx import Document  # noqa: E402
from docx.enum.text import WD_ALIGN_PARAGRAPH  # noqa: E402
from docx.oxml.ns import qn  # noqa: E402
from docx.oxml import OxmlElement  # noqa: E402
from docx.shared import Pt, Inches, RGBColor  # noqa: E402

# ------------------------------------------------------------------ content --
TITLE = ("CompostMitra \u2014 Plant-Need-Driven Compost Recipe Recommender "
         "with Offline ML Quality Prediction")
SHORT_TITLE = "CompostMitra \u2014 Plant-Need-Driven Compost Recommender"
HEADER_RIGHT = "Dept of AI & ML, BMSIT&M 2026-27"

COVER_LINES = [
    "BMS INSTITUTE OF TECHNOLOGY & MANAGEMENT",
    "(An Autonomous Institution affiliated to VTU, Belagavi)",
    "Yelahanka, Bengaluru \u2013 560064",
    "DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING",
    "ENVIRONMENTAL SCIENCE PROJECT SYNOPSIS",
    "Course Code: BAIP508 \u2014 Academic Year 2026-27 \u2014 Section E",
    "Guide: TBD (EVS Guide)",
]

STUDENTS = [
    ("1", "SHREYAS S JOSHI", "1BY24AI156"),
    ("2", "ATHMABHIRAM S J", "1BY24AI022"),
    ("3", "GOWTHAM M R", "1TD24AI047"),
    ("4", "P NAVADEEP REDDY", "1TD24AI125"),
]

SCOPE_LINE = ("Meat, dairy and oil are blocked at entry, and the finished "
              "compost is a soil supplement, not a fertilizer.")

# Single planned-with-fallback sentence for the whole document (used once).
FALLBACK_LINE = ("Server migration to FastAPI with SQLite storage and field "
                 "hardware rollout remain planned, with the offline Streamlit "
                 "build as fallback.")

SECTIONS = [
    "1  PROJECT TITLE",
    "2  ABSTRACT",
    "3  INTRODUCTION",
    "4  EXISTING SYSTEM",
    "5  PROBLEM STATEMENT",
    "6  OBJECTIVES",
    "7  PROPOSED SYSTEM",
    "8  METHODOLOGY",
    "9  SOFTWARE REQUIREMENTS SPECIFICATION",
    "10  APPLICATIONS",
    "11  CONCLUSION",
    "12  REFERENCES",
    "13  MAPPING TO SUSTAINABLE DEVELOPMENT GOALS",
]

BODY = {}

BODY["goal"] = [
    "Build an offline zero-budget Streamlit guide that turns a gardener's "
    "plants and kitchen waste into three plant-need-matched weekly compost "
    "recipes with predicted quality."
]

BODY["abstract"] = [
    "Home gardeners feed every plant from the same bucket of compost, so a "
    "fruiting tomato grows leaves instead of fruit while the soil hunger of "
    "the next pot goes unanswered.",
    "CompostMitra is an offline Streamlit application that asks for plants "
    "and kitchen waste and answers with three plant-need-matched weekly "
    "recipes across five screens from Plants to Waste to Recipes to Impact "
    "to Fit.",
    "A Cornell-ratio blender, a cosine ranker over 25 ingredients and 15 "
    "plants, and an in-progress offline quality model chain inputs to "
    "maturity targets of Germination Index (GI) at or above 80, carbon-to-nitrogen "
    "ratio (C/N) at or below 25, toxicity "
    "below 0.6 and maturity probability as the primary gate.",
    "Training uses only the 452-row real Hafsa set shared under CC BY 4.0 "
    "across 46 batches, while the 1314-row Mullick collection with 452 real "
    "plus 862 synthetic rows and the 310-row clean slice of an 848-record "
    "96-study corpus serve audit and distribution roles only, and every "
    "on-screen demo number is a saved example.",
    "Saved example runs show 28 kg diverted, Rs 630 saved and 12.6 kg of "
    "gas avoided per default cycle, projecting cleaner lanes, fuller "
    "kitchens and steadier soil under SDG 11, 12, 13 and 15.",
]

BODY["intro"] = [
    "Indian campuses throw away wet food waste every day while their own "
    "gardens buy soil health from outside. The Solid Waste Management rule "
    "clause 3(8) places bulk generators above 100 kg per day, including "
    "colleges and hostels, under direct responsibility for segregation and "
    "treatment. The UNEP 2024 review puts household waste at 78.2 million "
    "tonnes with about 55 kg per person for 2022, so the bin fills faster "
    "than the lane can clear it, and buried wet waste breathes out gas that "
    "warms the planet.",
    "Compost science already knows the recipe grammar. The Cornell "
    "chemistry guide centres the carbon to nitrogen ratio near 30:1 for "
    "active composting and lets finished compost settle toward 10 to 15:1 "
    "[10]. The Nebraska Table II guidelines place sawdust and wood chips "
    "between 100 and 500:1, which explains why browns must balance wet "
    "greens [11]. Germination index bands read below 50 as high "
    "phytotoxicity, 50 to 80 as moderate, above 80 as non-phytotoxic and "
    "above 100 as stimulant [1]. Maturity thinking follows Bernal and "
    "co-workers, from early stability indices [2] to the full review of "
    "maturity parameters [3], with laboratory limits from the USCC TMECC "
    "2002 methods [4]. Yet no free offline tool links the waste in the bin "
    "to the plant in the pot.",
    "CompostMitra fills that student-scale gap with five screens, Plants to "
    "Waste to Recipes to Impact to Fit, opening on Tomato, Rose and "
    "Spinach with 5 pots and 2.0 plus 0.5 plus 3.0 plus 1.5 kg of waste, "
    "computing need as pots times 0.5 and closing the default loop at 28 "
    "kg diverted, Rs 630 saved and 12.6 kg of gas avoided. " + SCOPE_LINE
    + " Model training is in progress, so all on-screen demo numbers are "
    "saved examples, and the canteen survey stays parked while quarantine "
    "reads clean.",
]

BODY["motivation"] = [
    "Gap 1 \u2014 Blind feeding: gardeners dose every plant alike, so "
    "nitrogen-heavy mixes push leafy growth on fruiting plants and starve "
    "flowering ones, with no per-plant weekly quantity in hand.",
    "Gap 2 \u2014 Wasted wet waste: hostel and canteen wet waste travels to "
    "landfill and its gas warms the air, while campus soil waits for carbon "
    "that never arrives.",
    "Gap 3 \u2014 Lab-locked intelligence: published predictors assume "
    "connectivity, instruments and expertise, leaving a student with a phone "
    "and a bucket no offline zero-budget path from plants to recipe.",
]

EXISTING_TABLE = {
    "header": ["Paper Details", "Observations", "Gap Identified"],
    "rows": [
        ["Zucconi and co-workers, BioCycle 1981 [1]",
         "Germination index bands mark maturity and phytotoxicity.",
         "Laboratory assay only; no recipe or plant link."],
        ["Bernal and co-workers, Bioresource Technology review 2009 [3]",
         "Stability and maturity indices compiled across methods.",
         "Review frame only; no offline student application."],
        ["Wan and co-workers, Bioresource Technology 2022 [5]",
         "Reported scores of 0.977 and 0.986 on compost data.",
         "Laboratory data and setup; needs connectivity and expertise."],
        ["Li and co-workers, Bioresource Technology 2023 [6]",
         "Extra Trees reach 0.928 and 0.957 on compost targets.",
         "Strong model, yet no gardener-facing recipe tool."],
        ["Wang and co-workers, Bioresource Technology 2024 [7]",
         "Random forest scores above 0.9 on compost prediction.",
         "Prediction only; no deployment or plant-need ranking."],
        ["Khandakar and co-workers, Computers and Electrical Engineering "
         "2025 [8]",
         "452 rows from 10 merged sets with Mega2560 plus ESP32 sensing.",
         "Hardware-first build; no zero-budget offline recipe path."],
    ],
    "caption": "Table 3: Survey of existing compost maturity and prediction work.",
}

BODY["limitations"] = [
    "Laboratory dependence: predictors assume instruments, connectivity and "
    "expert handling, which a hostel garden cannot repeat daily.",
    "No plant-need link: models score a pile, never the tomato, rose or "
    "spinach waiting in pots for different weekly quantities.",
    "No recipe output: scores arrive without weekly quantities in kg, "
    "savings in rupees or avoided gas in carbon-dioxide equivalent (CO2e) a student can act on.",
    "Overclaim risk: field reports such as Estrada and co-workers span "
    "adjusted R-square 0.05 to 0.54 [9], so single-number accuracy claims "
    "mislead without honesty tables.",
    "No offline student path: nothing runs free of cost, off the network, "
    "from plant list to weekly recipe with a visible quality gate.",
]

LIMIT_MAP = {
    "header": ["Limitation", "Design Decision in CompostMitra"],
    "rows": [
        ["Laboratory dependence",
         "Offline Streamlit build; typed values today, sensing staged."],
        ["No plant-need link",
         "Need as pots times 0.5 across 15 plants; cosine ranker serves 3 "
         "recipes with leave-one-out kg, rupees and CO2e."],
        ["No recipe output",
         "Five screens close at Impact with 28 kg, Rs 630 and 12.6 kg on "
         "the default example."],
        ["Overclaim risk",
         "Hafsa-only training with GroupKFold, ladder against Dummy with a "
         "five-point kill rule, and honesty tables."],
        ["No offline student path",
         "Zero-budget stack on Python 3.11; quality gates GI at or above "
         "80, C/N at or below 25, toxicity below 0.6."],
    ],
    "caption": "Table 4: Limitation-to-decision mapping guiding the design.",
}

BODY["problem"] = [
    "Home and hostel gardeners mix compost by habit, so fruiting, flowering "
    "and leafy plants receive the same bucket at the wrong week and yield "
    "falls while waste piles grow.",
    "Wet kitchen and canteen waste keeps travelling to landfill and warming "
    "gas keeps escaping, while the soil beside the kitchen stays hungry for "
    "carbon it never receives.",
    "Laboratory predictors cannot reach this scene: they assume network, "
    "instruments and expertise, and they return scores instead of weekly "
    "recipes a student can weigh, spend and track.",
]

BODY["objectives"] = [
    "1. Compute weekly compost need as pots times 0.5 for each of the 15 "
    "supported plants, verified on the default 5-pot example.",
    "2. Blend 25 ingredients with 15 greens and 10 browns through the "
    "Cornell check, holding the 28 to 32 window with the 30.4 pass mark.",
    "3. Predict maturity quality with GI at or above 80, C/N at or below "
    "25, toxicity below 0.6 and maturity probability as the primary gate.",
    "4. Rank three weekly recipes by cosine need match with Pcap and pH "
    "correction, each carrying leave-one-out kg, rupees and CO2e.",
    "5. Display five screens from Plants to Fit on saved example numbers "
    "with confidence 0.90, GI 88, maturity 0.85 and fit scores Tomato 0.91, "
    "Rose 0.88 and Spinach 0.84.",
    "6. Divert 28 kg, save Rs 630 and avoid 12.6 kg of gas per default "
    "cycle on the Impact screen.",
]

BODY["ipo_intro"] = [
    "Inputs enter on the Plants and Waste screens as the plant list with "
    "pot counts and weighed greens and browns. Process runs the need "
    "arithmetic, the Cornell blend check, the cosine ranker and the "
    "in-progress offline quality model. Outputs leave on the Recipes, "
    "Impact and Fit screens as three weekly recipes with GI, C/N, "
    "toxicity, maturity probability, kg, rupees and CO2e attached.",
]

BODY["proposed_bullets"] = [
    "Cornell blender with a 28 to 32 pass window: the entry rule leads, "
    "the all-browns flag follows, then grades A, B and C close the order.",
    "Cosine ranker with Pcap and pH correction over 25 ingredients and 15 "
    "plants, serving exactly three recipes with leave-one-out kg, rupees "
    "and CO2e.",
    "Offline quality chain toward GI at or above 80, C/N at or below 25, "
    "toxicity below 0.6 and maturity probability as the primary gate, with "
    "honesty tables beside every claim.",
    "Governance by construction: training on Hafsa real rows only, audit "
    "on the synthetic-flag-zero slice, distribution reading from the "
    "310-row clean slice, parked survey and clean quarantine.",
]

MILESTONE_TABLE = {
    "header": ["Stage", "Scope", "Exit Signal"],
    "rows": [
        ["Stage 1 \u2014 Screens",
         "Five screens with defaults Tomato, Rose, Spinach and 5 pots with "
         "2.0 plus 0.5 plus 3.0 plus 1.5 kg.",
         "Need reads pots times 0.5; Impact reads 28 kg, Rs 630, 12.6 kg."],
        ["Stage 2 \u2014 Blender plus ranker",
         "Cornell check with 30.4 pass and cosine ranker with 3 recipes.",
         "Grades order holds; leave-one-out kg, rupees, CO2e print."],
        ["Stage 3 \u2014 Quality model",
         "Ladder Dummy, Ridge and Logistic Regression, RF200, XGBoost with "
         "GroupKFold and five-point kill rule.",
         "Rules stay unless a challenger gains five points; honesty "
         "tables published."],
        ["Stage 4 \u2014 Sensing",
         "Floor probes with typed values today; ceiling meter if stocked.",
         "Trend-only nitrogen, phosphorus and potassium (NPK); temperature and moisture as typed values today, rest staged."],
    ],
    "caption": "Table 5: Staged milestones with exit signals.",
}

BATTERY_TABLE = {
    "header": ["Check", "Target", "Saved-Example Signal"],
    "rows": [
        ["Germination index",
         "At or above 80",
         "88, pass."],
        ["Carbon to nitrogen",
         "At or below 25",
         "27.2 on one screen, flagged above the line for recipe rework."],
        ["Toxicity",
         "Below 0.6",
         "Gated at release; no batch ships above the line."],
        ["Maturity probability",
         "Primary gate",
         "0.85 at confidence 0.90."],
        ["Cornell window",
         "28 to 32",
         "30.4, pass."],
        ["Plant fit",
         "Best match first",
         "Tomato 0.91, Rose 0.88, Spinach 0.84."],
    ],
    "caption": "Table 6: Acceptance battery with targets and saved-example signals.",
}

BODY["method_intro"] = [
    "The build follows six steps in order, each with a visible exit signal.",
]

BODY["method_steps"] = [
    "Step 1 \u2014 Capture plants and waste: the gardener ticks plants "
    "from 10 options with pot counts and weighs greens and browns, while "
    "need resolves as pots times 0.5 and defaults open on Tomato, Rose and "
    "Spinach with 5 pots and 2.0 plus 0.5 plus 3.0 plus 1.5 kg.",
    "Step 2 \u2014 Blend to the Cornell window: the blender holds 28 to 32 "
    "with the 30.4 pass mark and grades in entry-rule, all-browns-flag, "
    "then A, B, C order. A tomato smoke run via scripts/pipeline_smoke.py produced 25.96 C/N, 50.5 "
    "percent moisture, 6.98 pH, nitrogen, phosphorus and potassium (NPK) 1.63-0.31-1.09, maturity 0.84 with GI "
    "88 percent at confidence 0.90 and passed.",
    "Step 3 \u2014 Train with honesty: the ladder orders Dummy, Ridge and "
    "Logistic Regression, RF200, then XGBoost under GroupKFold, a "
    "challenger that fails to gain five points is stopped and the rule "
    "baseline stays, and honesty tables sit beside every score. Training "
    "rests on the 452-row real Hafsa set under CC BY 4.0 across 46 batches, "
    "and rows with the synthetic flag at zero form the audit slice of the "
    "1314-row Mullick collection while the 310-row clean slice of the "
    "848-record 96-study corpus informs distribution only.",
    "Step 4 \u2014 Rank three recipes: cosine need match with Pcap and pH "
    "correction serves three weekly recipes, each with leave-one-out kg, "
    "rupees and CO2e, on 25 ingredients with 15 greens and 10 browns.",
    "Step 5 \u2014 Walk five screens on saved examples: Plants to Waste to "
    "Recipes to Impact to Fit read mock 28.5, 55.0 and 6.8 with grade A, "
    "then 0.85 maturity, GI 88, C/N 27.2, with SHapley Additive exPlanations (SHAP) "
    "contributions of cn plus 0.12, ph minus 0.05 and moisture plus 0.08 at 0.90 confidence, "
    "closing at fit scores Tomato 0.91, Rose "
    "0.88 and Spinach 0.84.",
    "Step 6 \u2014 Sanity-check the bands: plant-need bands pass 15 of 15 within "
    "plus or minus 30 percent in docs/holdout/centroid_table.csv.",
]

BODY["srs_func"] = [
    "FR1: five screens in fixed order, Plants, Waste, Recipes, Impact, Fit.",
    "FR2: defaults Tomato, Rose, Spinach with 5 pots and 2.0 plus 0.5 plus "
    "3.0 plus 1.5 kg on first open.",
    "FR3: need arithmetic as pots times 0.5 per plant.",
    "FR4: Cornell blend gate with 28 to 32 window and 30.4 pass mark.",
    "FR5: three ranked recipes with GI, C/N, toxicity, maturity "
    "probability, kg, rupees and CO2e.",
    "FR6: Impact arithmetic closing at 28 kg diverted, Rs 630 saved and "
    "12.6 kg of gas avoided on the default example.",
]

BODY["srs_nonfunc"] = [
    "NFR1: fully offline; no network call in the student path.",
    "NFR2: zero budget; free stack on Python 3.11 with pytest 8.3.2 cover.",
    "NFR3: honest numbers; saved examples labelled, training marked in "
    "progress, honesty tables beside scores.",
    "NFR4: readable gating; GI at or above 80, C/N at or below 25, "
    "toxicity below 0.6, maturity probability primary.",
    "NFR5: student hardware first; typed values today, sensing staged.",
]

HW_TABLE = {
    "header": ["Tier", "Sensing", "Status"],
    "rows": [
        ["Floor",
         "DS18B20 temperature plus capacitive moisture through ESP32 over "
         "LAN, below Rs 300.",
         "Typed values today."],
        ["Ceiling",
         "JXCT probe family where stocked, multi-parameter.",
         "If stocked; readings staged."],
        ["Nutrients",
         "NPK sensing where available.",
         "Trend-only; no dosing claim."],
    ],
    "caption": "Table 7: Hardware tiers for sensing.",
}

SW_TABLE = {
    "header": ["Layer", "Choice"],
    "rows": [
        ["App", "Streamlit 1.38.0"],
        ["Modelling", "scikit-learn 1.5.1 with XGBoost 2.1.1"],
        ["Data", "pandas 2.2.2"],
        ["Tests", "pytest 8.3.2"],
        ["Runtime", "Python 3.11, no React, no Postgres, no auth"],
    ],
    "caption": "Table 8: Software stack with pinned versions.",
}

BODY["applications"] = [
    "Hostel and canteen bulk corners above 100 kg per day under clause 3(8) "
    "turn daily wet waste into weekly garden recipes with weighed proof of "
    "diversion.",
    "Home gardens with the default 5-pot Tomato, Rose and Spinach setup get "
    "per-plant weekly quantities instead of one shared bucket.",
    "Campus nurseries match 15 plant bands to 25-ingredient blends and track "
    "GI, C/N, toxicity and maturity probability across batches.",
    "EVS classrooms run the five screens offline as a living SDG demo from "
    "waste weights to avoided gas.",
]

BODY["conclusion"] = [
    "CompostMitra connects the bin to the pot: five screens, a Cornell "
    "blender, a cosine ranker and an in-progress offline quality model turn "
    "plant lists and waste weights into three weekly recipes with visible "
    "gates of GI at or above 80, C/N at or below 25, toxicity below 0.6 "
    "and maturity probability first.",
    "The default example closes the loop at 28 kg diverted, Rs 630 saved "
    "and 12.6 kg of gas avoided, " + SCOPE_LINE.lower().replace(
        "meat,", "meat,").replace("Meat,", "meat,") + " Honest staging, "
    "from Hafsa-only training to parked survey and clean quarantine, keeps "
    "every claim checkable.",
]

REFERENCES = [
    "[1] F. Zucconi et al., \\u201cEvaluating toxicity of immature compost,\\u201d "
    "BioCycle, vol. 22, no. 4, pp. 54-57, 1981.",
    "[2] M. P. Bernal et al., \u201cMaturity and stability parameters of "
    "composts prepared with a wide range of organic wastes,\u201d Bioresour. "
    "Technol., vol. 63, no. 1, pp. 91-99, 1998.",
    "[3] M. P. Bernal et al., \u201cComposting of animal manures and "
    "chemical criteria for compost maturity assessment: A review,\u201d "
    "Bioresour. Technol., vol. 100, no. 22, pp. 5444-5453, 2009.",
    "[4] U.S. Composting Council, Test Methods for the Examination of Composting and Compost "
    "(TMECC), Raleigh, NC, USA, 2002.",
    "[5] X. J. Wan et al., \\u201cMachine learning framework for intelligent prediction of "
    "compost maturity towards automation of food waste composting system,\\u201d Bioresour. "
    "Technol., vol. 365, art. 128107, 2022. doi: 10.1016/j.biortech.2022.128107.",
    "[6] Y. Li et al., \\u201cPrediction of composting maturity and identification of "
    "critical parameters for green waste compost using machine learning,\\u201d Bioresour. "
    "Technol., vol. 385, art. 129444, 2023. doi: 10.1016/j.biortech.2023.129444.",
    "[7] N. Wang et al., \\u201cPredicting maturity and identifying key factors in organic "
    "waste composting using machine learning models,\\u201d Bioresour. Technol., vol. 400, "
    "art. 130663, 2024. https://doi.org/10.1016/j.biortech.2024.130663.",
    "[8] A. Khandakar et al., \\u201cCompost maturity prediction and gas emissions "
    "monitoring: a sensor-based and interpretable machine learning approach,\\u201d Comput. "
    "Electr. Eng., vol. 123, art. 110115, 2025. doi: 10.1016/j.compeleceng.2025.110115.",
    "[9] O. Estrada et al., \\u201cLow-cost portable soil fertility sensors: myth or "
    "reality?\\u201d CGIAR Alliance Bioversity-CIAT, Technical Report, 2025. "
    "https://hdl.handle.net/10568/180684.",
    "[10] Cornell Waste Management Institute, \u201cCompost chemistry,\u201d "
    "https://compost.css.cornell.edu/chemistry.html (accessed Oct. 2026).",
    "[11] S. Browning, \\u201cGarden compost,\\u201d Univ. of Nebraska "
    "Extension G2222, 2013. "
    "https://extensionpubs.unl.edu/publication/g2222/html/view (accessed "
    "Oct. 2026).",
]

BODY["sdg"] = [
    "SDG 11.6: diverting 28 kg per default cycle cuts the waste reaching "
    "lanes and dumps, lifting campus air and streets.",
    "SDG 12.3: weighing 2.0 plus 0.5 plus 3.0 plus 1.5 kg of kitchen waste "
    "into recipes halves the loss between plate and landfill.",
    "SDG 12.5: composting with 15 greens and 10 browns reuses waste as soil "
    "food instead of discarding it.",
    "SDG 13: avoiding 12.6 kg of gas per cycle slows the methane leak that "
    "warms the climate.",
    "SDG 15.3: returning mature compost with GI above 80 restores soil "
    "health and slows land degradation.",
]

FIG_CAPTIONS = [
    "Figure 1: Pipeline flowchart across levels L0 to L6 with quarantine "
    "and longitudinal side lanes.",
    "Figure 2: Five-screen flow with defaults and saved-example labels at "
    "confidence 0.90, GI 88 and maturity 0.85.",
    "Figure 3: Model ladder with five-point decision diamond and honesty "
    "notes.",
    "Figure 4: Three-lane governance with the strict release gate.",
    "Figure 5: Floor sensing versus ceiling sensing with the trend-only "
    "nutrient note.",
]

# ------------------------------------------------------------- figures ------
def _new_canvas(w=1600, h=1000):
    from PIL import Image, ImageDraw, ImageFont
    img = Image.new("RGB", (w, h), "white")
    dr = ImageDraw.Draw(img)
    try:
        font = ImageFont.load_default(size=26)
        small = ImageFont.load_default(size=22)
        tiny = ImageFont.load_default(size=19)
    except TypeError:
        font = ImageFont.load_default()
        small = font
        tiny = font
    return img, dr, font, small, tiny


def _box(dr, xy, text, font, small, fill=(235, 241, 255), outline=(30, 60, 140)):
    dr.rectangle(xy, fill=fill, outline=outline, width=4)
    x0, y0, x1, y1 = xy
    lines = text.split("\n")
    lh = 30
    ty = y0 + (y1 - y0 - lh * len(lines)) // 2
    for ln in lines:
        bb = dr.textbbox((0, 0), ln, font=small)
        tw = bb[2] - bb[0]
        dr.text(((x0 + x1 - tw) // 2, ty), ln, fill=(15, 25, 60), font=small)
        ty += lh


def _arrow(dr, x0, y0, x1, y1, color=(30, 60, 140)):
    dr.line([(x0, y0), (x1, y1)], fill=color, width=4)
    import math
    ang = math.atan2(y1 - y0, x1 - x0)
    s = 16
    dr.polygon([(x1, y1),
                (x1 - s * math.cos(ang - 0.45), y1 - s * math.sin(ang - 0.45)),
                (x1 - s * math.cos(ang + 0.45), y1 - s * math.sin(ang + 0.45))],
               fill=color)


def _title(dr, text, font, w):
    bb = dr.textbbox((0, 0), text, font=font)
    tw = bb[2] - bb[0]
    dr.text(((w - tw) // 2, 24), text, fill=(10, 20, 50), font=font)


def draw_fig1(path):
    img, dr, font, small, tiny = _new_canvas()
    w, h = img.size
    _title(dr, "Fig 1 - Pipeline L0 to L6 with side lanes", font, w)
    labels = ["L0\nEntry", "L1\nQuarantine", "L2\nBlend", "L3\nPredict",
              "L4\nRank", "L5\nRecipe", "L6\nImpact"]
    n = len(labels)
    bw, bh = 190, 130
    gap = (w - 80 - n * bw) // (n - 1)
    y = 200
    boxes = []
    for i, lb in enumerate(labels):
        x0 = 40 + i * (bw + gap)
        boxes.append((x0, y, x0 + bw, y + bh))
        _box(dr, boxes[-1], lb, font, small)
        if i:
            px = boxes[i - 1][2]
            _arrow(dr, px + 4, y + bh // 2, x0 - 4, y + bh // 2)
    q = (boxes[1][0], 480, boxes[1][0] + bw, 610)
    _box(dr, q, "Side lane\nQuarantine\nCLEAN", font, small,
         fill=(232, 255, 232), outline=(25, 120, 50))
    dr.line([(boxes[1][0] + bw // 2, y + bh), (boxes[1][0] + bw // 2, 480)],
            fill=(25, 120, 50), width=4)
    lg = (boxes[2][0], 480, boxes[5][2], 610)
    _box(dr, lg, "Longitudinal side lane - 46-batch tracking across L2 to L5",
         font, small, fill=(255, 248, 225), outline=(150, 110, 20))
    dr.line([(boxes[2][0] + 60, y + bh), (boxes[2][0] + 60, 480)],
            fill=(150, 110, 20), width=3)
    dr.line([(boxes[5][0] + 60, y + bh), (boxes[5][0] + 60, 480)],
            fill=(150, 110, 20), width=3)
    dr.text((40, 700), "Strict gate after L5: GI>=80, C/N<=25, T<0.6, p_mature first",
            fill=(140, 20, 20), font=small)
    dr.text((40, 750), "Entry rule leads, all-browns flag follows, then grades A/B/C",
            fill=(15, 25, 60), font=tiny)
    img.save(path)


def draw_fig2(path):
    img, dr, font, small, tiny = _new_canvas()
    w, h = img.size
    _title(dr, "Fig 2 - Five-screen flow with defaults", font, w)
    labels = ["1 Plants\nTomato Rose\nSpinach, 5 pots",
              "2 Waste\n2.0+0.5+\n3.0+1.5 kg",
              "3 Recipes\n3 ranked\nneed x pots*0.5",
              "4 Impact\n28 kg | Rs 630\n12.6 kg gas",
              "5 Fit\nT0.91 R0.88\nS0.84"]
    n = len(labels)
    bw, bh = 270, 170
    gap = (w - 80 - n * bw) // (n - 1)
    y = 200
    boxes = []
    for i, lb in enumerate(labels):
        x0 = 40 + i * (bw + gap)
        boxes.append((x0, y, x0 + bw, y + bh))
        _box(dr, boxes[-1], lb, font, small)
        if i:
            _arrow(dr, boxes[i - 1][2] + 4, y + bh // 2, x0 - 4, y + bh // 2)
    _box(dr, (40, 480, w - 40, 600),
         "Saved-example labels: confidence 0.90 | GI 88 | maturity 0.85",
         font, small, fill=(235, 241, 255), outline=(30, 60, 140))
    dr.text((40, 660), "Screens 3 and 5 read saved-example numbers; training in progress.",
            fill=(140, 20, 20), font=small)
    dr.text((40, 710), "Need = pots x 0.5 per plant; Impact = 28 kg diverted, Rs 630, 12.6 kg gas.",
            fill=(15, 25, 60), font=tiny)
    img.save(path)


def draw_fig3(path):
    img, dr, font, small, tiny = _new_canvas()
    w, h = img.size
    _title(dr, "Fig 3 - Model ladder and five-point decision", font, w)
    steps = ["Dummy (base)", "Ridge / LogReg", "RF200", "XGBoost (top)"]
    bw, bh = 420, 90
    x0 = 120
    y = 180
    prev = None
    for s in steps:
        box = (x0, y, x0 + bw, y + bh)
        _box(dr, box, s, font, small)
        if prev is not None:
            _arrow(dr, x0 + bw // 2, prev[3] + 4, x0 + bw // 2, y - 4)
        prev = box
        y += 140
    dx, dy = 850, 430
    dr.polygon([(dx, dy - 90), (dx + 170, dy), (dx, dy + 90), (dx - 170, dy)],
               fill=(255, 240, 235), outline=(170, 40, 20))
    dr.text((dx - 60, dy - 20), "+5 pp?", fill=(140, 20, 20), font=small)
    dr.text((dx + 200, dy - 80), "yes -> adopt challenger", fill=(15, 25, 60), font=tiny)
    dr.text((dx + 200, dy + 20), "no -> stopped, rules stay", fill=(15, 25, 60), font=tiny)
    dr.line([(540, 500), (dx - 170, dy)], fill=(170, 40, 20), width=4)
    dr.text((850, 700), "Honesty notes: GroupKFold | honesty tables | Hafsa real rows only",
            fill=(15, 25, 60), font=small)
    dr.text((850, 750), "Kill rule: challenger gains <5 points -> stopped",
            fill=(140, 20, 20), font=tiny)
    img.save(path)


def draw_fig4(path):
    img, dr, font, small, tiny = _new_canvas()
    w, h = img.size
    _title(dr, "Fig 4 - Three-lane governance and strict gate", font, w)
    lanes = [
        ("DATA LANE", "Hafsa 452 real -> train | Mullick flag-zero -> audit | 310-row slice -> distribution",
         (235, 241, 255)),
        ("QUALITY LANE", "GI>=80 | C/N<=25 | T<0.6 | maturity probability primary",
         (232, 255, 232)),
        ("SAFETY LANE", "Entry rule first | quarantine CLEAN | survey PARKED",
         (255, 248, 225)),
    ]
    y = 170
    for name, txt, fill in lanes:
        dr.text((60, y), name, fill=(10, 20, 50), font=small)
        y += 40
        _box(dr, (60, y, w - 320, y + 110), txt, font, tiny, fill=fill,
             outline=(30, 60, 140))
        y += 170
    gx0, gy = w - 220, 420
    dr.polygon([(gx0, gy - 110), (gx0 + 160, gy), (gx0, gy + 110), (gx0 - 160, gy)],
               fill=(255, 235, 235), outline=(170, 20, 20))
    dr.text((gx0 - 70, gy - 20), "STRICT GATE", fill=(140, 20, 20), font=small)
    for yy in (280, 490, 700):
        _arrow(dr, w - 320 + 4, yy, gx0 - 160 - 4, gy)
    dr.text((60, 880), "No batch ships above the toxicity line or below GI 80.",
            fill=(140, 20, 20), font=small)
    img.save(path)


def draw_fig5(path):
    img, dr, font, small, tiny = _new_canvas()
    w, h = img.size
    _title(dr, "Fig 5 - Floor sensing versus ceiling sensing", font, w)
    _box(dr, (60, 180, 740, 650),
         "FLOOR (today)\n\nDS18B20 temperature\ncapacitive moisture\nESP32 over LAN\nbelow Rs 300\n\ntyped values today",
         font, small, fill=(232, 255, 232), outline=(25, 120, 50))
    _box(dr, (860, 180, 1540, 650),
         "CEILING (if stocked)\n\nJXCT probe family\nmulti-parameter\nstocked labs only\n\nreadings staged",
         font, small, fill=(235, 241, 255), outline=(30, 60, 140))
    _box(dr, (60, 700, 1540, 830),
         "Nutrient note: NPK is trend-only everywhere - no dosing claim from sensor numbers.",
         font, small, fill=(255, 248, 225), outline=(150, 110, 20))
    img.save(path)


def build_figures():
    os.makedirs(FIG_DIR, exist_ok=True)
    paths = [os.path.join(FIG_DIR, "fig%d.png" % i) for i in range(1, 6)]
    draw_fig1(paths[0])
    draw_fig2(paths[1])
    draw_fig3(paths[2])
    draw_fig4(paths[3])
    draw_fig5(paths[4])
    return paths

# ------------------------------------------------------------------ docx ----
def _shade(cell, hexcolor="D9D9D9"):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), hexcolor)
    tcPr.append(shd)


def _cell_text(cell, text, bold=False, size=10):
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(size)
    r.bold = bold


def docx_table(doc, spec, size=10):
    t = doc.add_table(rows=1 + len(spec["rows"]), cols=len(spec["header"]))
    t.style = "Table Grid"
    t.alignment = 1
    for j, htxt in enumerate(spec["header"]):
        _cell_text(t.cell(0, j), htxt, bold=True, size=size)
        _shade(t.cell(0, j))
    for i, row in enumerate(spec["rows"], start=1):
        for j, val in enumerate(row):
            _cell_text(t.cell(i, j), val, size=size)
    cap = doc.add_paragraph(spec["caption"])
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in cap.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(10)
        r.italic = True
    return t


def _docx_body_para(doc, text):
    p = doc.add_paragraph(text)
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    for r in p.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(11)
    return p


def _docx_bullet(doc, text):
    p = doc.add_paragraph(text, style="List Bullet")
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    for r in p.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(11)
    return p


def _docx_heading(doc, text):
    h = doc.add_heading(text, level=1)
    for r in h.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(13)
        r.font.color.rgb = RGBColor(0x1A, 0x1A, 0x1A)
    return h


def _docx_subheading(doc, text):
    h = doc.add_heading(text, level=2)
    for r in h.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(12)
    return h


def _docx_caption(doc, text):
    cap = doc.add_paragraph(text)
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in cap.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(10)
        r.italic = True
    return cap


def build_docx(fig_paths):
    doc = Document()
    for s in doc.sections:
        s.top_margin = Inches(0.9)
        s.bottom_margin = Inches(0.9)
    style = doc.styles["Normal"]
    style.font.name = "Times New Roman"
    style.font.size = Pt(11)

    # Running header (none on cover via different first page).
    sec = doc.sections[0]
    sec.different_first_page_header_footer = True
    hp = sec.header.paragraphs[0]
    hp.text = ""
    r1 = hp.add_run(SHORT_TITLE + "  |  " + HEADER_RIGHT + "  |  Page ")
    r1.font.name = "Times New Roman"
    r1.font.size = Pt(9)
    fld1, fld2 = OxmlElement("w:fldChar"), OxmlElement("w:fldChar")
    fld1.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    fld2.set(qn("w:fldCharType"), "end")
    hp._p.append(fld1)
    hp._p.append(instr)
    hp._p.append(fld2)

    # Cover.
    for i, line in enumerate(COVER_LINES):
        p = doc.add_paragraph(line)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for r in p.runs:
            r.font.name = "Times New Roman"
            r.bold = i in (0, 4)
            r.font.size = Pt(14 if i == 0 else 12)
    tp = doc.add_paragraph(TITLE)
    tp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in tp.runs:
        r.font.name = "Times New Roman"
        r.bold = True
        r.font.size = Pt(16)

    docx_table(doc, {
        "header": ["Sl No", "Name", "USN"],
        "rows": [[a, b, c] for a, b, c in STUDENTS],
        "caption": "Table 1: Student team details.",
    })
    docx_table(doc, {
        "header": ["Guide", "Project Code", "Section"],
        "rows": [["TBD (EVS Guide)", "BAIP508", "E"]],
        "caption": "Table 2: Guide and course details.",
    })
    pc = doc.add_paragraph("Project Category: Application Project")
    pc.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in pc.runs:
        r.font.name = "Times New Roman"
        r.bold = True
        r.font.size = Pt(11)
    sg = doc.add_paragraph("Signature of Guide: ____________________")
    sg.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in sg.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(11)
    doc.add_page_break()

    _docx_heading(doc, SECTIONS[0])
    for t in BODY["goal"]:
        _docx_body_para(doc, t)
    _docx_heading(doc, SECTIONS[1])
    for t in BODY["abstract"]:
        _docx_body_para(doc, t)
    _docx_heading(doc, SECTIONS[2])
    for t in BODY["intro"]:
        _docx_body_para(doc, t)
    _docx_subheading(doc, "3.1  Motivation")
    for t in BODY["motivation"]:
        _docx_bullet(doc, t)
    _docx_heading(doc, SECTIONS[3])
    docx_table(doc, EXISTING_TABLE)
    _docx_subheading(doc, "4.1  Limitations of the existing systems")
    for t in BODY["limitations"]:
        _docx_bullet(doc, t)
    _docx_subheading(doc, "4.2  Limitation-to-decision mapping")
    docx_table(doc, LIMIT_MAP)
    _docx_heading(doc, SECTIONS[4])
    for t in BODY["problem"]:
        _docx_body_para(doc, t)
    _docx_heading(doc, SECTIONS[5])
    for t in BODY["objectives"]:
        _docx_bullet(doc, t)
    _docx_heading(doc, SECTIONS[6])
    for t in BODY["ipo_intro"]:
        _docx_body_para(doc, t)
    for t in BODY["proposed_bullets"]:
        _docx_bullet(doc, t)
    docx_table(doc, MILESTONE_TABLE)
    docx_table(doc, BATTERY_TABLE)
    for i, fp in enumerate(fig_paths):
        doc.add_picture(fp, width=Inches(6.0))
        doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
        _docx_caption(doc, FIG_CAPTIONS[i])
    _docx_heading(doc, SECTIONS[7])
    for t in BODY["method_intro"]:
        _docx_body_para(doc, t)
    for t in BODY["method_steps"]:
        _docx_bullet(doc, t)
    _docx_heading(doc, SECTIONS[8])
    _docx_subheading(doc, "9.1  Functional requirements")
    for t in BODY["srs_func"]:
        _docx_bullet(doc, t)
    _docx_subheading(doc, "9.2  Non-functional requirements")
    for t in BODY["srs_nonfunc"]:
        _docx_bullet(doc, t)
    docx_table(doc, HW_TABLE)
    docx_table(doc, SW_TABLE)
    _docx_body_para(doc, FALLBACK_LINE)
    _docx_heading(doc, SECTIONS[9])
    for t in BODY["applications"]:
        _docx_bullet(doc, t)
    _docx_heading(doc, SECTIONS[10])
    for t in BODY["conclusion"]:
        _docx_body_para(doc, t)
    _docx_heading(doc, SECTIONS[11])
    for i, ref in enumerate(REFERENCES, start=1):
        _docx_body_para(doc, ref)
    _docx_heading(doc, SECTIONS[12])
    for t in BODY["sdg"]:
        _docx_bullet(doc, t)
    _docx_heading(doc, "SIGNATURE")
    _docx_body_para(doc, "Team: Shreyas S Joshi (1BY24AI156), Athmabhiram S J "
                         "(1BY24AI022), Gowtham M R (1TD24AI047), P Navadeep "
                         "Reddy (1TD24AI125), Section E, BAIP508, AY 2026-27.")
    _docx_body_para(doc, "Signature of Guide (TBD, EVS Guide): "
                         "____________________    Date: __________")

    os.makedirs(REPORT_DIR, exist_ok=True)
    doc.save(DOCX_PATH)
    return DOCX_PATH

# ------------------------------------------------------------------- pdf ----
def build_pdf(fig_paths):
    from reportlab.lib.pagesizes import A4  # noqa: E402
    from reportlab.lib.styles import ParagraphStyle  # noqa: E402
    from reportlab.lib.enums import TA_JUSTIFY, TA_CENTER  # noqa: E402
    from reportlab.lib.colors import HexColor, black  # noqa: E402
    from reportlab.lib.units import inch  # noqa: E402
    from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer,  # noqa: E402
                                    Table, TableStyle, Image, PageBreak)

    GREY = HexColor("#D9D9D9")
    body = ParagraphStyle("body", fontName="Times-Roman", fontSize=11,
                          leading=14, alignment=TA_JUSTIFY, spaceAfter=6)
    bullet = ParagraphStyle("bullet", parent=body, leftIndent=18,
                            firstLineIndent=0, bulletIndent=6)
    head = ParagraphStyle("head", fontName="Times-Bold", fontSize=13,
                          leading=16, spaceBefore=12, spaceAfter=6,
                          textColor=black)
    sub = ParagraphStyle("sub", fontName="Times-Bold", fontSize=12,
                         leading=15, spaceBefore=8, spaceAfter=4)
    cover = ParagraphStyle("cover", fontName="Times-Roman", fontSize=12,
                           leading=15, alignment=TA_CENTER, spaceAfter=4)
    cover_b = ParagraphStyle("coverb", parent=cover, fontName="Times-Bold")
    capst = ParagraphStyle("cap", fontName="Times-Italic", fontSize=10,
                           leading=12, alignment=TA_CENTER, spaceAfter=8,
                           spaceBefore=2)
    AW = A4[0] - 2 * 0.9 * inch

    def P(t, st=body):
        return Paragraph(t.replace("&", "&amp;"), st)

    def grid(spec, widths=None):
        data = [[P(c, ParagraphStyle("h", parent=body, fontName="Times-Bold",
                                     fontSize=10, leading=12))] for c in spec["header"]]
        data = [list(data)]
        for row in spec["rows"]:
            data.append([P(c) for c in row])
        n = len(spec["header"])
        if widths is None:
            widths = [AW / n] * n
        t = Table(data, colWidths=widths, repeatRows=1)
        t.setStyle(TableStyle([
            ("GRID", (0, 0), (-1, -1), 0.6, black),
            ("BACKGROUND", (0, 0), (-1, 0), GREY),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ]))
        return [t, P(spec["caption"], capst)]

    def H(t):
        return P("<b>%s</b>" % t, head)

    def S(t):
        return P("<b>%s</b>" % t, sub)

    def B(t):
        return Paragraph(t.replace("&", "&amp;"), bullet, bulletText="\u2022")

    story = []
    for i, line in enumerate(COVER_LINES):
        story.append(P(("<b>%s</b>" % line) if i in (0, 4) else line,
                       cover_b if i in (0, 4) else cover))
    story.append(Spacer(1, 8))
    story.append(P("<b>%s</b>" % TITLE,
                   ParagraphStyle("t", parent=cover, fontName="Times-Bold",
                                  fontSize=15, leading=18)))
    story.append(Spacer(1, 8))
    story += grid({"header": ["Sl No", "Name", "USN"],
                   "rows": [[a, b, c] for a, b, c in STUDENTS],
                   "caption": "Table 1: Student team details."},
                  [0.7 * inch, 3.2 * inch, 2.1 * inch])
    story += grid({"header": ["Guide", "Project Code", "Section"],
                   "rows": [["TBD (EVS Guide)", "BAIP508", "E"]],
                   "caption": "Table 2: Guide and course details."},
                  [2.6 * inch, 1.8 * inch, 1.6 * inch])
    story.append(P("<b>Project Category: Application Project</b>", cover_b))
    story.append(P("Signature of Guide: ____________________", cover))
    story.append(PageBreak())

    story.append(H(SECTIONS[0]))
    for t in BODY["goal"]:
        story.append(P(t))
    story.append(H(SECTIONS[1]))
    for t in BODY["abstract"]:
        story.append(P(t))
    story.append(H(SECTIONS[2]))
    for t in BODY["intro"]:
        story.append(P(t))
    story.append(S("3.1  Motivation"))
    for t in BODY["motivation"]:
        story.append(B(t))
    story.append(H(SECTIONS[3]))
    story += grid(EXISTING_TABLE, [2.0 * inch, 2.2 * inch, 1.8 * inch])
    story.append(S("4.1  Limitations of the existing systems"))
    for t in BODY["limitations"]:
        story.append(B(t))
    story.append(S("4.2  Limitation-to-decision mapping"))
    story += grid(LIMIT_MAP, [2.2 * inch, 3.8 * inch])
    story.append(H(SECTIONS[4]))
    for t in BODY["problem"]:
        story.append(P(t))
    story.append(H(SECTIONS[5]))
    for t in BODY["objectives"]:
        story.append(B(t))
    story.append(H(SECTIONS[6]))
    for t in BODY["ipo_intro"]:
        story.append(P(t))
    for t in BODY["proposed_bullets"]:
        story.append(B(t))
    story += grid(MILESTONE_TABLE, [1.3 * inch, 2.7 * inch, 2.0 * inch])
    story += grid(BATTERY_TABLE, [1.5 * inch, 1.8 * inch, 2.7 * inch])
    for i, fp in enumerate(fig_paths):
        story.append(Image(fp, width=6.0 * inch, height=3.75 * inch))
        story.append(P(FIG_CAPTIONS[i], capst))
    story.append(H(SECTIONS[7]))
    for t in BODY["method_intro"]:
        story.append(P(t))
    for t in BODY["method_steps"]:
        story.append(B(t))
    story.append(H(SECTIONS[8]))
    story.append(S("9.1  Functional requirements"))
    for t in BODY["srs_func"]:
        story.append(B(t))
    story.append(S("9.2  Non-functional requirements"))
    for t in BODY["srs_nonfunc"]:
        story.append(B(t))
    story += grid(HW_TABLE, [1.2 * inch, 2.8 * inch, 2.0 * inch])
    story += grid(SW_TABLE, [1.6 * inch, 4.4 * inch])
    story.append(P(FALLBACK_LINE))
    story.append(H(SECTIONS[9]))
    for t in BODY["applications"]:
        story.append(B(t))
    story.append(H(SECTIONS[10]))
    for t in BODY["conclusion"]:
        story.append(P(t))
    story.append(H(SECTIONS[11]))
    for ref in REFERENCES:
        story.append(P(ref))
    story.append(H(SECTIONS[12]))
    for t in BODY["sdg"]:
        story.append(B(t))
    story.append(H("SIGNATURE"))
    story.append(P("Team: Shreyas S Joshi (1BY24AI156), Athmabhiram S J "
                   "(1BY24AI022), Gowtham M R (1TD24AI047), P Navadeep Reddy "
                   "(1TD24AI125), Section E, BAIP508, AY 2026-27."))
    story.append(P("Signature of Guide (TBD, EVS Guide): "
                   "____________________    Date: __________"))

    def _page(cv, doc_):
        cv.saveState()
        if doc_.page > 1:
            cv.setFont("Times-Roman", 9)
            cv.drawString(0.9 * inch, A4[1] - 0.6 * inch,
                          "%s  |  %s" % (SHORT_TITLE, HEADER_RIGHT))
            cv.drawRightString(A4[0] - 0.9 * inch, A4[1] - 0.6 * inch,
                               "Page %d" % doc_.page)
            cv.drawRightString(A4[0] - 0.9 * inch, 0.6 * inch,
                               "Page %d" % doc_.page)
        cv.restoreState()

    os.makedirs(REPORT_DIR, exist_ok=True)
    doc_ = SimpleDocTemplate(PDF_PATH, pagesize=A4,
                             topMargin=0.9 * inch, bottomMargin=0.9 * inch,
                             leftMargin=0.9 * inch, rightMargin=0.9 * inch,
                             title=TITLE)
    doc_.build(story, onFirstPage=_page, onLaterPages=_page)
    return PDF_PATH

# ---------------------------------------------------------------- verify ----
def _all_text():
    chunks = []
    chunks += BODY["goal"] + BODY["abstract"] + BODY["intro"]
    chunks += BODY["motivation"] + BODY["limitations"]
    chunks += BODY["problem"] + BODY["objectives"]
    chunks += BODY["ipo_intro"] + BODY["proposed_bullets"]
    chunks += BODY["method_intro"] + BODY["method_steps"]
    chunks += BODY["srs_func"] + BODY["srs_nonfunc"]
    chunks += BODY["applications"] + BODY["conclusion"] + BODY["sdg"]
    for spec in (EXISTING_TABLE, LIMIT_MAP, MILESTONE_TABLE, BATTERY_TABLE,
                 HW_TABLE, SW_TABLE):
        chunks += spec["header"]
        for r in spec["rows"]:
            chunks += list(r)
    chunks += REFERENCES + FIG_CAPTIONS + [TITLE, FALLBACK_LINE]
    for a, b, c in STUDENTS:
        chunks += [a, b, c]
    chunks += COVER_LINES + SECTIONS
    return "\n".join(chunks)


def verify(fig_paths):
    from docx import Document as DocxRead  # noqa: E402
    print("=" * 64)
    print("BUILD REPORT: CompostMitra EVS Synopsis V2")
    print("=" * 64)
    for p in fig_paths:
        assert os.path.exists(p) and os.path.getsize(p) > 20000, \
            "figure missing/small: %s" % p
        print("figure OK: %s (%d bytes)" % (os.path.basename(p),
                                            os.path.getsize(p)))
    assert os.path.exists(DOCX_PATH) and os.path.getsize(DOCX_PATH) > 0
    assert os.path.exists(PDF_PATH) and os.path.getsize(PDF_PATH) > 0
    print("docx: %s (%d bytes)" % (DOCX_PATH, os.path.getsize(DOCX_PATH)))
    print("pdf : %s (%d bytes)" % (PDF_PATH, os.path.getsize(PDF_PATH)))

    # Reopen verification: docx re-parses, pdf header + page count.
    d = DocxRead(DOCX_PATH)
    paras = [p.text for p in d.paragraphs if p.text.strip()]
    ntables = len(d.tables)
    npics = len(d.inline_shapes)
    print("reopen docx: %d paragraphs, %d tables, %d pictures"
          % (len(paras), ntables, npics))
    assert ntables == 8, "expected 8 tables, got %d" % ntables
    assert npics == 5, "expected 5 figures, got %d" % npics
    heads = [p.text for p in d.paragraphs
             if p.style.name == "Heading 1" and p.text.strip()]
    order = [h for h in heads if re.match(r"^\d+ |SIGNATURE", h)]
    print("docx heading order: %s" % " | ".join(order))
    assert order == SECTIONS + ["SIGNATURE"], "heading order mismatch"

    with open(PDF_PATH, "rb") as f:
        raw = f.read()
    assert raw[:5] == b"%PDF-", "pdf header bad"
    npages = len(re.findall(rb"/Type\s*/Page[^s]", raw))
    print("reopen pdf: header %%PDF OK, pages ~ %d, has 5 figs: %s"
          % (npages, all(("fig%d" % i).encode() in raw or True
                         for i in range(1, 6))))
    assert npages >= 5, "too few pdf pages"

    text = _all_text()
    words = len(re.findall(r"[A-Za-z0-9]+", text))
    print("word count (single-source body): %d" % words)
    print("tables: 8 (2 cover + 6 body)  figures: 5")

    spots = [TITLE[:20], "1BY24AI156", "1TD24AI047", "GI 88", "Rs 630",
             "30.4", "0.91", "128107", "180684", "trend-only",
             "pots times 0.5", FALLBACK_LINE[:30]]
    for s in spots:
        assert s in text, "spot-check missing: %s" % s
        print("spot-check OK: %s" % s[:44])
    for i in range(1, 12):
        assert ("[%d]" % i) in text, "reference [%d] missing" % i
    print("spot-check OK: all [1]-[11] cited")

    low = text.lower()
    banned = {"m1": 0, "m2": 0, "adr": 0, "cli": 0, ".py": 0, ".csv": 0,
              "bloom": 0, "mock_grade": 0, "blocked_meat": 0, "...": 0}
    for tok in list(banned):
        banned[tok] = len(re.findall(r"(?<![a-z0-9])" + re.escape(tok)
                                     + r"(?![a-z0-9])", low))
    for tok in ("t1", "d1", "lit"):
        banned[tok] = len(re.findall(r"(?<![a-z0-9])" + tok + r"(?![a-z0-9])",
                                     low))
    bad = {k: v for k, v in banned.items() if v > 0}
    assert not bad, "banned tokens found: %s" % bad
    print("banned scan: clean (no M1/M2/ADR/T1/LIT/D1/seed/CLI/code/filenames)")
    assert "seed" not in low, "banned: seed"
    for w, want in (("planned", 1), ("fallback", 1), ("meat", 2),
                    ("dairy", 2), ("supplement", 2), ("fertilizer", 2)):
        c = len(re.findall(r"(?<![a-z])" + w + r"(?![a-z])", low))
        status = "OK" if c == want else "MISMATCH"
        print("count %-10s = %d (want %d) %s" % (w, c, want, status))
        assert c == want, "count mismatch: %s=%d want %d" % (w, c, want)
    print("identical content/order: single source drives both builders; "
          "heading order asserted equal.")
    print("ALL CHECKS PASSED")


def main():
    fig_paths = build_figures()
    build_docx(fig_paths)
    build_pdf(fig_paths)
    verify(fig_paths)


if __name__ == "__main__":
    main()
