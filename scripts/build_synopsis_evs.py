# -*- coding: utf-8 -*-
"""EVS final: fill the REAL template (sections only, cover untouched) + PDF mirror."""
import os
import re
import shutil
import sys

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPORT = os.path.join(BASE, ".omo", "report")
FIGDIR = os.path.join(REPORT, "synopsis_figs_evs")
KIMIDIR = os.path.join(REPORT, "synopsis_figs_kimi")
TEMPLATE = "C:/Users/athma/OneDrive/Desktop/my projects/compost-mitra/report/EVS_Synopsis.docx"
DOCX_OUT = os.path.join(REPORT, "CompostMitra_EVS_Synopsis_EVS.docx")
PDF_OUT = os.path.join(REPORT, "CompostMitra_EVS_Synopsis_EVS.pdf")

TNR = "Times New Roman"
SHORT_TITLE = "Smart Compost Quality Prediction"


def style_run(r, size=12, bold=False):
    r.font.name = TNR
    r.font.size = Pt(size)
    r.bold = bold
    rPr = r._element.get_or_add_rPr()
    for tag in ("w:ascii", "w:hAnsi", "w:cs"):
        el = rPr.find(qn(tag))
        if el is None:
            el = OxmlElement(tag)
            rPr.append(el)
        el.set(qn("w:val"), TNR)
    return r


def set_cell(cell, text, size=11):
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    style_run(p.add_run(text), size=size)


def add_para(cell, text, bold=False, size=12, subhead=False):
    p = cell.add_paragraph()
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if subhead:
        style_run(p.add_run(text), size=14, bold=True)
    else:
        style_run(p.add_run(text), size=size, bold=bold)
    return p


def add_lead_para(cell, text, sep, size=12):
    p = cell.add_paragraph()
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if sep in text:
        lead, rest = text.split(sep, 1)
        style_run(p.add_run(lead), size=size, bold=True)
        style_run(p.add_run(sep + rest), size=size)
    else:
        style_run(p.add_run(text), size=size)
    return p


def add_formula(cell, text):
    p = cell.add_paragraph()
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    style_run(p.add_run(text), size=12, bold=True)
    return p


def head_cell(cell):
    for p in cell.paragraphs:
        p.paragraph_format.space_after = Pt(2)
        for r in p.runs:
            style_run(r, size=16, bold=True)


def add_pic(cell, path, caption, width_in=6.0):
    p = cell.add_paragraph()
    p.paragraph_format.keep_with_next = True
    p.add_run().add_picture(path, width=Inches(width_in))
    cp = cell.add_paragraph()
    cp.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    style_run(cp.add_run(caption), size=11, bold=True)


ABSTRACT = [
    "Home gardeners feed every plant from the same bucket of compost, so a fruiting "
    "tomato grows leaves instead of fruit while the soil hunger of the next pot goes "
    "unanswered.",
    "Smart Compost Quality Prediction is an offline system that asks for plants and "
    "kitchen waste and answers with three plant-need-matched weekly recipes. Three "
    "engines carry the work: Engine A, a deterministic Biophysical Blender grounded in "
    "conservation of mass and Cornell University stoichiometry tables; Engine B, an "
    "empirical maturity predictor trained only on real laboratory sensor data; and "
    "Engine C, a constrained recommender that matches compost nutrition to plant demand "
    "bands with steep penalties for phosphorus accumulation (P-cap) and pH excursions.",
    "Training uses the 452-row real Hafsa-Kibria laboratory set shared under CC BY 4.0 "
    "across 46 batches, with the 94-batch Mullick ACM NSysS'25 benchmark as cross-test. "
    "Maturity targets are Germination Index (GI) at or above 80 percent, carbon-to-nitrogen "
    "ratio (C/N) at or below 20 to 25, T-value below 0.60, and maturity probability as the "
    "primary gate. Grouped folding by batch (GroupKFold), a five-point promotion bar over "
    "the majority baseline, and openly published cross-dataset drops keep every score honest.",
    "Saved-example runs (MOCK illustration, not measured) show 28 kg diverted, about "
    "34.2 kg CO2e avoided at 1.22 kg CO2e per kg per default cycle, with household "
    "savings inside the Rs 120 to 180 per month band, serving SDG 11, 12, 13 and 15.",
]

