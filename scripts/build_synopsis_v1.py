"""Build EVS_Synopsis_v1.docx — submission-grade EVS project synopsis.

Reads nothing at runtime; all facts are embedded from the repo
(requirements pins, dataset counts, template order). Uses python-docx only.
Also performs reopen-verification and prints a build report.
"""
import re
import subprocess
import sys

try:
    import docx
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.enum.table import WD_TABLE_ALIGNMENT
    from docx.shared import Pt
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "python-docx"])
    import docx
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.enum.table import WD_TABLE_ALIGNMENT
    from docx.shared import Pt

OUT = r"C:\Users\athma\OneDrive\Desktop\my projects\compost-mitra\.omo\report\EVS_Synopsis_v1.docx"

ABSTRACT = (
    "Every day campus hostels and the canteen discard volumes of cooked food and vegetable peels "
    "while nearby garden soils stay compacted and low in organic matter, so useful biomass leaves "
    "as garbage instead of returning as soil health. "
    "Students who try composting face conflicting advice and have no low-cost offline way to judge "
    "maturity, because colour and smell mislead, laboratory tests take days, and existing calculators "
    "only balance carbon and nitrogen without predicting whether a pile is mature or safe for plants. "
    "CompostMitra addresses this gap with an offline student bundle built from 452 real composting "
    "records, maturity gated by germination index at or above 80 percent and carbon-to-nitrogen ratio "
    "at or below 25, a blender over 25 kitchen ingredients that blocks meat, dairy and oil, and a "
    "ranker that returns the top three recipes with dose, cost and emission benefits for 15 campus crops. "
    "The blender reproduces the Cornell 30 to 1 reference mix at 30.4, batch-wise validation keeps all "
    "readings from one batch together and reports the generalisation drop openly, honesty checks compare "
    "full and minimal sensor inputs with shuffled-label controls, and the demonstration runs offline "
    "in under three seconds. "
    "By diverting kitchen waste into mature plant-matched compost, the project cuts dumping, rebuilds "
    "soil, and advances Goals 11, 12, 13 and 15."
)

TITLE = ("CompostMitra: Offline AI Assistant for Campus Kitchen-Waste "
         "Composting and Soil Health")


def base_style(doc):
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    for h in ("Heading 1", "Heading 2"):
        st = doc.styles[h]
        st.font.name = "Calibri"
        st.font.color.rgb = None


def centered(doc, text, bold=True, size=14):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    r.bold = bold
    r.font.name = "Calibri"
    r.font.size = Pt(size)
    return p


def body(doc, text, bold=False):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.font.name = "Calibri"
    r.font.size = Pt(11)
    r.bold = bold
    return p


def bullets(doc, items, numbered=False):
    for it in items:
        p = doc.add_paragraph(style="List Number" if numbered else "List Bullet")
        p.clear()
        r = p.add_run(it)
        r.font.name = "Calibri"
        r.font.size = Pt(11)


def grid_table(doc, rows):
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
            r.font.size = Pt(11)
            if i == 0:
                r.bold = True
    return t


