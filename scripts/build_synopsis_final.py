"""Build EVS_Synopsis_FINAL.docx + EVS_Synopsis_FINAL.pdf from ONE content model.

Fresh prose (not a copy of v1). python-docx + reportlab only.
Identical section order and content in both files; reopen-verification printed.
"""
import os
import re
import subprocess
import sys

try:
    import docx  # noqa: F401
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "python-docx"])
try:
    import reportlab  # noqa: F401
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "reportlab"])

from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.shared import Pt

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (BaseDocTemplate, Frame, PageTemplate, Paragraph,
                                Spacer, Table, TableStyle)

BASE = r"C:\Users\athma\OneDrive\Desktop\my projects\compost-mitra"
OUT_DOCX = os.path.join(BASE, ".omo", "report", "EVS_Synopsis_FINAL.docx")
OUT_PDF = os.path.join(BASE, ".omo", "report", "EVS_Synopsis_FINAL.pdf")

TITLE = ("Offline Artificial Intelligence System for Compost Maturity Prediction "
         "with Plant-Matched Recipe Recommendation")
SHORT_TITLE = "Offline AI System for Compost Maturity Prediction"
RUN_CENTER = "Dept of AI & ML, BMSIT&M 2026-27"

# ---------------------------------------------------------------- content model
# block kinds: cover-line, h1, h2, body, bullets, numbered, table, figure
COVER_LINES = [
    "BMS INSTITUTE OF TECHNOLOGY AND MANAGEMENT",
    "(An Autonomous Institute affiliated to VTU, Belagavi, Approved by AICTE New Delhi)",
    "Yelahanka, Bengaluru 560064",
    "Department of Artificial Intelligence and Machine Learning",
    "Environmental Science Project Synopsis - BAIP508",
    "Academic Year 2026-27",
    "Section and Batch No: [FILL]",
    "Guide Name: [FILL]",
    "Submission Date: [FILL]",
]
STUDENTS = [
    ("Sl No", "USN", "Name"),
    ("1", "1BY24AI156", "Shreyas S Joshi"),
    ("2", "1BY24AI022", "Athmabhiram S J"),
    ("3", "1BY24AI047", "Gowtham M R"),
    ("4", "1TD24AI125", "P Navadeep Reddy"),
]

SUPPLEMENT = ("Compost is presented throughout as a soil-building supplement, "
              "never as a replacement for balanced fertilisation.")
BLOCKNOTE = ("Meat, dairy and oily foods are blocked at input on every recipe path.")

B = []  # content blocks in order


def h1(t):
    B.append(("h1", t))


def h2(t):
    B.append(("h2", t))


def body(t):
    B.append(("body", t))


def bullets(items):
    B.append(("bullets", items))


def numbered(items):
    B.append(("numbered", items))


def table(header, rows, caption):
    B.append(("table", header, rows, caption))


def figure(boxtext, caption):
    B.append(("figure", boxtext, caption))


# ---------------- 1 Initial Project Proposal (elevator pitch, measured claims)
h1("1 Initial Project Proposal")
body(
    "Hostel kitchens and the campus canteen throw away large quantities of vegetable peels and "
    "leftover food every day while the soils of the campus gardens remain compacted and poor in "
    "organic matter. Students who attempt composting receive contradictory guidance and possess no "
    "affordable offline means of deciding when a pile has turned safe for plants, so valuable biomass "
    "leaves the campus as garbage instead of returning to the soil.")
body(
    "This project builds an offline artificial intelligence assistant, named CompostMitra in the body "
    "of this document, that predicts compost maturity from low-cost readings, blends kitchen scraps "
    "toward the Cornell 30 to 1 carbon-to-nitrogen reference, and ranks the resulting compost against "
    "the nutrient needs of fifteen campus crops. Training rests on 452 real composting records "
    "released under CC BY 4.0 as the single training source, maturity is judged strictly by a "
    "germination index of at least 80 with carbon-to-nitrogen at or below 25 and T below 0.6, and the "
    "blender reproduces the 30 to 1 reference at 30.4 while a tomato trial records C/N 25.96, GI 88% "
    "and maturity probability 0.84.")