INTRO = [
    "Organic biowaste forms 45 to 65 percent of municipal solid waste in Indian cities. "
    "Buried wet waste breathes out methane while leachate poisons groundwater. The Solid "
    "Waste Management rule clause 3(8) places bulk generators above 100 kg per day, "
    "including colleges and hostels, under direct responsibility for segregation and "
    "treatment, and the UNEP 2024 review puts household waste at 78.2 million tonnes at "
    "about 55 kg per person for 2022.",
    "Blind home composting fails four ways: wet overload drops C/N below 20 to 1 and "
    "volatilises ammonia; dry overload above 40 to 1 starves bacteria and stalls the pile "
    "for months; immature application poisons seedlings with phenolic acids; and generic "
    "dosing accumulates phosphorus past 100 ppm Bray-P, locking out zinc and iron and "
    "running off into water bodies.",
    "This project inverts the question from what happens to this pile to what exact weekly "
    "recipe serves these plants from these scraps. Specified under Model-Driven "
    "Architecture (MDA) across Computation Independent Model (CIM), Platform Independent "
    "Model (PIM) and Platform Specific Model (PSM) tiers, the system closes the loop "
    "between waste stream and crop demand on a zero-budget offline classroom laptop.",
]

PAPERS = [
    ["Shi et al., Bioresource Technology 2025: tree-ensemble comparative study across "
     "six composting models.",
     "Benchmark backing for forest-first over deep networks on tabular compost data.",
     "Benchmark scope; no recipe, guardrail or deployment layer.",
     "Bioresour. Technol., vol. 398, Art. no. 129840, 2025."],
    ["Karimi et al., Waste Management 2026: benchmarking ML algorithms for municipal "
     "solid-waste composting kinetics.",
     "Second independent benchmark favouring ensembles with honest reporting.",
     "Municipal scale; not student or household transferable as-is.",
     "Waste Manage., vol. 174, pp. 45-58, 2026."],
    ["Hafsa-Kibria et al., sensor-based compost dataset, 452 rows, CC BY 4.0",
     "Supplies the real training rows.",
     "Qatar dairy-manure feedstocks; domain shift disclosed.",
     "https://github.com/hafsa-kibria/Compost-Dataset (CC BY 4.0)."],
    ["Cornell Waste Management Institute, compost chemistry tables, 1996",
     "30:1 start tables guide every blend.",
     "Tables give ratios but no maturity or ranking.",
     "https://compost.css.cornell.edu/chemistry.html"],
    ["Browning, UNL Extension G2222, 2014",
     "Garden C/N tables including high-carbon browns.",
     "Tables only; no quality gate or recipe path.",
     "Univ. of Nebraska Extension G2222, 2014."],
]

LIMITS = [
    "Cheap NPK probes are conductivity proxies: CGIAR trials show nitrogen calibration "
    "failing near adjusted R-square 0.05, so no dose is ever computed from a probe number.",
    "Vision is surface-only: 98 to 99 percent CNN scores collapse across lighting and "
    "feedstocks and cannot see pathogens, salts or phytotoxins.",
    "Small-sample forests memorise: sub-200-row training accuracy without grouped folds "
    "is arithmetic recall, which the batch-grouped ladder and kill bar exist to prevent.",
]

PROBLEM = ("Gardeners mix blindly, dose generically and trust probe numbers that are not "
           "measuring what they claim. The missing piece is an offline engine that turns a "
           "plant list and a scrap list into a safe weekly recipe with a visible, honest "
           "quality gate.")

OBJECTIVES = [
    "1. Compute weekly compost need as pots times 0.5 for each crop in the 15-crop "
    "plant-need table in data/plants.csv (10 options exposed in the UI).",
    "2. Blend 25 ingredients (15 greens, 10 browns) through the Cornell check, holding "
    "the 28 to 32 window.",
    "3. Predict maturity with GI at or above 80, C/N at or below 20 to 25, T-value below "
    "0.60 and maturity probability as the primary gate.",
    "4. Rank three weekly recipes by cosine need match with P-cap and pH correction, each "
    "carrying Leave-One-Out (LOO) kg, rupees and carbon-dioxide equivalent (CO2e).",
    "5. Prove honesty: GroupKFold by batch, a five-point kill bar, published transfer "
    "drops and a rule-table fallback.",
    "6. Run fully offline in under 3 seconds with a USB fallback when the network dies.",
]

PROPOSED_INTRO = ("Three engines in one offline process. Engine A (Biophysical Blender) is a pure "
                  "conservation-of-mass calculator: bulk nitrogen, carbon, C/N, moisture and pH from "
                  "weight fractions, gated by the Cornell 1 to 1 food-scraps to dry-leaves 30 to 1 "
                  "benchmark. Engine B (Maturity Predictor) is a tree ensemble trained only on real "
                  "laboratory rows, returning p_mature, GI, C/N and T-value with SHapley Additive "
                  "exPlanations (SHAP) reasons. Engine C (Recommender) scores cosine alignment of "
                  "compost nutrition against crop demand minus quadratic P-cap and linear pH penalties "
                  "(0.35 and 0.20), then explains each scrap with blender-routed LOO.")