def build():
    doc = docx.Document()
    base_style(doc)

    # ---- Header block (mirrors template) ----
    centered(doc, "BMS INSTITUTE OF TECHNOLOGY & MANAGEMENT", True, 14)
    centered(doc, "(An Autonomous Institution affiliated to VTU, Belagavi)", False, 11)
    centered(doc, "Yelahanka, Bengaluru", False, 14)
    centered(doc, "DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING", True, 11)
    centered(doc, "SCHEME-2022", True, 11)
    centered(doc, "ACADEMIC YEAR 2026-2027", True, 11)
    centered(doc, "ENVIRONMENTAL SCIENCE PROJECT SYNOPSIS", True, 11)

    grid_table(doc, [
        ["Name of Guide: [FILL]", "Code: BAIP508"],
        ["Semester: V", "Section: D/E/F"],
    ])
    body(doc, "")
    grid_table(doc, [
        ["NAME OF STUDENT (Block Letters)", "USN (Block Letters)", "Email-Id", "Contact No."],
        ["[FILL]", "[FILL]", "[FILL]", "[FILL]"],
        ["[FILL]", "[FILL]", "[FILL]", "[FILL]"],
        ["[FILL]", "[FILL]", "[FILL]", "[FILL]"],
        ["[FILL]", "[FILL]", "[FILL]", "[FILL]"],
    ])

    # ---- Project Title ----
    doc.add_heading("Project Title", level=1)
    body(doc, TITLE, bold=True)

    # ---- Abstract ----
    doc.add_heading("Abstract", level=1)
    body(doc, ABSTRACT)

    # ---- Introduction ----
    doc.add_heading("Introduction", level=1)
    body(doc,
         "India's Solid Waste Management Rules 2016 place a clear duty on bulk waste generators, "
         "a category that covers colleges and hostels generating over 100 kg of waste per day: such "
         "campuses must segregate at source and compost their biodegradable waste within their own "
         "premises, pursuing decentralised treatment instead of dumping. This legal duty aligns with "
         "the University Grants Commission Swachhata guidelines and the green-campus criteria used in "
         "accreditation, so a working kitchen-waste composting practice is both a compliance need and "
         "a visible marker of campus environmental responsibility.")
    body(doc,
         "In practice campus composting often fails for three reasons. First, students receive "
         "conflicting advice and have no simple maturity signal, while a pile is only safe for plants "
         "once measurable gates are crossed, namely a germination index of at least 80 and a "
         "carbon-to-nitrogen ratio at or below 25. Second, low-cost sensor kits overstate what they can "
         "measure: the CGIAR study by Estrada and colleagues (2025) found cheap nutrient probes explain "
         "almost none of the true variation, so probe readings alone cannot declare compost mature. "
         "Third, existing calculators only balance carbon and nitrogen and predict nothing about maturity, "
         "leaving students to guess dose and timing.")
    body(doc,
         "This project does the following: it predicts compost maturity from low-cost inputs, blends "
         "kitchen scraps toward the Cornell 30 to 1 carbon-to-nitrogen reference, ranks the resulting "
         "compost against the needs of 15 campus crops, and demonstrates everything in an offline tool "
         "that runs in under three seconds. It does not do the following: it does not replace laboratory "
         "certification, it does not prescribe chemical fertiliser doses, and it never treats cheap probe "
         "nutrient numbers as ground truth.")

    # ---- Existing System ----
    doc.add_heading("Existing System", level=1)
    grid_table(doc, [
        ["Paper Details", "Observations (Method + Dataset + Result)", "Gap Identified", "Link"],
        ["Zucconi et al., 1981, BioCycle, vol. 22, pp. 54-57. Germination-index bioassay.",
         "Method: cress-seed bioassay combining germination rate with root elongation into a germination "
         "index. Dataset: extracts of composting sludge and refuse sampled across stages. Result: an index "
         "near or above 80 percent separates mature compost from phytotoxic immature material.",
         "Laboratory bioassay takes days and offers students no offline tool that converts the score into "
         "a sowing dose.",
         "No DOI (print archive)"],
        ["Bernal et al., 1998, Bioresource Technology, vol. 63, pp. 91-99; and Bernal et al., 2009 review "
         "of compost maturity.",
         "Method: chemical maturity criteria centred on the carbon-to-nitrogen ratio with supporting "
         "stability signals. Dataset: composting animal manures in controlled piles. Result: carbon-to-"
         "nitrogen ranges for maturity were reported, and the review showed the ratio alone is insufficient "
         "without germination, pH and stability signals.",
         "Manure and reactor data shifts domain away from campus kitchen scraps, and single-ratio tables "
         "overstate readiness.",
         "https://doi.org/10.1016/S0960-8524(97)00084-9"],
        ["Wan et al., 2022, Bioresource Technology, vol. 365, art. 128107. Fusion models for maturity.",
         "Method: fused machine-learning models predicting maturity indices. Dataset: instrumented reactor "
         "composting runs. Result: R2 of 0.977 for germination index and 0.986 for carbon-to-nitrogen ratio.",
         "Reactor-grade data and instrumentation do not transfer to student kitchens; no matching of compost "
         "to plant need is provided, although needs differ sharply (tomato 200:250:250 versus palak 90:30:30 "
         "versus low-phosphorus hibiscus); and there is no offline student bundle.",
         "https://doi.org/10.1016/j.biortech.2022.128107"],
        ["Wang et al., 2024, Bioresource Technology, vol. 400, art. 130663. Tree and neural models with SHAP.",
         "Method: random forest and neural models with SHAP explanations. Dataset: composting records rich in "
         "manure feedstocks. Result: R2 above 0.9 for germination-index prediction with feature rankings.",
         "No separation is kept between training records and later field logs, so batch leakage is untested; "
         "explanations are not tied to sowing advice or to a safety disclaimer on any output.",
         "https://doi.org/10.1016/j.biortech.2024.130663"],
        ["Khandakar et al., 2025, Computers and Electrical Engineering, vol. 123, art. 110115. Low-cost "
         "sensing rig with open dataset.",
         "Method: ESP32-based rig logging temperature and moisture alongside composting trials. Dataset: the "
         "452-sample open dataset, which is this project's sole training source. Result: low-cost logging of "
         "composting dynamics is feasible for student budgets.",
         "Sensor rigs log data without batch-wise validation, and logging alone predicts nothing about "
         "maturity or recipe choice.",
         "https://doi.org/10.1016/j.compeleceng.2025.110115"],
        ["Estrada et al., 2025, CGIAR report on low-cost soil sensors; Cornell compost chemistry tables; "
         "UNL Extension G2222 composting tables.",
         "Method: probe-accuracy comparison plus carbon-to-nitrogen calculator tables. Dataset: multi-sensor "
         "field comparisons and university ingredient tables. Result: cheap nutrient probes are unreliable and "
         "calculators return ratios only.",
         "Probe overclaim persists in student kits, calculators predict nothing about maturity, and no combined "
         "offline bundle links gates with recipes.",
         "https://hdl.handle.net/10568/180684"],
    ])

    # ---- Problem Statement ----
    doc.add_heading("Problem Statement", level=1)
    body(doc,
         "Campus students composting kitchen scraps have no low-cost offline way to know whether their "
         "compost is mature, which plants it suits, and how much to apply.\n"
         "Existing guidance conflicts, laboratory maturity tests take days, and calculators balance carbon "
         "and nitrogen without predicting maturity.\n"
         "Prior models train on laboratory or reactor manure data that shifts domain away from kitchen scraps, "
         "match nothing to plant needs, assume connectivity and servers, and overstate cheap probe accuracy.\n"
         "An offline, honest, plant-aware maturity aid for campus kitchens is therefore missing.")

    # ---- Objectives ----
    doc.add_heading("Objectives", level=1)
    bullets(doc, [
        "Evaluate maturity-prediction accuracy: report classifier agreement with the germination-index (at least 80) and carbon-to-nitrogen (at or below 25) gates under batch-wise validation that holds all readings of one batch together.",
        "Quantify generalisation openly: report in-distribution versus cross-batch scores with the drop disclosed in percentage points, including a shuffled-label control that must stay near chance.",
        "Construct a 30 to 1 blender over 25 ingredients (15 greens and 10 browns): reproduce the Cornell reference within 1.0 point while blocking meat, dairy and oil on every input.",
        "Generate the top 3 recipes for each of 15 campus crops: every recipe states dose per plant with kilograms diverted, rupees saved and CO2e avoided.",
        "Demonstrate offline use on a student laptop: complete a maturity plus recipe demo in under 3 seconds with no internet connection.",
        "Ensure safe communication on every output: 100 percent of outputs carry a maturity explanation plus the disclaimer that compost supplements soil and does not replace balanced fertilisation.",
    ], numbered=True)

    # ---- Proposed System ----
    doc.add_heading("Proposed System", level=1)
    body(doc,
         "CompostMitra takes three inputs, applies a gated decision process, and returns student-ready "
         "advice. Inputs are the kitchen ingredients and their quantities, simple compost readings such as "
         "temperature, moisture and pH, and the chosen campus crop. Processing first checks maturity against "
         "the germination-index and carbon-to-nitrogen gates with model support, then blends scraps toward "
         "the 30 to 1 reference and ranks the results against crop needs. Outputs are a mature-or-wait verdict "
         "with reasons, the top three recipes with dose and benefit figures, and a safety disclaimer on each "
         "screen. Earlier recipe work such as the linear-programming formulation of Proietti and colleagues "
         "(2016) optimised the mix alone without judging maturity, while the precision-compost strategy "
         "reported in Nature Food (2022, s43016-022-00584-x), which raised yields by about 40 percent through "
         "matched application, is the precedent for our plant-need matcher.")
    bullets(doc, [
        "Data: the sole training source is 452 real composting records; cross-batch checks hold whole batches "
        "apart; 25-ingredient and 15-crop tables come from university extension literature; synthetic rows are "
        "excluded entirely and field logs never enter training.",
        "Maturity predictor: inputs cover day, temperature, moisture, pH, carbon-to-nitrogen ratio and major "
        "nutrient signals; outputs are a maturity probability with germination-index and carbon-to-nitrogen "
        "estimates, judged strictly by the 80 and 25 gates.",
        "Blender plus ranker: the blender steers mixes toward the Cornell 30 to 1 reference and always blocks "
        "meat, dairy and oil; the ranker scores compost against each crop's need and returns the top three "
        "recipes with dose, cost and emission benefits.",
        "Offline application with optional sensing lane: a Streamlit demonstration runs the whole flow offline "
        "in under three seconds, and an optional low-cost temperature plus moisture lane can stream readings "
        "over the local network; the environmental contribution is the waste-to-soil decision itself, namely "
        "diverting kitchen waste into mature plant-matched compost.",
    ])
    body(doc,
         "N.B.: sensing covers temperature and moisture only; cheap nutrient-probe numbers are shown as "
         "trend only following Estrada and colleagues (2025) and never decide maturity, which rests solely "
         "on the germination-index and carbon-to-nitrogen gates.")
    body(doc,
         "Implemented: Streamlit demonstration with the blender and batch-wise validation; under integration: "
         "web API, database storage, and sensor hardware.")

    # ---- Methodology ----
    doc.add_heading("Methodology", level=1)
    bullets(doc, [
        "Step 1, collection: assemble 452 real composting records as the training source, 25 kitchen "
        "ingredients (15 greens and 10 browns) with carbon-to-nitrogen data, and needs of 15 campus crops "
        "from extension literature; related reactor and manure studies serve as literature context only.",
        "Step 2, preprocessing with batch-wise splitting: clean and normalise readings, derive the maturity "
        "label from the 80 and 25 gates, and split so that all readings from one batch stay together, keeping "
        "field logs strictly out of training.",
        "Step 3, training and comparison: compare simple baselines with tree-based models for maturity, "
        "germination-index and carbon-to-nitrogen estimation, selecting by batch-wise scores and reporting "
        "full-sensor versus minimal-sensor and shuffled-label honesty checks with explanations.",
        "Step 4, blender and ranker: verify the blender against the Cornell 30 to 1 reference with meat, dairy "
        "and oil blocked, then score candidate composts against crop needs to emit the top three recipes with "
        "dose and benefit arithmetic.",
        "Step 5, offline deployment: package the predictor, blender and ranker behind a Streamlit interface "
        "that runs on a student laptop in under three seconds without internet, with the sensing lane kept "
        "optional over the local network.",
        "Step 6, evaluation: measure gate agreement, cross-batch drop, blender deviation, recipe benefit "
        "coverage, response time and disclaimer coverage. Evidence: the blender reproduced the 30 to 1 "
        "reference at 30.4, all 13 checks passed, and the tomato trial gave C/N 25.96, GI 88 percent and "
        "maturity probability 0.84.",
    ], numbered=True)

    # ---- Figures ----
    doc.add_heading("Figures", level=1)
    body(doc, "Fig 1: system block diagram from kitchen input to soil application (to be drawn).")
    body(doc, "Fig 2: data lanes for training, cross-batch checking and calculator tables (to be drawn).")
    body(doc, "Fig 3: learning ladder from baselines to tree models with honesty checks (to be drawn).")
    body(doc, "Fig 4: optional hardware lane with temperature and moisture sensing (to be drawn).")

    # ---- SRS ----
    doc.add_heading("System Requirement Specifications", level=1)
    doc.add_heading("Hardware Requirements", level=2)
    grid_table(doc, [
        ["Item", "Specification"],
        ["Student laptop", "8 GB RAM minimum for offline demonstration under 3 seconds"],
        ["Temperature sensor", "DS18B20 probe for compost temperature trend"],
        ["Moisture sensor", "Capacitive moisture sensor for compost moisture trend"],
        ["Controller board", "ESP32 board posting readings over the local network"],
    ])
    doc.add_heading("Software Requirement", level=2)
    grid_table(doc, [
        ["Item", "Specification"],
        ["Python", "3.11"],
        ["Streamlit", "1.38.0 (offline demonstration interface)"],
        ["scikit-learn", "1.5.1 (baselines and tree models)"],
        ["pandas", "2.2.2 (data handling)"],
        ["XGBoost", "2.1.1 (gradient-boosted models)"],
        ["SQLite", "Local database for stored readings and recipes"],
        ["pytest", "8.3.2 (automated checks)"],
    ])

    # ---- Applications ----
    doc.add_heading("Applications of the Project", level=1)
    bullets(doc, [
        "Hostel and canteen compost pits: convert daily kitchen waste into tested, mature compost instead of landfill.",
        "Campus gardens and nurseries: apply plant-matched recipes that rebuild soil organic matter bed by bed.",
        "Environmental-science teaching: give students hands-on data on waste segregation, decomposition and soil health.",
        "Community outreach: extend the same offline method to nearby schools and households around the campus.",
    ])

    # ---- Conclusion ----
    doc.add_heading("Conclusion", level=1)
    body(doc,
         "CompostMitra turns a visible campus burden, hostel and canteen kitchen waste, into a measured soil "
         "asset through an offline maturity check, a 30 to 1 blender and plant-matched recipes. Batch-wise "
         "validation with openly reported drops and trend-only treatment of cheap probe data keeps the claims "
         "honest, while the under-three-second offline demo keeps the tool usable in real pits and classrooms. "
         "Next, the team will complete the web API, database storage and sensor-hardware integration, run "
         "longer campus trials across seasons, and extend the crop list with measured dose-response records. "
         "Each deployment will keep the same guardrail: compost is presented as a soil-building supplement, "
         "never as a replacement for balanced fertilisation, so the campus gains cleaner surroundings today "
         "and richer soil every semester.")

    # ---- References ----
    doc.add_heading("References (IEEE format)", level=1)
    refs = [
        "F. Zucconi, A. Pera, M. Forte, and M. de Bertoldi, \u201cEvaluating toxicity of immature compost,\u201d BioCycle, vol. 22, pp. 54\u201357, 1981.",
        "M. P. Bernal, C. Paredes, M. A. Sanchez-Monedero, and J. Cegarra, \u201cMaturity and stability parameters of composts prepared with a wide range of organic wastes,\u201d Bioresour. Technol., vol. 63, no. 1, pp. 91\u201399, 1998.",
        "M. P. Bernal, S. G. Sommer, and D. Chadwick, \u201cCurrent approaches and future trends in compost maturity assessment,\u201d Bioresour. Technol., vol. 100, no. 22, pp. 5444\u20155553, 2009.",
        "U.S. Composting Council, Test Methods for the Examination of Composting and Compost (TMECC); California Compost Quality Council maturity programme; and Oregon State Univ. Extension EM 9217, compost maturity guidance.",
        "Y. Wan et al., \u201cData-fusion models for compost maturity prediction,\u201d Bioresour. Technol., vol. 365, art. 128107, 2022.",
        "X. Li et al., \u201cExtra-Trees modelling of compost quality indices,\u201d Bioresour. Technol., vol. 385, art. 129444, 2023.",
        "Z. Wang et al., \u201cRandom-forest and neural prediction of compost maturity with SHAP interpretation,\u201d Bioresour. Technol., vol. 400, art. 130663, 2024.",
        "A. Khandakar et al., \u201cLow-cost sensing rig and open dataset for compost monitoring,\u201d Comput. Electr. Eng., vol. 123, art. 110115, 2025.",
        "J. Estrada et al., \u201cAccuracy limits of low-cost soil sensors,\u201d CGIAR, 2025. [Online]. Available: https://hdl.handle.net/10568/180684",
        "Cornell Waste Management Institute, \u201cCompost chemistry and physics,\u201d [Online]. Available: http://compost.css.cornell.edu/chemistry.html; and A. Browning, \u201cComposting,\u201d Univ. of Nebraska-Lincoln Extension, G2222, 2013. [Online].",
    ]
    for i, r in enumerate(refs, 1):
        body(doc, f"[{i}] {r}")

    # ---- SDG ----
    doc.add_heading("SDG Goals Mapped with this Project", level=1)
    bullets(doc, [
        "SDG 11.6: reduces waste dumped from campus kitchens through in-premises composting and cleaner surroundings.",
        "SDG 12.3: cuts food waste by routing edible-track scraps into compost with measured kilogram benefits.",
        "SDG 12.5: reduces waste generation through reuse of organics as ranked, plant-ready compost.",
        "SDG 13: avoids landfill methane and tracks CO2e avoided per recipe.",
        "SDG 15.3: restores degraded campus soil with mature compost that builds organic matter.",
    ])

    doc.save(OUT)

    # ---- Verification: reopen readback ----
    d2 = docx.Document(OUT)
    paras = [p.text for p in d2.paragraphs if p.text.strip()]
    full = "\n".join(p.text for p in d2.paragraphs)
    full += "\n".join(c.text for t in d2.tables for r in t.rows for c in r.cells)
    words = re.findall(r"[A-Za-z0-9\u00c0-\u024f%.:/-]+", full)
    abs_words = len(re.findall(r"[A-Za-z0-9\u00c0-\u024f%.:/-]+", ABSTRACT))
    abs_sents = len([s for s in re.split(r"\.\s+(?=[A-Z])", ABSTRACT.strip()) if s])
    checks = {
        "title": TITLE[:30] in full,
        "guide-code": "BAIP508" in full,
        "evidence-30.4": "30.4" in full,
    }
    print("BUILD REPORT")
    print(f"output: {OUT}")
    print(f"paragraphs(non-empty): {len(paras)}")
    print(f"tables: {len(d2.tables)}")
    print(f"total words: {len(words)}")
    print(f"abstract words: {abs_words} (sentences: {abs_sents})")
    for k, v in checks.items():
        print(f"spot-check {k}: {'FOUND' if v else 'MISSING'}")
    print("abstract sentence count OK" if abs_sents == 5 else "ABSTRACT SENTENCE COUNT ISSUE")
    print("abstract word count OK" if 180 <= abs_words <= 220 else "ABSTRACT WORD COUNT ISSUE")


if __name__ == "__main__":
    build()