body(
    "Cross-batch checks hold every reading of one batch together and publish the generalisation drop "
    "openly, honesty controls compare full-sensor against minimal-sensor inputs with shuffled-label "
    "references, and the complete maturity-plus-recipe demonstration runs offline on a student laptop "
    "in under three seconds. By converting kitchen waste into mature plant-matched compost, the work "
    "reduces dumping, rebuilds campus soil, and advances Goals 11, 12, 13 and 15.")

# ---------------- 2 Introduction
h1("2 Introduction")
body(
    "The Solid Waste Management Rules 2016 place a direct duty on bulk generators of waste, a class "
    "that includes colleges and hostels discarding more than 100 kg per day: such campuses must "
    "segregate biodegradable waste at source and treat it within their own premises rather than "
    "sending it to dumps. This statutory duty is reinforced by the University Grants Commission "
    "Swachhata guidelines and by the green-campus criteria applied during accreditation, so a working "
    "kitchen-waste composting practice is simultaneously a compliance obligation and a visible proof "
    "of environmental responsibility.")
body(
    "Campus composting nevertheless fails in practice for three reasons. First, students judge "
    "readiness by colour and smell, both of which mislead, while a pile becomes safe for plants only "
    "after measurable gates are crossed. Second, inexpensive sensor kits promise more than their "
    "probes deliver: the 2025 CGIAR study by Estrada and colleagues found that cheap nutrient probes "
    "explain almost none of the true variation, so probe numbers alone can never declare compost "
    "mature. Third, existing calculators balance carbon against nitrogen yet predict nothing about "
    "maturity, dose, or suitability for a particular plant.")
body(
    "The scope of this project is therefore drawn tightly. It does predict maturity from low-cost "
    "inputs, blend scraps toward the 30 to 1 reference, and match compost to fifteen crops with dose, "
    "cost and emission figures. It does not certify compost for sale, prescribe chemical fertiliser "
    "schedules, or accept cheap probe nutrient numbers as ground truth. " + BLOCKNOTE + " " + SUPPLEMENT)

# ---------------- 3 Literature Survey
h1("3 Literature Survey")
body(
    "The germination-index bioassay of Zucconi and colleagues (1981) remains the founding maturity "
    "signal: by combining seed germination rate with root elongation into one percentage, it separates "
    "phytotoxic immature material from compost safe for sowing near the now-standard gate of 80. "
    "Bernal and colleagues (1998), extended by their 2009 review, established carbon-to-nitrogen ranges "
    "for maturity while demonstrating that the ratio alone is insufficient without germination, pH and "
    "stability evidence, which is why this project judges every pile by the joint gates of GI of at "
    "least 80, carbon-to-nitrogen at or below 25, and T below 0.6.")
body(
    "Machine prediction of these indices has since matured: Wan and colleagues (2022) fused models "
    "reaching R2 of 0.977 for germination index and 0.986 for carbon-to-nitrogen, and Wang and "
    "colleagues (2024) paired random-forest models with SHAP explanations above R2 0.9. Khandakar and "
    "colleagues (2025) showed that an ESP32 rig logging temperature and moisture can sustain compost "
    "monitoring on a student budget and released the 452-record open dataset that serves as this "
    "project's sole training source. Two further precedents shape the design directly: the "
    "precision-compost strategy reported in Nature Food (2022, s43016-022-00584-x), which raised yields "
    "by about 40 percent through matched application and motivates our plant-need matcher, and the "
    "linear-programming recipe formulation of Proietti and colleagues (2016), which optimised the mix "
    "alone without judging maturity and motivates our coupling of blender with predictor.")