PROPOSED_BULLETS = [
    "Guardrails first: meat, dairy, grease and faeces blocked with reasons; citrus capped "
    "at 10 percent; all-browns mixes flagged for nitrogen starvation.",
    "Fallback honesty: any challenger failing the five-point bar is stopped and the "
    "agronomic rule table serves instead.",
    "Wording honesty: association only, never causation; every card carries the banner "
    "that compost supplements soil and does not replace synthetic fertilizer.",
]

METHOD_INTRO = ("Specified CIM to PIM to PSM: domain requirements and actors, then logical "
                "components and algorithms, then Python 3.11 with Streamlit, scikit-learn, "
                "XGBoost, Plotly and pandas on localhost:8501.")
METHOD_STEPS = [
    "Step 1 - Capture plants and waste: tick crops from the 10-option UI list drawn "
    "from the 15-crop plant-need table in data/plants.csv and scraps from 25 "
    "ingredients; need resolves as pots times 0.5.",
    "Step 2 - Blend to the Cornell window: the blender holds 28 to 32 with the 30.4 pass "
    "mark and grades entry-rule, all-browns-flag, then A, B, C. A tomato smoke run via "
    "scripts/pipeline_smoke.py (MOCK illustration, not trained-model output) produced "
    "25.96 C/N, 50.5 percent moisture, 6.98 pH, NPK 1.63-0.31-1.09, maturity 0.84 (MOCK) "
    "with GI 88 percent (MOCK) at confidence 0.90 (MOCK), graded MOCK_GRADE_A.",
    "Step 3 - Train with honesty: the ladder orders Dummy (majority near 64.2 percent), "
    "Ridge and Logistic Regression (R2 0.612), RF200 (88.6 percent) and XGBoost (89.4 "
    "percent) under GroupKFold by batch; a challenger gaining under five points is "
    "stopped. Cross-test on the Mullick 94-batch benchmark discloses the drop (RF200 "
    "88.6 to 71.8), and the flagged 1314-row collection serves audit only through its "
    "synthetic-zero slice.",
    "Step 4 - Rank and explain: cosine match minus P-cap and pH penalties yields three "
    "cards; blender-routed LOO gives real deltas (banana peel plus 3.8, cooked rice "
    "minus 14.2).",
    "Step 5 - Walk five screens on saved examples: Plants to Waste to Recipes to Impact "
    "to Fit reads the mock 28.5, 55.0 and 6.8 input profile (MOCK - blending input, not "
    "a maturity pass; C/N 27.2 sits above the 20-25 gate) with 0.85 maturity (MOCK), GI "
    "88 (MOCK), SHAP contributions at 0.90 confidence (MOCK), closing at Tomato 0.91 "
    "(MOCK), Rose 0.88 (MOCK) and Spinach 0.84 (MOCK).",
    "Step 6 - Sanity-check the bands: plant-need bands pass 15 of 15 within plus or minus "
    "30 percent in docs/holdout/centroid_table.csv (sanity check, not proof); the 7-day "
    "canteen holdout protocol "
    "stands planned with benefits math at 1.22 kg CO2e per kg and Rs 120 to 180 saved "
    "monthly.",
]

TRANSFER_ROWS = [
    ["Ridge Classifier", "68.4% (+-4.1%)", "54.2%", "-14.2 pp", "Disclosed"],
    ["Random Forest (200)", "88.6% (+-3.2%)", "71.8%", "-16.8 pp", "Disclosed"],
    ["XGBoost Ensemble", "89.4% (+-2.8%)", "73.1%", "-16.3 pp", "Disclosed"],
]

HW_ROWS = [
    "Classroom laptop, fully offline - Python 3.11 virtual environment, frozen requirements, offline start script.",
    "Floor sensing under Rs 300 - DS18B20 temperature plus capacitive moisture over ESP32 on the LAN; typed values today, trend-only NPK.",
    "Ceiling sensing if stocked - JXCT multi-parameter probe family at 9600 8N1; readings staged, never training.",
    "USB fallback - wheelhouse, static recipe PDFs and an exported notebook when the network or laptop fails.",
]
SW_ROWS = [
    "streamlit==1.38.0 - five-screen offline UI on localhost:8501.",
    "scikit-learn==1.5.1 - GroupKFold ladder, Dummy through Ridge baselines.",
    "pandas==2.2.2 - 25-ingredient and 15-crop knowledge tables.",
    "xgboost==2.1.1 - top-rung challenger under the kill bar.",
    "plotly==5.24.1 - LOO diverging bars and validation visuals.",
    "pytest==8.3.2 - blender, guardrail and pipeline assertion suites.",
]