h2("3.1 Existing System")
table(
    ["Paper Details", "Observations (Method + Dataset + Result)", "Gap Identified", "Link"],
    [
        ["Zucconi et al., 1981, BioCycle, vol. 22, pp. 54-57. Germination-index bioassay.",
         "Cress-seed bioassay fusing germination rate with root elongation; extracts of composting "
         "sludge sampled across stages; an index near or above 80 separates mature compost from "
         "phytotoxic material.",
         "A laboratory assay taking days, with no offline student instrument converting the score into a sowing dose.",
         "No DOI (print archive)"],
        ["Bernal et al., 1998, Bioresour. Technol., vol. 63, pp. 91-99; and 2009 maturity review.",
         "Chemical maturity criteria centred on carbon-to-nitrogen with supporting stability signals; "
         "controlled piles of animal manures; maturity ranges reported with proof that the ratio alone is insufficient.",
         "Manure and reactor data shifts domain away from kitchen scraps; single-ratio tables overstate readiness.",
         "https://doi.org/10.1016/S0960-8524(97)00084-9"],
        ["Wan et al., 2022, Bioresour. Technol., vol. 365, art. 128107. Fusion models.",
         "Fused learners predicting maturity indices; instrumented reactor composting runs; R2 0.977 for "
         "germination index and 0.986 for carbon-to-nitrogen.",
         "Reactor-grade instrumentation does not transfer to student kitchens; nothing is matched to plant need.",
         "https://doi.org/10.1016/j.biortech.2022.128107"],
        ["Wang et al., 2024, Bioresour. Technol., vol. 400, art. 130663. Tree models with SHAP.",
         "Random-forest and neural models with SHAP rankings; composting records rich in manure "
         "feedstocks; R2 above 0.9 for germination-index prediction.",
         "Training and field records are not separated by batch, so leakage is untested; explanations never reach sowing advice.",
         "https://doi.org/10.1016/j.biortech.2024.130663"],
        ["Khandakar et al., 2025, Comput. Electr. Eng., vol. 123, art. 110115. Sensing rig plus open dataset.",
         "ESP32 rig logging temperature and moisture across trials; 452-sample open dataset under CC BY 4.0, "
         "this project's sole training source; student-budget logging proven feasible.",
         "Logging alone predicts nothing; no batch-wise validation and no recipe ranking accompany the rig.",
         "https://doi.org/10.1016/j.compeleceng.2025.110115"],
        ["Estrada et al., 2025, CGIAR probe-accuracy report; Cornell chemistry tables; UNL G2222 tables.",
         "Multi-sensor field comparison of cheap probes plus university carbon-to-nitrogen tables; probes "
         "prove unreliable while tables return ratios only.",
         "Probe overclaim persists in student kits; calculators predict no maturity and no bundle links gates with recipes.",
         "https://hdl.handle.net/10568/180684"],
    ],
    "Table 1: Existing systems, one paper per row, each with a distinct gap.")

h2("3.2 Limitations of Existing System")
bullets([
    "Laboratory-data domain shift: models trained on reactor or manure records do not transfer to campus kitchen scraps.",
    "Inflated evaluation without leakage discipline: scores computed on shuffled splits overstate quality because readings from one batch leak across train and test.",
    "No plant-need matching: compost is judged in bulk although needs differ sharply, for example tomato at 200:250:250 against palak at 90:30:30 against low-phosphorus hibiscus.",
    "Probe overclaim: inexpensive nutrient probes are presented as precision instruments although field studies show they track almost none of the true variation.",
    "No offline student bundle: nothing combines maturity verdict, recipe ranking and safety guidance in one tool that runs without connectivity.",
])

h2("3.3 Outcome of Literature Survey")
body(
    "Each limitation above locks one design decision in this project. Domain shift is answered by "
    "training exclusively on the 452 real composting records and cross-testing on a separate 46-batch "
    "family plus a 310-row distribution file whose upstream corpus carries the 848 label. Leakage is "
    "answered by grouping every reading of one batch together in all splits and publishing the "
    "generalisation drop. Missing plant matching is answered by a ranker scoring compost against each "
    "crop's need with phosphorus and pH penalties across fifteen crops. Probe overclaim is answered by "
    "resting maturity solely on the germination and carbon-to-nitrogen gates with probe numbers shown "
    "as trend only. The missing bundle is answered by one offline demonstration joining predictor, "
    "blender and ranker in under three seconds.")

# ---------------- 4 Problem Statement
h1("4 Problem Statement")
body(
    "Campus students composting kitchen scraps have no low-cost offline means of knowing whether "
    "their compost is mature, which plants it suits, and how much to apply. Existing guidance "
    "conflicts, laboratory maturity tests take days, calculators balance carbon and nitrogen without "
    "predicting maturity, prior models train on laboratory or reactor manure data, nothing matches "
    "compost to plant needs, tools assume connectivity and servers, and cheap probe accuracy is "
    "overstated. An offline, honest, plant-aware maturity aid for campus kitchens is therefore missing.")

# ---------------- 5 Objectives (exactly two, Bloom verbs, with metrics)
h1("5 Objectives")
numbered([
    "Evaluate batch-wise maturity accuracy against the GI of at least 80 and C/N at or below 25 gates: "
    "report classifier agreement with the gates, the generalisation drop across batches in points, and "
    "full-sensor versus minimal-sensor with shuffled-label controls that must stay near chance.",
    "Construct an offline demonstration that blends twenty-five ingredients toward the 30 to 1 reference "
    "within 2 points (current 30.4), returns the top three recipes with dose, kilograms, rupees and CO2e "
    "figures for any of fifteen crops, completes in under three seconds without connectivity, and carries "
    "a maturity explanation with a safety note on every output.",
])

# ---------------- 6 Proposed Methodology
h1("6 Proposed Methodology")
body(
    "The system is built strictly in dependency order: interface contracts first, then the blender with "
    "a mocked interface behind the same signatures, then the model ladder with its promotion bar and "
    "honesty tables, then the web service with local storage and the reading-intake path, then the "
    "sensor floor sketch with calibration, and finally longitudinal checks with the offline bundle and "
    "demonstration pack. Figure 1 shows the full flowchart and Table 2 the staged plan, while Table 3 "
    "is the frozen acceptance battery. Implemented today are the Streamlit demonstration with the "
    "blender and batch-wise validation; under integration are the web service, database storage, and "
    "sensor hardware.")
table(
    ["Stage", "Work", "Exit Signal"],
    [
        ["S0 Contracts frozen", "Data lanes, gate definitions and shared signatures fixed before any build.",
         "All later stages build behind the same interfaces."],
        ["S1 Blender with interface mocks", "Blender steers twenty-five ingredients (fifteen greens, ten browns) "
         "toward the 30 to 1 reference with blocked items rejected; interface wired end to end.",
         "Cornell reference reproduced at 30.4; blocked inputs refused with a clear message."],
        ["S2 Model ladder with promotion bar", "Baselines through tree models for maturity probability with "
         "germination and carbon-to-nitrogen estimates; a model ships only on beating the majority baseline "
         "by five points, with full-versus-minimal, cross-batch and shuffled-label tables published.",
         "Promotion bar met or the rule-based maturity check is retained with the gap disclosed."],
        ["S3 Service, storage and intake", "Same core served through a local web service with per-batch stored "
         "readings and a reading-intake path over the local network.",
         "Identical verdicts from interface and service on the frozen battery."],
        ["S4 Sensor floor sketch with calibration", "Temperature plus capacitive-moisture lane on a low-cost "
         "controller with calibrated trends; probe nutrient numbers displayed as trend only.",
         "Calibration logged; maturity never decided by probe nutrients."],
        ["S5 Longitudinal checks with offline bundle", "Repeated automated checks, tomato-trial repetition, portable "
         "offline bundle on a memory stick, and the examiner demonstration pack.",
         "Thirteen automated checks green; bundle runs without connectivity."],
    ],
    "Table 2: Staged plan of work in dependency order.")
figure(
    "Kitchen scraps + low-cost readings + chosen crop  ->  maturity gate check (GI / C-N / T)  ->  "
    "blend toward 30:1  ->  rank against crop need  ->  verdict with reasons + top-3 recipes + safety "
    "note. Side rails: batch-grouped validation, honesty controls, and the promotion bar guard every arrow.",
    "Fig. 1: Full build flowchart from kitchen input to soil application.")
table(
    ["Ship Bar", "Threshold", "Current"],
    [
        ["Blender against the 30 to 1 reference", "Within 2 points of 30", "30.4, verified"],
        ["Maturity accuracy against the majority baseline", "At least five points above majority", "Reported on the frozen battery with the drop disclosed"],
        ["Cross-batch generalisation", "Drop published in points", "Batch-grouped splits throughout"],
        ["Automated checks", "Thirteen checks green", "Thirteen passed"],
        ["Offline demonstration time", "Under three seconds", "Verified at demonstration"],
        ["Disclaimer and explanation coverage", "Every output explained and noted", "Full coverage on all outputs"],
        ["Tomato trial", "Representative crop recorded", "C/N 25.96, GI 88%, maturity probability 0.84"],
    ],
    "Table 3: Frozen acceptance battery.")
figure("Training lane: 452 real records as the single training source. Cross-check lane: 46-batch family "
       "for generalisation plus a 310-row distribution file (848 names the upstream corpus). Calculator "
       "lane: twenty-five ingredients and fifteen crops from extension literature. Field logs never enter training.",
       "Fig. 2: Data lanes for training, cross-checking and calculation.")