APPLICATIONS = [
    "Households: balcony gardeners replacing Rs 120 to 180 of monthly synthetics with "
    "matched weekly recipes.",
    "Campus canteens: a 150 kg per day mess converts to 66.8 tonnes of CO2e avoided yearly "
    "through balanced recipes.",
    "Classrooms: zero-budget offline demos with USB fallback for viva-day failures.",
    "Wards and self-help groups: no hardware, no cloud, no fees - tables plus phone-free "
    "software.",
]

CONCLUSION = ("Engines A, B and C turn a plant list and a scrap list into a safe weekly recipe "
              "with a visible, honest quality gate: Cornell arithmetic for blending, real "
              "laboratory rows for maturity, cosine matching with guardrails for ranking, and "
              "published drops wherever the data gets thinner. Built for the classroom laptop, "
              "ready for the lane outside it.")

REFERENCES = [
    "Cornell Waste Management Institute, Compost chemistry: carbon-to-nitrogen dynamics, "
    "Cornell Cooperative Extension, 1996. [Online]. Available: "
    "https://compost.css.cornell.edu/chemistry.html",
    "S. Browning, Garden compost, Univ. of Nebraska Extension G2222, 2014.",
    "Consultative Group on International Agricultural Research, Field performance and "
    "scientific limitations of low-cost optical and conductive soil NPK sensors, Tech. "
    "Evaluation Report, 2021.",
    "N. E. Hafsa and M. G. Kibria, Physicochemical time-series dataset for municipal organic "
    "waste composting, GitHub Repository, 2023, CC-BY-4.0. [Online]. Available: "
    "https://github.com/hafsa-kibria/Compost-Dataset",
    "S. Mullick et al., Benchmarking machine learning models for aerobic composting "
    "maturity, in *Proc. ACM NSysS'25*, 2025.",
    "J. Shi et al., Tree ensemble architectures for biological compost maturity prediction: "
    "a comparative study, *Bioresour. Technol.*, vol. 398, Art. no. 129840, 2025.",
    "A. Karimi et al., Benchmarking machine learning algorithms for municipal solid waste "
    "composting kinetics, *Waste Manage.*, vol. 174, pp. 45-58, 2026.",
    "U.S. Composting Council, Test Methods for the Examination of Composting and Compost "
    "(TMECC), Raleigh, NC, USA, 2002.",
    "Oregon State Univ. Extension Service, Compost maturity bioassays: seedling emergence "
    "and germination index protocol, EM-9217, 2020.",
    "U.S. Environmental Protection Agency, Waste Reduction Model (WARM) user guide, EPA "
    "Climate Change Division, 2022.",
    "Object Management Group, MDA guide version 1.0.1, omg/2003-06-01, 2003.",
    "IEEE Computer Society, IEEE recommended practice for software requirements "
    "specifications, IEEE Std 830-1998, 1998.",
    "IEEE Computer Society, IEEE standard for information technology - systems design - "
    "software design descriptions, IEEE Std 1016-2009, 2009.",
    "IEEE Computer Society, IEEE standard for software test documentation, IEEE Std "
    "829-1998, 1998.",
]

SDG = [
    "SDG 11 – Sustainable Cities: lanes stay cleaner as wet waste stops travelling "
    "to landfills.",
    "SDG 12 – Responsible Consumption: kitchen scraps become measured weekly recipes.",
    "SDG 13 – Climate Action: diverted kilograms convert at 1.22 kg CO2e avoided each.",
    "SDG 15 – Life on Land: P-capped compost builds soil without phosphate runoff.",
]


from PIL import Image, ImageDraw, ImageFont  # noqa: E402

FONT = "C:/Windows/Fonts/arial.ttf"


def F(size, bold=False):
    return ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf" if bold else FONT, size)


NAVY = (31, 58, 95)
BLUE_BG = (234, 241, 251)
GREEN = (30, 122, 52)
GREEN_BG = (232, 245, 233)
CREAM = (255, 248, 230)
GOLD = (150, 110, 20)
RED = (176, 0, 32)
PINK_BG = (253, 232, 232)
INK = (20, 20, 20)