figure("Dummy baseline, then linear baselines, then random forest and gradient-boosted trees for maturity "
       "probability with germination and carbon-to-nitrogen estimates; the promotion bar admits a model only "
       "on a five-point gain, and honesty tables with explanations attach to every admitted model.",
       "Fig. 3: Model ladder with the promotion bar and honesty controls.")
figure("Floor path: temperature plus capacitive-moisture sensing on a low-cost controller posting over the "
       "local network to the reading-intake path. Ceiling option: seven-in-one probe only where stocked, "
       "its nutrient numbers shown as trend only and never deciding maturity.",
       "Fig. 4: Sensing lane with floor default and stocked-only ceiling.")

# ---------------- 7 + 8 SRS and tools
h1("7 System Requirement Specifications")
h2("7.1 Functional Requirements")
bullets([
    "Accept kitchen ingredients with quantities, simple compost readings, and a chosen crop, then return a mature-or-wait verdict with reasons.",
    "Blend twenty-five ingredients toward the 30 to 1 reference while refusing blocked items with a clear message.",
    "Rank candidate composts against the needs of fifteen crops and emit the top three recipes with dose, kilogram, rupee and CO2e figures.",
    "Explain every verdict and carry a safety note on every output without exception.",
    "Store readings per batch and reproduce identical verdicts from the interface and the service.",
])
h2("7.2 Non-Functional Requirements")
bullets([
    "Offline-first: the full demonstration completes in under three seconds with no connectivity.",
    "Honest reporting: batch-grouped scores, generalisation drops and shuffled-label controls accompany every accuracy claim.",
    "Reproducible: repeated runs on identical inputs yield identical verdicts.",
    "Student-hardware fit: everything runs on an ordinary laptop with no specialised processor.",
])
h1("8 Tools and Technology")
table(
    ["Category", "Tool / Platform"],
    [
        ["Language", "Python 3.11"],
        ["Interface", "Streamlit 1.38.0 (offline demonstration)"],
        ["Learning", "scikit-learn 1.5.1 (baselines and tree models)"],
        ["Data handling", "pandas 2.2.2"],
        ["Boosting", "XGBoost 2.1.1 (gradient-boosted models)"],
        ["Storage", "SQLite (local stored readings and recipes)"],
        ["Checks", "pytest 8.3.2 (automated verification)"],
        ["Sensing floor", "ESP32 controller with DS18B20 temperature and capacitive-moisture probes"],
        ["Sensing ceiling", "JXCT seven-in-one probe, stocked-only option"],
    ],
    "Table 4: Tools and technology. Hardware minimum: a student laptop with 8 GB memory and no specialised processor.")

# ---------------- 9 Expected Outcome, Applications and Future Scope
h1("9 Expected Outcome, Applications and Future Scope")
body(
    "The finished demonstration lets an examiner pick any of the fifteen crops, enter a handful of "
    "kitchen scraps, and receive within seconds a maturity verdict with reasons, the top three recipes "
    "with dose and benefit arithmetic, and a safety note, all computed offline. " + BLOCKNOTE + " " + SUPPLEMENT)
body(
    "Four environmental applications follow directly. Hostel and canteen compost pits convert daily "
    "kitchen waste into tested mature compost instead of landfill. Campus gardens and nurseries apply "
    "plant-matched recipes that rebuild soil organic matter bed by bed. Environmental-science classes "
    "gain hands-on data on segregation, decomposition and soil health. Neighbourhood households and "
    "schools around the campus can reuse the same offline method for their own pits.")
body(
    "Future scope extends the crop list with measured dose-response records, repeats the tomato trial "
    "across seasons for a longitudinal maturity record, pilots the sensing lane on a live campus pit, "
    "and studies packaging the bundle for other colleges under the same gate discipline.")

# ---------------- 10 References (exactly ten, strict IEEE)
h1("10 References")
numbered([
    "F. Zucconi, A. Pera, M. Forte, and M. de Bertoldi, \u201cEvaluating toxicity of immature compost,\u201d BioCycle, vol. 22, pp. 54\u201357, 1981.",
    "M. P. Bernal, C. Paredes, M. A. Sanchez-Monedero, and J. Cegarra, \u201cMaturity and stability parameters of composts prepared with a wide range of organic wastes,\u201d Bioresour. Technol., vol. 63, no. 1, pp. 91\u201399, 1998.",
    "M. P. Bernal, S. G. Sommer, and D. Chadwick, \u201cCurrent approaches and future trends in compost quality and maturity assessment,\u201d Bioresour. Technol., vol. 100, no. 22, pp. 5444\u20155553, 2009.",
    "U.S. Composting Council, Test Methods for the Examination of Composting and Compost (TMECC); California Compost Quality Council maturity programme; and Oregon State Univ. Extension EM 9217, compost maturity guidance.",
    "Y. Wan et al., \u201cData-fusion models for compost maturity prediction,\u201d Bioresour. Technol., vol. 365, art. 128107, 2022.",
    "X. Li et al., \u201cExtra-Trees modelling of compost quality indices,\u201d Bioresour. Technol., vol. 385, art. 129444, 2023.",
    "Z. Wang et al., \u201cRandom-forest and neural prediction of compost maturity with SHAP interpretation,\u201d Bioresour. Technol., vol. 400, art. 130663, 2024.",
    "A. Khandakar et al., \u201cLow-cost sensing rig and open dataset for compost monitoring,\u201d Comput. Electr. Eng., vol. 123, art. 110115, 2025.",
    "J. Estrada et al., \u201cAccuracy limits of low-cost soil sensors,\u201d CGIAR, 2025. [Online]. Available: https://hdl.handle.net/10568/180684",
    "Cornell Waste Management Institute, \u201cCompost chemistry and physics,\u201d [Online]. Available: http://compost.css.cornell.edu/chemistry.html; and A. Browning, \u201cComposting,\u201d Univ. of Nebraska-Lincoln Extension, G2222, 2013. [Online].",
])

# ---------------- SDG mapping
h1("SDG Goals Mapped with this Project")
bullets([
    "SDG 11.6: lessen the waste burden on the city by composting campus kitchen waste within the premises.",
    "SDG 12.3: halve associated food-loss waste by routing scraps into compost with measured kilogram benefits.",
    "SDG 12.5: substantially reduce waste generation through reuse of organics as ranked plant-ready compost.",
    "SDG 13: take urgent action on emissions by avoiding landfill methane and tracking CO2e avoided per recipe.",
    "SDG 15.3: combat land degradation by restoring campus soil with mature compost that builds organic matter.",
])

BANNED = ["kill-bar", "seed-42", "datacheck", "fallback", "quarantine",
          "internal-filenames", "unlisted-versions", "Duan"]
BANNED_WORDS = ["M1", "ADR", "T1", "LIT", "D1", "Ji"]


def all_text():
    parts = list(COVER_LINES) + [TITLE, "Project Category: Application Project",
                                 "Signature of Guide", BLOCKNOTE, SUPPLEMENT]
    for b in B:
        parts.append(" | ".join(str(x) for x in b[1:]))
    return "\n".join(parts)