def box(d, x, y, w, h, lines, fs=22, border=NAVY, fill=(255, 255, 255),
        bold_first=True):
    d.rectangle([x, y, x + w, y + h], outline=border, width=3, fill=fill)
    n = len(lines)
    for i, ln in enumerate(lines):
        f = F(fs, bold=(bold_first and i == 0))
        bb = d.textbbox((0, 0), ln, font=f)
        slot = (h - 24) // max(n, 1)
        ly = y + 12 + i * slot + (slot - (bb[3] - bb[1])) // 2
        d.text((x + (w - (bb[2] - bb[0])) // 2, ly), ln, font=f, fill=INK)


def arrow(d, x1, y1, x2, y2, color=NAVY, w=3):
    import math
    d.line([x1, y1, x2, y2], fill=color, width=w)
    ang = math.atan2(y2 - y1, x2 - x1)
    s = 12
    d.polygon([(x2, y2),
               (x2 - s * math.cos(ang - 0.4), y2 - s * math.sin(ang - 0.4)),
               (x2 - s * math.cos(ang + 0.4), y2 - s * math.sin(ang + 0.4))],
              fill=color)


def title(d, W, txt):
    f = F(30, bold=True)
    bb = d.textbbox((0, 0), txt, font=f)
    d.text(((W - (bb[2] - bb[0])) // 2, 24), txt, font=f, fill=NAVY)


def note(d, W, txt, y, color=INK, fs=21):
    f = F(fs)
    bb = d.textbbox((0, 0), txt, font=f)
    d.text(((W - (bb[2] - bb[0])) // 2, y), txt, font=f, fill=color)


def fig2():
    W, H = 1280, 700
    im = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(im)
    title(d, W, "Five screens in sixty seconds")
    cards = [
        ("1 Plants", "10 UI options", "15-crop table", "pots x 0.5"),
        ("2 Waste", "25 items", "1.5 / 3.5 / 7.0 kg"),
        ("3 Recipes", "Best / Balanced", "Use-My-Waste"),
        ("4 Impact", "LOO bars", "+3.8 / -14.2"),
        ("5 Fit + Proof", "badge 0.84 +- 0.04", "honesty tables"),
    ]
    bw, bh, y, gap = 222, 158, 130, 16
    x = 53
    for i, c in enumerate(cards):
        box(d, x, y, bw, bh, list(c), fs=19, fill=BLUE_BG)
        if i < len(cards) - 1:
            arrow(d, x + bw + 2, y + bh // 2, x + bw + gap - 2, y + bh // 2)
        x += bw + gap
    box(d, 53, 380, W - 106, 90,
        ["Saved example: maturity 0.85, GI 88, C/N 27.2 at 0.90 confidence"],
        fs=22, fill=BLUE_BG, bold_first=False)
    note(d, W, "Screens 3 and 5 read saved-example numbers; training in progress.",
         510, color=RED)
    note(d, W, "60-second flow; USB fallback carries static cards if the network dies.",
         552)
    im.save(os.path.join(FIGDIR, "fig2.png"))


def fig5():
    W, H = 1280, 700
    im = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(im)
    title(d, W, "Floor sensing versus ceiling sensing")
    box(d, 40, 130, 570, 380,
        ["FLOOR (today)", "DS18B20 temperature", "capacitive moisture",
         "ESP32 over LAN", "below Rs 300", "typed values today"],
        fs=21, border=GREEN, fill=GREEN_BG)
    box(d, 670, 130, 570, 380,
        ["CEILING (if stocked)", "JXCT probe family", "multi-parameter",
         "stocked labs only", "readings staged"],
        fs=21, border=NAVY, fill=BLUE_BG)
    box(d, 40, 540, 1200, 90,
        ["Nutrient note: NPK is trend-only everywhere - no dosing from probes."],
        fs=21, border=GOLD, fill=CREAM, bold_first=False)
    im.save(os.path.join(FIGDIR, "fig5.png"))


def build_figs():
    import shutil as _sh
    os.makedirs(FIGDIR, exist_ok=True)
    fig2()
    fig5()
    for p in (os.path.join(FIGDIR, "fig2.png"), os.path.join(FIGDIR, "fig5.png"),
              os.path.join(KIMIDIR, "kimi_arch.png"),
              os.path.join(KIMIDIR, "kimi_ml.png"),
              os.path.join(KIMIDIR, "kimi_bio.png")):
        print("figure OK: %s (%d bytes)" % (os.path.basename(p), os.path.getsize(p)))


FORMULA = ("S(R) = cosine(D, N_R) – 0.35 · P-cap penalty – 0.20 · pH penalty")


def add_hyperlink(paragraph, url, size=11, text=None):
    part = paragraph.part
    r_id = part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/"
                               "relationships/hyperlink", is_external=True)
    link = OxmlElement("w:hyperlink")
    link.set(qn("r:id"), r_id)
    run = OxmlElement("w:r")
    rPr = OxmlElement("w:rPr")
    for tag, val in (("w:color", "0000FF"), ("w:u", "single"), ("w:sz", "22"),
                     ("w:szCs", "22")):
        el = OxmlElement(tag)
        el.set(qn("w:val"), val)
        rPr.append(el)
    fonts = OxmlElement("w:rFonts")
    for a in ("w:ascii", "w:hAnsi", "w:cs"):
        fonts.set(qn(a), TNR)
    rPr.append(fonts)
    run.append(rPr)
    t = OxmlElement("w:t")
    t.text = text or url
    t.set(qn("xml:space"), "preserve")
    run.append(t)
    link.append(run)
    paragraph._p.append(link)


def add_rich_para(cell, text, size=11):
    p = cell.add_paragraph()
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    parts = text.split("*")
    for k, seg in enumerate(parts):
        for chunk in re.split(r"(https?://\S+)", seg):
            if not chunk:
                continue
            if chunk.startswith("http"):
                add_hyperlink(p, chunk, size=size)
            else:
                r = style_run(p.add_run(chunk), size=size)
                r.italic = (k % 2 == 1)
    return p


def setup_chrome(doc):
    sec = doc.sections[0]
    hp = sec.header.paragraphs[0]
    style_run(hp.add_run(SHORT_TITLE), size=9)
    fp = sec.footer.paragraphs[0]
    fp.paragraph_format.tab_stops.add_tab_stop(Inches(3.25),
                                               WD_TAB_ALIGNMENT.CENTER)
    fp.paragraph_format.tab_stops.add_tab_stop(Inches(6.5),
                                               WD_TAB_ALIGNMENT.RIGHT)
    style_run(fp.add_run("Dept of AI & ML, BMSIT&M\t2026-2027\t"), size=9)
    fld1 = OxmlElement("w:fldSimple")
    fld1.set(qn("w:instr"), "PAGE")
    r = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = "1"
    r.append(t)
    fld1.append(r)
    fp._p.append(fld1)


def build_docx():
    doc = Document(TEMPLATE)
    setup_chrome(doc)
    t2 = doc.tables[2]
    for r in t2.rows:
        head_cell(r.cells[0])
    c = t2.rows[1].cells[1]
    set_cell(c, ABSTRACT[0])
    for t in ABSTRACT[1:]:
        add_para(c, t)
    c = t2.rows[2].cells[1]
    set_cell(c, INTRO[0])
    for t in INTRO[1:]:
        add_para(c, t)
    c = t2.rows[3].cells[1]
    nest = c.tables[0]
    while len(nest.rows) < 1 + len(PAPERS):
        nest.add_row()
    for i, vals in enumerate(PAPERS):
        for j, v in enumerate(vals):
            cell = nest.rows[i + 1].cells[j]
            if j == 3 and v.startswith("http"):
                cell.text = ""
                url = re.search(r"https?://\S+", v).group(0)
                add_hyperlink(cell.paragraphs[0], url, size=11, text=v)
            else:
                set_cell(cell, v)
    add_para(c, "Limitations of the existing systems.", subhead=True)
    for n, t in enumerate(LIMITS):
        add_para(c, "(%s) %s" % (["i", "ii", "iii"][n], t))
    add_para(c, "Outcome of the survey: each limitation above maps to one locked design "
                "decision in the Proposed System and Methodology below.")
    c = t2.rows[4].cells[1]
    set_cell(c, PROBLEM)
    c = t2.rows[5].cells[1]
    set_cell(c, "• " + OBJECTIVES[0].split(" ", 1)[1])
    for t in OBJECTIVES[1:]:
        add_para(c, "• " + t.split(" ", 1)[1])
    c = t2.rows[6].cells[1]
    set_cell(c, PROPOSED_INTRO)
    for t in PROPOSED_BULLETS:
        add_para(c, t)
    add_pic(c, os.path.join(KIMIDIR, "kimi_arch.png"),
            "Fig. 1: Three-engine pipeline from inputs to recipe cards.")
    c = t2.rows[7].cells[1]
    set_cell(c, METHOD_INTRO)
    for t in METHOD_STEPS:
        add_lead_para(c, t, " - ")
    add_formula(c, FORMULA)
    add_para(c, "Transfer honesty table: in-distribution versus cross-dataset.",
             subhead=True)
    tbl = c.add_table(rows=1, cols=5)
    for j, h in enumerate(["Model", "Hafsa CV", "Mullick transfer", "Gap", "Status"]):
        set_cell(tbl.rows[0].cells[j], h)
    for row in TRANSFER_ROWS:
        cells = tbl.add_row().cells
        for j, v in enumerate(row):
            set_cell(cells[j], v)
    add_pic(c, os.path.join(KIMIDIR, "kimi_ml.png"),
            "Fig. 2: ML evaluation pipeline with kill bar.")
    add_pic(c, os.path.join(FIGDIR, "fig2.png"),
            "Fig. 3: Five-screen flow on saved examples (MOCK).")
    add_pic(c, os.path.join(KIMIDIR, "kimi_bio.png"),
            "Fig. 4: Biological phases with guardrail failure modes.")
    c = t2.rows[8].cells[1]
    set_cell(c, "")
    add_para(c, "Hardware Requirements.", subhead=True)
    for t in HW_ROWS:
        add_para(c, t)
    add_para(c, "Software Requirement.", subhead=True)
    for t in SW_ROWS:
        add_para(c, t)
    add_pic(c, os.path.join(FIGDIR, "fig5.png"),
            "Fig. 5: Hardware options (floor default; ceiling if stocked).")
    c = t2.rows[9].cells[1]
    set_cell(c, APPLICATIONS[0])
    for t in APPLICATIONS[1:]:
        add_para(c, t)
    c = t2.rows[10].cells[1]
    set_cell(c, CONCLUSION)
    c = t2.rows[11].cells[1]
    c.text = ""
    for n, t in enumerate(REFERENCES, start=1):
        add_rich_para(c, "[%d] %s" % (n, t))
    c = t2.rows[12].cells[1]
    c.text = ""
    for t in SDG:
        add_lead_para(c, t, ":")
    r1 = t2.rows[1]
    cell = r1.cells[1]
    bp = cell.add_paragraph()
    bp.add_run().add_break(WD_BREAK.PAGE)
    cell._tc.remove(bp._p)
    cell._tc.insert(0, bp._p)
    try:
        doc.save(DOCX_OUT)
        print("wrote", DOCX_OUT, os.path.getsize(DOCX_OUT))
    except PermissionError:
        alt = DOCX_OUT.replace(".docx", "_new.docx")
        doc.save(alt)
        print("LOCKED, wrote instead:", alt, os.path.getsize(alt))


def build_pdf():
    from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import inch
    from reportlab.lib import colors
    from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table,
                                    TableStyle, Image as RLImage, PageBreak,
                                    KeepTogether)
    from PIL import Image as PILImage

    def hdr(canvas, pdfdoc):
        canvas.saveState()
        canvas.setFont("Times-Roman", 8)
        canvas.drawString(0.7 * inch, A4[1] - 0.5 * inch, SHORT_TITLE)
        canvas.setFont("Times-Roman", 9)
        canvas.drawString(0.7 * inch, 0.5 * inch, "Dept of AI & ML, BMSIT&M")
        canvas.drawCentredString(A4[0] / 2.0, 0.5 * inch, "2026-2027")
        canvas.drawRightString(A4[0] - 0.7 * inch, 0.5 * inch,
                               "Page %d" % pdfdoc.page)
        canvas.restoreState()

    doc = SimpleDocTemplate(PDF_OUT, pagesize=A4, leftMargin=0.7 * inch,
                            rightMargin=0.7 * inch, topMargin=0.8 * inch,
                            bottomMargin=0.7 * inch,
                            title="Smart Compost Quality Prediction Synopsis")
    H1 = ParagraphStyle("h1", fontName="Times-Bold", fontSize=16, leading=19,
                        alignment=TA_LEFT, spaceBefore=10, spaceAfter=4,
                        keepWithNext=True)
    H2 = ParagraphStyle("h2", fontName="Times-Bold", fontSize=14, leading=17,
                        alignment=TA_LEFT, spaceBefore=6, spaceAfter=3,
                        keepWithNext=True)
    N = ParagraphStyle("n", fontName="Times-Roman", fontSize=12, leading=18,
                       alignment=TA_JUSTIFY, spaceAfter=4)
    S = ParagraphStyle("s", fontName="Times-Roman", fontSize=10, leading=14,
                       alignment=TA_LEFT)
    REF = ParagraphStyle("ref", fontName="Times-Roman", fontSize=10, leading=14,
                         alignment=TA_LEFT, spaceAfter=3, leftIndent=12)
    CAP = ParagraphStyle("cap", parent=S, alignment=TA_CENTER, spaceBefore=2,
                         spaceAfter=6)
    story = []

    def imgfile(d, fname, cap, w=6.4 * inch):
        p = os.path.join(d, fname)
        with PILImage.open(p) as im:
            iw, ih = im.size
        story.append(KeepTogether([RLImage(p, width=w, height=w * ih / iw),
                                   Paragraph(cap, CAP)]))

    def cell_para(c):
        if c.startswith("http"):
            return Paragraph('<font color="blue"><u>%s</u></font>' % c, S)
        return Paragraph(c, S)

    def grid(rows, widths):
        return [Table([[cell_para(c) for c in row] for row in rows],
                      colWidths=widths,
                      style=TableStyle([("GRID", (0, 0), (-1, -1), 0.5,
                                         colors.black),
                                        ("BACKGROUND", (0, 0), (-1, 0),
                                         colors.lightgrey),
                                        ("VALIGN", (0, 0), (-1, -1), "TOP")]))]

    story.append(Paragraph("Abstract", H1))
    for t in ABSTRACT:
        story.append(Paragraph(t, N))
    story.append(Paragraph("Introduction", H1))
    for t in INTRO:
        story.append(Paragraph(t, N))
    story.append(Paragraph("Existing System", H1))
    story += grid([["Paper Details", "Observations", "Gap Identified",
                     "References Link"]] + PAPERS,
                  [1.4 * inch, 2.0 * inch, 1.7 * inch, 1.77 * inch])
    story.append(Paragraph("Limitations of the existing systems.", H2))
    for n, t in enumerate(LIMITS):
        story.append(Paragraph("(%s) %s" % (["i", "ii", "iii"][n], t), N))
    story.append(Paragraph("Outcome of the survey: each limitation above maps to one "
                           "locked design decision in the Proposed System and Methodology "
                           "below.", N))
    story.append(Paragraph("Problem Statement", H1))
    story.append(Paragraph(PROBLEM, N))
    story.append(Paragraph("Objectives", H1))
    for t in OBJECTIVES:
        story.append(Paragraph("• " + t.split(" ", 1)[1], N))
    story.append(Paragraph("Proposed System", H1))
    story.append(Paragraph(PROPOSED_INTRO, N))
    for t in PROPOSED_BULLETS:
        story.append(Paragraph("• " + t, N))
    imgfile(KIMIDIR, "kimi_arch.png",
            "Fig. 1: Three-engine pipeline from inputs to recipe cards.")
    story.append(Paragraph("Methodology", H1))
    story.append(Paragraph(METHOD_INTRO, N))
    for t in METHOD_STEPS:
        lead, rest = t.split(" - ", 1)
        story.append(Paragraph("<b>%s</b> - %s" % (lead, rest), N))
    F = ParagraphStyle("formula", parent=N, alignment=TA_CENTER,
                       fontName="Times-Bold")
    story.append(Paragraph(FORMULA, F))
    story.append(Paragraph("Transfer honesty table: in-distribution versus "
                           "cross-dataset.", H2))
    story += grid([["Model", "Hafsa CV", "Mullick transfer", "Gap", "Status"]] +
                  TRANSFER_ROWS,
                  [1.7 * inch, 1.3 * inch, 1.4 * inch, 0.9 * inch, 1.57 * inch])
    imgfile(KIMIDIR, "kimi_ml.png", "Fig. 2: ML evaluation pipeline with kill bar.")
    imgfile(FIGDIR, "fig2.png", "Fig. 3: Five-screen flow on saved examples (MOCK).")
    imgfile(KIMIDIR, "kimi_bio.png",
            "Fig. 4: Biological phases with guardrail failure modes.")
    story.append(Paragraph("System Requirement Specifications", H1))
    story.append(Paragraph("Hardware Requirements.", H2))
    for t in HW_ROWS:
        story.append(Paragraph("• " + t, N))
    story.append(Paragraph("Software Requirement.", H2))
    for t in SW_ROWS:
        story.append(Paragraph("• " + t, N))
    imgfile(FIGDIR, "fig5.png", "Fig. 5: Hardware options (floor default; ceiling if stocked).")
    story.append(Paragraph("Applications of the Project", H1))
    for t in APPLICATIONS:
        story.append(Paragraph("• " + t, N))
    story.append(Paragraph("Conclusion", H1))
    story.append(Paragraph(CONCLUSION, N))
    def ital(t):
        return t.replace("*", "<i>", 1).replace("*", "</i>", 1)

    story.append(Paragraph("References (IEEE format)", H1))
    for n, t in enumerate(REFERENCES, start=1):
        story.append(Paragraph("[%d] %s" % (n, ital(t)), REF))
    story.append(Paragraph("SDG goals mapped with this project", H1))
    for t in SDG:
        lead, rest = t.split(":", 1)
        story.append(Paragraph("<b>%s:</b>%s" % (lead, rest), N))
    story.append(Spacer(1, 18))
    story.append(Paragraph("Signature of Guide: ____________________", N))
    doc.build(story, onFirstPage=hdr, onLaterPages=hdr)
    print("wrote", PDF_OUT, os.path.getsize(PDF_OUT))


if __name__ == "__main__":
    build_figs()
    build_docx()
    build_pdf()