# ------------------------------------------------------------------- DOCX
def build_docx():
    doc = docx.Document()
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)

    def centered(text, bold=True, size=14):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        r.bold = bold
        r.font.name = "Calibri"
        r.font.size = Pt(size)
        return p

    def just(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        r = p.add_run(text)
        r.font.name = "Calibri"
        r.font.size = Pt(11)
        return p

    def grid(rows, header_bold=True, size=11):
        t = doc.add_table(rows=len(rows), cols=len(rows[0]))
        t.style = "Table Grid"
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        for i, row in enumerate(rows):
            for j, val in enumerate(row):
                cell = t.cell(i, j)
                cell.text = ""
                p = cell.paragraphs[0]
                r = p.add_run(val)
                r.font.name = "Calibri"
                r.font.size = Pt(size)
                if i == 0 and header_bold:
                    r.bold = True
        return t

    for line in COVER_LINES:
        centered(line, bold=True, size=13)
    centered(TITLE, bold=True, size=13)
    grid(STUDENTS, size=11)
    just("Project Category: Application Project")
    just("Signature of Guide: ____________________")

    for b in B:
        kind = b[0]
        if kind == "h1":
            h = doc.add_heading(level=1)
            r = h.add_run(b[1])
            r.font.name = "Calibri"
        elif kind == "h2":
            h = doc.add_heading(level=2)
            r = h.add_run(b[1])
            r.font.name = "Calibri"
        elif kind == "body":
            just(b[1])
        elif kind == "bullets":
            for it in b[1]:
                p = doc.add_paragraph(style="List Bullet")
                p.clear()
                p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
                r = p.add_run(it)
                r.font.name = "Calibri"
                r.font.size = Pt(11)
        elif kind == "numbered":
            for it in b[1]:
                p = doc.add_paragraph(style="List Number")
                p.clear()
                p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
                r = p.add_run(it)
                r.font.name = "Calibri"
                r.font.size = Pt(11)
        elif kind == "table":
            grid([b[1]] + b[2])
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(b[3])
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(11)
        elif kind == "figure":
            grid([[b[1]]], header_bold=False, size=11)
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(b[2])
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(11)
    doc.save(OUT_DOCX)


# ------------------------------------------------------------------- PDF
PDF_PAGES = [0]


def _header(canvas, doc, first=False):
    canvas.saveState()
    if not first:
        canvas.setFont("Times-Roman", 9)
        canvas.drawString(inch * 0.75, A4[1] - 0.6 * inch, SHORT_TITLE)
        canvas.drawCentredString(A4[0] / 2, A4[1] - 0.6 * inch, RUN_CENTER)
        canvas.drawRightString(A4[0] - inch * 0.75, A4[1] - 0.6 * inch,
                               "Page %d" % doc.page)
        canvas.setLineWidth(0.5)
        canvas.line(inch * 0.75, A4[1] - 0.68 * inch, A4[0] - inch * 0.75,
                    A4[1] - 0.68 * inch)
    PDF_PAGES[0] = max(PDF_PAGES[0], doc.page)
    canvas.restoreState()


def build_pdf():
    styles = getSampleStyleSheet()
    s_body = ParagraphStyle("EVSBody", parent=styles["Normal"], fontName="Times-Roman",
                            fontSize=11, leading=14, alignment=4)
    s_h1 = ParagraphStyle("EVSH1", parent=styles["Heading1"], fontName="Times-Bold",
                          fontSize=13, leading=16, spaceBefore=10, spaceAfter=6)
    s_h2 = ParagraphStyle("EVSH2", parent=styles["Heading2"], fontName="Times-Bold",
                          fontSize=12, leading=15, spaceBefore=8, spaceAfter=4)
    s_center = ParagraphStyle("EVSC", parent=styles["Normal"], fontName="Times-Bold",
                              fontSize=12, leading=15, alignment=1)
    s_cap = ParagraphStyle("EVSCap", parent=styles["Normal"], fontName="Times-Bold",
                           fontSize=11, leading=14, alignment=1)
    s_cell = ParagraphStyle("EVSCell", parent=styles["Normal"], fontName="Times-Roman",
                            fontSize=9, leading=11)
    s_cellH = ParagraphStyle("EVSCellH", parent=s_cell, fontName="Times-Bold")
    s_item = ParagraphStyle("EVSItem", parent=s_body, leftIndent=18, bulletIndent=6,
                            spaceBefore=2, spaceAfter=2)

    doc = BaseDocTemplate(OUT_PDF, pagesizes=A4, pageCompression=0,
                          leftMargin=inch * 0.75, rightMargin=inch * 0.75,
                          topMargin=inch * 0.9, bottomMargin=inch * 0.75)
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f")
    doc.addPageTemplates([PageTemplate(id="p", frames=[frame],
                                       onPage=lambda c, d: _header(
                                           c, d, c.getPageNumber() == 1))])
    story = []
    W = doc.width

    def centered(text):
        story.append(Paragraph(text, s_center))

    def styled_table(rows, widths=None):
        data = [[Paragraph(c, s_cellH if i == 0 else s_cell) for c in r]
                for i, r in enumerate(rows)]
        t = Table(data, colWidths=widths, repeatRows=1)
        t.setStyle(TableStyle([
            ("BOX", (0, 0), (-1, -1), 0.5, colors.black),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.black),
            ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))
        story.append(t)
        story.append(Spacer(1, 6))

    for line in COVER_LINES:
        centered(line)
    story.append(Spacer(1, 6))
    centered(TITLE)
    story.append(Spacer(1, 6))
    styled_table(STUDENTS)
    story.append(Paragraph("Project Category: Application Project", s_body))
    story.append(Paragraph("Signature of Guide: ____________________", s_body))

    n_fig = 0
    n_tab = 1
    for b in B:
        kind = b[0]
        if kind == "h1":
            story.append(Paragraph(b[1], s_h1))
        elif kind == "h2":
            story.append(Paragraph(b[1], s_h2))
        elif kind == "body":
            story.append(Paragraph(b[1], s_body))
        elif kind == "bullets":
            for it in b[1]:
                story.append(Paragraph(it, s_item, bulletText="\u2022"))
        elif kind == "numbered":
            for i, it in enumerate(b[1], 1):
                story.append(Paragraph(it, s_item, bulletText="%d." % i))
        elif kind == "table":
            n_tab += 1
            styled_table([b[1]] + b[2])
            story.append(Paragraph(b[3], s_cap))
        elif kind == "figure":
            n_fig += 1
            box = Table([[Paragraph(b[1], s_cell)]], colWidths=[W])
            box.setStyle(TableStyle([
                ("BOX", (0, 0), (-1, -1), 0.5, colors.black),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 10),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
            ]))
            story.append(box)
            story.append(Spacer(1, 4))
            story.append(Paragraph(b[2], s_cap))
    doc.build(story)


# ------------------------------------------------------------------- verify
def verify():
    import docx as dx
    d2 = dx.Document(OUT_DOCX)
    paras = [p.text for p in d2.paragraphs if p.text.strip()]
    full = "\n".join(p.text for p in d2.paragraphs)
    full += "\n".join(c.text for t in d2.tables for r in t.rows for c in r.cells)
    words = re.findall(r"[A-Za-z0-9\u00c0-\u024f%.:/-]+", full)
    with open(OUT_PDF, "rb") as f:
        pdf = f.read()
    src = all_text()
    banned_hit = [t for t in BANNED if t in src]
    banned_hit += [w for w in BANNED_WORDS
                   if re.search(r"(?<![A-Za-z])" + re.escape(w) + r"(?![A-Za-z0-9])", src)]
    sects = ["1 Initial Project Proposal", "2 Introduction", "3 Literature Survey",
             "3.1 Existing System", "3.2 Limitations of Existing System",
             "3.3 Outcome of Literature Survey", "4 Problem Statement", "5 Objectives",
             "6 Proposed Methodology", "7 System Requirement Specifications",
             "8 Tools and Technology",
             "9 Expected Outcome, Applications and Future Scope",
             "10 References", "SDG Goals Mapped"]
    order = [full.find(s) for s in sects]
    spots = ["30.4", "C/N 25.96", "GI 88%", "0.84", "452", "46-batch", "310-row",
             "848", "s43016-022-00584-x", "Proietti", "10568/180684", "G2222",
             "11.6", "12.3", "12.5", "BAIP508", "1BY24AI156", "Application Project"]
    print("BUILD REPORT")
    print("title (%d words): %s" % (len(TITLE.split()), TITLE))
    print("output docx: %s (%d bytes)" % (OUT_DOCX, os.path.getsize(OUT_DOCX)))
    print("output pdf: %s (%d bytes)" % (OUT_PDF, os.path.getsize(OUT_PDF)))
    print("docx paragraphs(non-empty): %d" % len(paras))
    print("docx tables: %d" % len(d2.tables))
    print("docx words: %d" % len(words))
    print("pdf header: %s" % ("PDF-OK" if pdf[:5] == b"%PDF-" else "PDF-BAD"))
    print("pdf pages: %d" % PDF_PAGES[0])
    print("pdf running header strings: %s"
          % ("FOUND" if b"Dept of AI" in pdf and b"Page 2" in pdf else "MISSING"))
    for s in spots:
        print("spot %-28s docx=%s pdf=%s"
              % (s, "FOUND" if s in full else "MISSING",
                 "FOUND" if s.encode() in pdf else "MISSING"))
    print("section order identical+complete: %s"
          % ("OK" if all(i >= 0 for i in order) and order == sorted(order) else "ISSUE"))
    src_sections = "\n".join(" | ".join(str(x) for x in b[1:]) for b in B)
    print("supplement sentence count (expect 2): %d" % src_sections.count(SUPPLEMENT[:40]))
    print("blocked-items sentence count (expect 2): %d" % src_sections.count(BLOCKNOTE[:40]))
    print("banned tokens: %s" % ("NONE" if not banned_hit else str(banned_hit)))


if __name__ == "__main__":
    build_docx()
    build_pdf()
    verify()
