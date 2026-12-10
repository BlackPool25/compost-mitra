#!/usr/bin/env python3
"""CompostMitra EVS Synopsis builder — PDF (ReportLab) + DOCX (python-docx).

Format: mirrors .omo/report/EVS_Synopsis.docx sections 1:1.
Style: Verdandi reference polish (cover table, running header/footer, numbered
sections, shaded tables, captioned vector-style figures).
Figures: matplotlib PNGs (300dpi, grid-aligned boxes, orthogonal arrows) embedded
in both PDF and DOCX identically. Offline, deterministic, seed 42.
Outputs: .omo/report/CompostMitra_EVS_Synopsis_2026-27.pdf + .docx
"""
from __future__ import annotations

import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
REPORT_DIR = REPO / ".omo" / "report"
FIG_DIR = REPORT_DIR / "synopsis_figs"
PDF_OUT = REPORT_DIR / "CompostMitra_EVS_Synopsis_2026-27.pdf"
DOCX_OUT = REPORT_DIR / "CompostMitra_EVS_Synopsis_2026-27.docx"

# ---------------------------------------------------------------- team
TEAM = [
    ("1", "1BY24AI156", "Shreyas S Joshi"),
    ("2", "1BY24AI022", "Athmabhiram S J"),
    ("3", "1BY24AI047", "Gowtham M R"),
    ("4", "1TD24AI125", "P Navadeep Reddy"),
]
GUIDE = "TBD (EVS Guide)"
CODE = "BAIP508"
SEM = "V"
SECTION = "E"
AY = "2026-2027"
TITLE = "CompostMitra \u2014 Plant-Need-Driven Compost Recipe Recommender with Offline ML Quality Prediction"

# ---------------------------------------------------------------- figures
ECO_DARK = "#2D6A4F"
ECO_SAGE = "#EDF2E7"
ECO_CREAM = "#FFFBEB"
ECO_GOLD = "#DDA15E"
ECO_SLATE = "#52796F"
ECO_TEXT = "#1C2D27"


def _mpl():
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

    return plt, FancyBboxPatch, FancyArrowPatch


def _box(ax, FancyBboxPatch, xy, w, h, text, face=ECO_SAGE, edge=ECO_DARK, fs=7.5, bold=False, ls="-"):
    box = FancyBboxPatch(
        xy, w, h, boxstyle="round,pad=0.015,rounding_size=0.03",
        facecolor=face, edgecolor=edge, linewidth=1.4, linestyle=ls,
    )
    ax.add_patch(box)
    ax.text(
        xy[0] + w / 2, xy[1] + h / 2, text, ha="center", va="center",
        fontsize=fs, color=ECO_TEXT, weight="bold" if bold else "normal", linespacing=1.3,
    )


def _arrow(ax, FancyArrowPatch, a, b, label=None):
    ax.add_patch(FancyArrowPatch(
        a, b, arrowstyle="-|>", mutation_scale=12, linewidth=1.3,
        color=ECO_DARK, shrinkA=1, shrinkB=4,
    ))
    if label:
        ax.text((a[0] + b[0]) / 2 + 0.02, (a[1] + b[1]) / 2, label,
                fontsize=6, color=ECO_SLATE, ha="left", va="bottom")


def _save(fig, name):
    FIG_DIR.mkdir(parents=True, exist_ok=True)
    p = FIG_DIR / name
    fig.tight_layout()
    fig.savefig(p, dpi=300, facecolor="white", bbox_inches="tight")
    import matplotlib.pyplot as plt

    plt.close(fig)
    return p


def fig_architecture():
    plt, Box, Arr = _mpl()
    fig, ax = plt.subplots(figsize=(8.2, 5.0))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 7)
    ax.axis("off")
    ax.set_title("L0\u2013L6 System Architecture (hardware lane optional, quarantined)", fontsize=9, color=ECO_TEXT, weight="bold", pad=10)
    layers = [
        (0.5, 5.7, 9.0, 1.0, "L0 DATA (REAL only, datacheck --strict)\nHafsa 452 train | Mullick Syn==0 audit | Zhang check | Cornell/UNL -> 25 + 15"),
        (0.5, 4.5, 9.0, 1.0, "L1 BLENDER  blend(w) -> {cn,N,P,K,moist,ph,grade}\nsum=1+-1e-6 | Cornell 30:1 +-2 | zero ML"),
        (0.5, 3.3, 9.0, 1.0, "L2 ML  [Day,Temp,MC,pH,C/N,NH3,NO3,TN,TOC,EC,OM]\n-> {p_mature, gi, cn_pred, shap, conf} | GroupKFold + kill bar"),
        (0.5, 2.1, 9.0, 1.0, "L3 RANKER  cosine(need,compost) - Pcap - pHpenalty\n-> 3 recipes | loo() per-scrap | benefits kg/Rs/CO2e"),
        (0.5, 0.95, 9.0, 1.0, "L4 SERVING  Streamlit primary offline <3s\n+ FastAPI thin /predict /recipe /ingest /health (same core/)"),
    ]
    for x, y, w, h, t in layers:
        _box(ax, Box, (x, y), w, h, t, fs=6.5)
    for i in range(len(layers) - 1):
        y_top = layers[i][1]
        y_bot = layers[i + 1][1] + layers[i + 1][3]
        _arrow(ax, Arr, (5.0, y_top), (5.0, y_bot))
    _box(ax, Box, (0.5, 0.15, 0.0, 0.0)[:2], 4.4, 0.7,
         "L5 HARDWARE (OPTIONAL)\nESP32 -> POST /ingest", ls="--", face="#FFF7E6", fs=6)
    _box(ax, Box, (5.1, 0.15), 4.4, 0.7,
         "L6 LONGITUDINAL\nSQLite + rule alerts (no ML)", ls="--", face="#FFF7E6", fs=6)
    ax.text(5.0, 0.08, "sensor_log quarantined \u2014 never trains   |   Tier: T1 REAL | LIT calc | D1 proxy",
            ha="center", fontsize=6, color=ECO_SLATE)
    return _save(fig, "fig1_architecture.png")


def fig_userflow():
    plt, Box, Arr = _mpl()
    fig, ax = plt.subplots(figsize=(8.2, 4.6))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    ax.set_title("User Flowchart \u2014 5-step wizard (60-second demo path)", fontsize=9, color=ECO_TEXT, weight="bold", pad=10)
    steps = [
        (0.3, 2.6, 1.5, 1.2, "1 Plants\n& pots"),
        (2.2, 2.6, 1.5, 1.2, "2 Waste\ngreen/brown"),
        (4.1, 2.6, 1.7, 1.2, "3 Recipe x3\n+ maturity"),
        (6.2, 2.6, 1.5, 1.2, "4 Impact\nLOO bars"),
        (8.1, 2.6, 1.5, 1.2, "5 Benefits\n+ validation"),
    ]
    for x, y, w, h, t in steps:
        _box(ax, Box, (x, y), w, h, t, face=ECO_SAGE if "3 Recipe" not in t else "#D8F3DC", bold=("3 Recipe" in t), fs=7.5)
    for i in range(len(steps) - 1):
        _arrow(ax, Arr, (steps[i][0] + steps[i][2], 3.2), (steps[i + 1][0], 3.2))
    _box(ax, Box, (1.5, 4.4, 0.0, 0.0)[:2], 3.9, 0.9,
         "Guards: meat/dairy/oil BLOCKED\nall-browns flagged | P-cap + pH penalty", face="#FEF3C7", fs=6)
    _box(ax, Box, (5.8, 4.4), 3.7, 0.9,
         "Fallback: sensor absent\n-> manual entry", face="#FFF7E6", ls="--", fs=6)
    ax.text(5.0, 1.9, "Every card: Supplement, builds soil \u2014 not fertilizer replacement",
            ha="center", fontsize=6, color=ECO_SLATE)
    ax.text(5.0, 0.9, "Tomato: C/N 25.96 | moist 50.5% | pH 6.98 | p_mature 0.84 | GI 88%",
            ha="center", fontsize=6.5, color=ECO_DARK, weight="bold",
            bbox=dict(facecolor=ECO_SAGE, edgecolor=ECO_DARK, boxstyle="round,pad=0.3"))
    return _save(fig, "fig2_userflow.png")


def fig_mlladder():
    plt, Box, Arr = _mpl()
    fig, ax = plt.subplots(figsize=(8.2, 4.4))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    ax.set_title("ML Ladder + Kill Bar (targets: p_mature primary, GI + C/N support)", fontsize=9, color=ECO_TEXT, weight="bold", pad=10)
    nodes = [
        (0.3, 2.4, 1.5, 1.3, "Dummy\nmajority\nfloor"),
        (2.1, 2.4, 1.5, 1.3, "Ridge /\nLogReg\nbaseline"),
        (3.9, 2.4, 1.7, 1.3, "RF 200\nd<=10 leaf>=5\nseed 42"),
        (5.9, 2.4, 1.4, 1.3, "XGB\n(top rung)"),
    ]
    for x, y, w, h, t in nodes:
        _box(ax, Box, (x, y), w, h, t, fs=7.5)
    for i in range(len(nodes) - 1):
        _arrow(ax, Arr, (nodes[i][0] + nodes[i][2], 3.05), (nodes[i + 1][0], 3.05))
    _box(ax, Box, (7.6, 2.4), 2.0, 1.3, "KILL BAR\n>= majority +5pp?\nYES ship / NO rules", face="#D8F3DC", bold=True, fs=7.5)
    _arrow(ax, Arr, (7.3, 3.05), (7.6, 3.05))
    _box(ax, Box, (0.3, 4.3, 0.0, 0.0)[:2], 9.3, 0.9,
         "IN: Hafsa 452 REAL (GroupKFold by batch)\nOUT: p_mature + gi + cn_pred + shap + conf", fs=6.5)
    _box(ax, Box, (0.3, 0.6), 9.3, 1.3,
         "HONESTY TABLES\nfull vs reduced (temp+MC+pH only) | in-dist vs cross (10-20pp drop)\nshuffled-y ~= 0 | Mullick-Syn0 + Zhang audits",
         face="#FFF7E6", fs=6)
    return _save(fig, "fig3_mlladder.png")


def fig_datagov():
    plt, Box, Arr = _mpl()
    fig, ax = plt.subplots(figsize=(8.2, 4.2))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    ax.set_title("Data Governance \u2014 train / audit / quarantine lanes", fontsize=9, color=ECO_TEXT, weight="bold", pad=10)
    _box(ax, Box, (0.3, 3.4), 3.0, 1.4, "TRAIN (T1 REAL)\nHafsa-Kibria 452\nCC-BY-4.0", face="#D8F3DC", bold=True, fs=7.5)
    _box(ax, Box, (3.6, 3.4), 3.0, 1.4, "AUDIT (never train)\nMullick Syn==0 + Zhang\nGroupKFold / distrib check", fs=7.5)
    _box(ax, Box, (6.9, 3.4), 2.7, 1.4, "QUARANTINE\nsensor_log\nbarred from training", face="#FEE2E2", fs=7.5)
    _box(ax, Box, (0.3, 1.7), 9.3, 1.2,
         "GATE: datacheck --strict at every load\nCN 4-150 | pH 0-14 | moist 0-100% | sum w = 1+-1e-6 | zero synthetic rows",
         face="#FEF3C7", fs=6)
    for x in (1.8, 5.1, 8.25):
        _arrow(ax, Arr, (x, 3.4), (x, 2.8))
    ax.text(8.25, 3.1, "X", fontsize=14, color="#B91C1C", ha="center", va="center", weight="bold")
    return _save(fig, "fig4_datagov.png")


def fig_hardware():
    plt, Box, Arr = _mpl()
    fig, ax = plt.subplots(figsize=(8.2, 4.2))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    ax.set_title("Hardware Lane (OPTIONAL) \u2014 floor default, ceiling if stocked", fontsize=9, color=ECO_TEXT, weight="bold", pad=10)
    _box(ax, Box, (0.3, 2.6), 2.4, 1.4, "FLOOR default\nDS18B20 + capacitive\n(<Rs300, loanable)", face="#D8F3DC", fs=7)
    _box(ax, Box, (0.3, 1.0), 2.4, 1.2, "CEILING if stocked\nJXCT 7-in-1 via MAX485\n9600 8N1 (not ZTS)", ls="--", fs=7)
    _box(ax, Box, (3.2, 2.6), 1.8, 1.4, "ESP32\nPOST LAN\n:8000/ingest", bold=True, fs=7.5)
    _box(ax, Box, (5.5, 2.6), 2.0, 1.4, "Pre-fill tile\n-> re-rank\nrecipes", fs=7.5)
    _box(ax, Box, (8.0, 2.6), 1.6, 1.4, "Manual\nentry\nfallback", face="#FFF7E6", ls="--", fs=7.5)
    _arrow(ax, Arr, (2.7, 3.3), (3.2, 3.3))
    _arrow(ax, Arr, (2.7, 1.6), (3.2, 2.7))
    _arrow(ax, Arr, (5.0, 3.3), (5.5, 3.3))
    _arrow(ax, Arr, (7.5, 3.3), (8.0, 3.3))
    ax.text(5.0, 1.2, "Sub-Rs5k NPK = EC-derived trend only \u2014 gated out of recipe decisions",
            ha="center", fontsize=7, color="#92400E",
            bbox=dict(facecolor="#FEF3C7", edgecolor=ECO_GOLD, boxstyle="round,pad=0.3"))
    return _save(fig, "fig5_hardware.png")


def build_figures():
    return {
        "Fig. 1: L0\u2013L6 system architecture (hardware optional, quarantined).": fig_architecture(),
        "Fig. 2: 5-step user flowchart with guards and manual-entry fallback.": fig_userflow(),
        "Fig. 3: ML ladder with kill bar and honesty tables.": fig_mlladder(),
        "Fig. 4: Data-governance lanes with quarantine barred from training.": fig_datagov(),
        "Fig. 5: Optional hardware lane \u2014 floor vs ceiling profiles.": fig_hardware(),
    }

# ---------------------------------------------------------------- content
SECTIONS = [
    ("Project Title", [
        "CompostMitra \u2014 Plant-Need-Driven Compost Recipe Recommender with Offline ML Quality Prediction.",
        "One-line goal: a zero-budget, offline Streamlit app where a home gardener ticks plants + kitchen waste and gets 3 plant-need-matched weekly recipes with predicted maturity (p_mature + GI/C-N), per-scrap impact, and kg/Rs/CO2e benefits \u2014 backed by literature-grounded REAL data and cross-validated sklearn, demoable offline in 60 seconds. Optional ESP32 snapshot pre-fills the wizard; manual entry is the graceful fallback.",
    ]),
    ("Abstract", [
        "Home gardeners guess compost mixes, harm plants (excess nitrogen at fruiting grows leaves, not tomatoes), and send canteen waste to landfill, while no public recipe-to-plant-need dataset exists. CompostMitra answers with an offline-first bundle: a Streamlit 5-step wizard (Plants \u2192 Waste \u2192 Recipe \u2605 \u2192 Impact \u2192 Benefits+Validation) sharing one core/ with a thin FastAPI service (/predict, /recipe, /ingest, /health). Training uses ONLY 452 real Hafsa-Kibria rows (CC-BY-4.0); Mullick Synthetic==0 is a grouping audit, Zhang (310-row file) a distribution check, and Cornell/UNL/Permies tables a calculator for 25 ingredients and 15 plants \u2014 zero synthetic training rows, GroupKFold by batch, and a kill bar (beat majority +5pp or fall back to rules). M1 evidence is concrete: blender Cornell CN=30.4 PASS (28\u201332), datacheck --strict PASS, 13 tests passed, tomato smoke C/N 25.96, pH 6.98, p_mature 0.84, GI 88%. Every output carries \u2018Supplement, builds soil \u2014 not fertilizer replacement\u2019 with tier footnote T1 REAL | LIT calc | D1 proxy, in association-only wording.",
    ]),
    ("Introduction", [
        "Hostel and canteen food waste in Indian colleges goes to bins while campus soils stay poor. Students who try composting get conflicting advice and no clear signal for when compost is mature, how much to apply, or which plants it suits.",
        "CompostMitra is an offline-first student bundle. Streamlit runs in under 3s without internet and shares its core with a thin FastAPI service; there is no React, Postgres, or auth by design, and seed 42 keeps every run repeatable. A deterministic blender turns weighed scraps into an initial-condition estimate, sklearn predicts maturity, and a rules ranker matches compost to plant needs with Phosphorus-cap and pH safety.",
        "1.1 Motivation. Three gaps force this design. First, maturity guesswork: gardeners apply immature compost and burn roots because C/N alone cannot certify readiness without GI and stability signals. Second, no plant linkage: calculators give ratios but never rank which mix suits tomato vs spinach vs rose. Third, overclaimed sensing: cheap NPK probes repeat EC (adj-R2 0.05\u20130.54), so kits that display lab-grade NPK mislead students. CompostMitra therefore ships maturity classification with honesty tables, per-plant ranking, and trend-only NPK display.",
    ]),
    ("Existing System", [
        "TABLE:existing",
        "2.1 Limitations of existing systems. (i) Lab bioassays certify maturity but offer no offline student tool and no plant-dose link. (ii) Single-ratio calculators overstate readiness without GI/pH/stability. (iii) Prior tree/fusion models (R2 up to 0.977 GI) train on lab/reactor manure and shift on kitchen scraps, with no plant-need matching. (iv) Sensor rigs log data without train/quarantine separation or cross-batch validation. (v) Cheap-probe kits overclaim NPK accuracy.",
        "2.2 Outcome of the survey. Each limitation maps to a locked decision: bioassay-only \u2192 GI+C/N+T classifier with honesty tables; ratio-only \u2192 blender + ML + ranker stack; manure-only models \u2192 REAL-only training with disclosed 10\u201320pp cross drop; unseparated sensing \u2192 quarantined sensor_log barred from training; NPK overclaim \u2192 EC-derived trend-only display gated out of decisions.",
    ]),
    ("Problem Statement", [
        "Students composting kitchen scraps lack an offline, low-cost way to know whether compost is mature (GI>=80, C/N<=20\u201325, T-value<0.6), which plants it fits, and how much to apply \u2014 because prior models train on lab/reactor manure data, provide no plant-need matching, assume connectivity and servers, and overclaim cheap NPK probe accuracy. CompostMitra addresses this with REAL-only training, a plant-need ranker, an offline Streamlit + thin FastAPI bundle, and quarantined sensing with trend-only NPK display.",
    ]),
    ("Objectives", [
        "1. Predict maturity as p_mature with GI and C/N support, where RF/XGB must exceed the Dummy majority baseline by 5pp on GroupKFold by batch_key or the system falls back to rules.",
        "2. Enforce zero synthetic training rows (datacheck --strict PASS) with GroupKFold everywhere and cross-test on Mullick Synthetic==0 showing the expected 10\u201320pp drop in honesty tables.",
        "3. Ship a Cornell 30:1 blender over 25 ingredients reproducing the reference mix at CN=30.4 PASS, blocking meat/dairy/oil with a clear message.",
        "4. Rank 3 plant-matched recipes for each of 15 plants (cosine \u2212 P-cap \u2212 pH-penalty) with leave-one-out stability and kg/Rs/CO2e benefits.",
        "5. Serve offline in under 3s via Streamlit primary with identical FastAPI results on the same core/, seed 42, no React/Postgres/auth.",
        "6. Publish honesty and safety evidence on every run: full-vs-reduced and in-dist-vs-cross tables, shuffled-y check, SHAP ranking, fixed supplement disclaimer, tier footnote, and association-only wording.",
    ]),
    ("Proposed System", [
        "Four parts plus a planned sensing lane. (1) Data governance: Hafsa 452 sole training source; Mullick-Syn0 + Zhang distribution audits; Cornell/UNL/Permies + 15 plant needs calculator-only; canteen survey PARKED per ADR-010; datacheck rejects any synthetic row. (2) ML core: features Day/Temp/MC/pH/C-N/NH3/NO3/TN/TOC/EC/OM; primary p_mature with GI and C/N support; gates GI>=80, C/N<=20\u201325, T<0.6; ladder Dummy \u2192 Ridge/LogReg \u2192 RF(200, d<=10, leaf>=5, seed 42) \u2192 XGB with +5pp kill bar, honesty tables, and SHAP. (3) Blender + ranker: Cornell-verified blends (M1 CN=30.4), top-3 cosine-minus-penalty ranking, LOO per-scrap stability, kg/Rs/CO2e benefits (tomato smoke: 25.96 / 88% / 0.84). (4) Serving: Streamlit primary offline <3s; thin FastAPI on the same core/; SQLite planned with CSV fallback; Docker planned with venv fallback.",
        "TABLE:milestones",
        "FIGURE:all",
    ]),
    ("Methodology", [
        "1. Lock data lanes and provenance (Hafsa T1 REAL; Mullick-Syn0 + Zhang audits; LIT calc tables; sensor_log D1-proxy quarantine; canteen PARKED). 2. Require datacheck --strict PASS with zero synthetic rows before any training. 3. Build the 25-ingredient blender, verify Cornell 30:1 (M1 CN=30.4), block meat/dairy/oil. 4. Build ML frames with batch_key preserved and GroupKFold everywhere; define p_mature from GI>=80 + C/N<=20\u201325 + T<0.6. 5. Run the seed-42 ladder with +5pp kill bar, honesty tables, and SHAP. 6. Build the 15-plant ranker (cosine \u2212 P-cap \u2212 pH), emit 3 recipes with dose, benefits, and LOO; run tomato smoke. 7. Serve through shared core/ (Streamlit <3s; FastAPI + SQLite planned with fallbacks; pytest gate). 8. Integrate floor-first hardware (DS18B20 + capacitive; JXCT ceiling if stocked) via LAN /ingest with trend-only NPK and quarantined log. 9. Repeat datacheck + pytest + smoke on every change and label every output with the supplement disclaimer, tier footnote, and association-only wording.",
    ]),
    ("System Requirement Specifications", [
        "Functional: (F1) 5-step wizard Plants\u2192Waste\u2192Recipe\u2605\u2192Impact\u2192Benefits offline <3s. (F2) Top-3 ranked recipes with C/N, NPK, pH, grade, and maturity. (F3) p_mature + GI/C-N with SHAP and confidence. (F4) LOO per-scrap sensitivity. (F5) kg/Rs/CO2e benefits with printable summary. (F6) Quarantined /ingest pre-fill with manual-entry fallback. Non-functional: one laptop, no GPU, no network; deterministic seed 42; every claim association-only with disclaimer + tier footnote + sanity labels.",
        "TABLE:hardware",
        "TABLE:software",
    ]),
    ("Applications of the Project", [
        "Hostel/home kitchen composting with a clear mature-or-not signal (GI>=80, C/N<=20\u201325). Campus gardens and nurseries dosing 15 plants with ranked recipes and measured benefits. Classroom teaching of data governance (REAL-only, quarantine, honesty tables). Bulk-generator and society pits needing an offline <3s check. Low-cost sensing pilots with trend-only NPK. Future scope: own-batch-tracked lab data (>=30 batches) as a v2 unlock, incipient-fault-style drift monitors, and a brownfield canteen pilot \u2014 all through existing battery gates.",
    ]),
    ("Conclusion", [
        "At M1, CompostMitra shows a governed, testable path from kitchen scraps to plant-matched advice: REAL-only training on 452 rows, batch-grouped validation, a Cornell-verified blender (CN=30.4), and offline-first serving, with the ladder-plus-kill-bar, honesty tables, and SHAP keeping claims modest and association-only. FastAPI, SQLite, hardware, and Docker remain planned with named M1 fallbacks, so the next phase completes serving, sensing, and longitudinal tracking without changing the core design. Each output reminds the user of safe use: Supplement, builds soil \u2014 not fertilizer replacement.",
    ]),
    ("References", ["TABLE:references"]),
    ("SDG Goals Mapping", [
        "SDG 11 Sustainable Cities and Communities: diverts hostel/kitchen waste from dumps into local pits and cleaner neighborhoods. SDG 12 Responsible Consumption and Production (Target 12.3): routes scraps to compost with measured kg/Rs/CO2e per recipe. SDG 13 Climate Action: avoids landfill methane and tracks CO2e avoided. SDG 15 Life on Land: improves soil via maturity-gated compost, labeled as a supplement that builds soil, not fertilizer replacement.",
    ]),
]

EXISTING_ROWS = [
    ["Paper Details", "Observations", "Gap Identified"],
    ["Zucconi et al. 1981 (GI bioassay); USCC TMECC; Buchanan & Brinton 2001; OSU EM-9217",
     "GI>=80, C/N<=25, T<0.6 define maturity acceptance",
     "Lab assays only; no offline student tool, no plant-dose link"],
    ["Bernal et al. 1998/2009 (Bioresour. Technol.)",
     "C/N ranges reported; C/N alone insufficient without GI/pH/stability",
     "Ratio calculators overstate readiness; no combined classifier"],
    ["Wan et al. 2022 (R2 0.977 GI); Li et al. 2023 (Extra Trees); Wang et al. 2024 (RF/ANN + SHAP)",
     "Tree/fusion models predict GI and C/N strongly in-lab",
     "Lab/reactor manure data; kitchen-scrap shift; no plant matching; needs connectivity"],
    ["Khandakar et al. 2025 (ESP32 rig, 452 rows); Mullick (46-batch audit); Zhang (distribution check)",
     "Sole REAL training source + batch-grouped audits",
     "Rigs log without train/quarantine separation or cross-batch validation"],
    ["Estrada et al. 2025 CGIAR (NPK adj-R2 0.05\u20130.54); Cornell chemistry; UNL G2222",
     "Cheap probes repeat EC; Cornell/UNL give 30:1 tables",
     "Probe overclaiming; tables give ratios but no maturity or ranking"],
]

MILESTONE_ROWS = [
    ["Milestone", "Deliverable and exit bar"],
    ["M0: data governance", "Lanes frozen; datacheck --strict PASS; zero synthetic rows"],
    ["M1: blender + shell (done)", "CN=30.4 PASS; 13 tests; Streamlit <3s; tomato smoke"],
    ["M2: ML ladder", "GroupKFold; +5pp kill bar; honesty tables + SHAP or rules fallback"],
    ["M3: serving + log", "FastAPI same core/; SQLite (CSV fallback); /ingest quarantine"],
    ["M4: hardware lane", "Floor DS18B20+capacitive; ceiling JXCT if stocked; manual fallback"],
    ["M5: synopsis + viva", "This document; USB bundle; 60s click path + Q/A bank"],
]

BATTERY_ROWS = [
    ["Frozen bar", "Threshold", "M1 current (sanity, not proof)"],
    ["Cornell blend", "28\u201332", "30.4 PASS"],
    ["Streamlit cold load", "<3s", "0.185s (M1 gate host)"],
    ["Tomato p_mature", "0.84\u00b10.04", "0.84"],
    ["Tomato GI", ">=80%", "88%"],
    ["Cross-dataset drop", "disclosed 10\u201320pp", "audit pending M2"],
    ["Shuffled-y", "~=0", "pending M2"],
]

HW_ROWS = [
    ["Item", "Specification"],
    ["Student laptop", "4-core CPU, 8GB RAM; offline Streamlit <3s (M1 host)"],
    ["Floor sensing (default)", "DS18B20 temp + capacitive moisture, ESP32, USB, breadboard (<Rs300, loanable)"],
    ["Ceiling sensing (if stocked)", "JXCT 7-in-1 RS485 + RS485-TTL + 12V supply; 9600 8N1 (confirm JXCT vs ZTS label)"],
    ["Gateway", "ESP32 LAN POST to FastAPI /ingest; no internet required"],
    ["NPK note", "Sub-Rs5k NPK shown as EC-derived trend only; never trains, never doses"],
]

SW_ROWS = [
    ["Item", "Specification"],
    ["Python", "3.11 (pinned)"],
    ["UI / serving", "Streamlit 1.38.0 primary offline; FastAPI + Uvicorn thin (planned, same core/)"],
    ["ML / data", "scikit-learn 1.5.1, pandas 2.2.2, plotly 5.24.1, XGBoost 2.1.1, SHAP"],
    ["Storage / quality", "SQLite planned (CSV fallback); pytest 8.3.2 (13 passing); Docker planned (venv fallback)"],
    ["OS / excluded", "Windows 10/11 or Ubuntu 22.04; Git; no React/Postgres/auth by design"],
]

REF_ROWS = [
    ["[1]", "F. Zucconi et al., \u201cEvaluating toxicity of immature compost,\u201d BioCycle, 1981. (GI bioassay origin.)"],
    ["[2]", "M. P. Bernal et al., \u201cComposting of animal manures and chemical criteria for compost maturity assessment,\u201d Bioresour. Technol., vol. 63, no. 1, pp. 91\u201399, 1998."],
    ["[3]", "M. P. Bernal et al., \u201cCompost maturity: a review,\u201d Bioresour. Technol., vol. 100, 2009."],
    ["[4]", "U.S. Composting Council, TMECC; Buchanan & Brinton, CCQC maturity index, 2001; Oregon State Univ. EM-9217."],
    ["[5]", "Y. Wan et al., \u201cFusion models for compost maturity prediction,\u201d Bioresour. Technol., vol. 365, art. 128107, 2022."],
    ["[6]", "X. Li et al., \u201cExtra Trees for compost quality modeling,\u201d Bioresour. Technol., vol. 385, art. 129444, 2023."],
    ["[7]", "Z. Wang et al., \u201cRF/ANN compost prediction with SHAP,\u201d Bioresour. Technol., vol. 400, art. 130663, 2024."],
    ["[8]", "A. Khandakar et al., \u201cESP32 sensor rig and compost dataset,\u201d Comput. Electr. Eng., vol. 123, art. 110115, 2025."],
    ["[9]", "J. Estrada et al., CGIAR report on low-cost soil sensors, 2025. Available: https://hdl.handle.net/10568/180684"],
    ["[10]", "Cornell Waste Management Institute, \u201cCompost chemistry.\u201d Available: http://compost.css.cornell.edu/chemistry.html"],
    ["[11]", "A. Browning, \u201cComposting,\u201d Univ. Nebraska-Lincoln, G2222, 2013."],
]

FOOT = "T1 REAL | LIT calc | D1 proxy"
DISC = "Supplement, builds soil \u2014 not fertilizer replacement. Model estimates reflect statistical associations on historical proxy data (sanity check, not proof)."

# ---------------------------------------------------------------- PDF
def build_pdf(figs):
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.platypus import (
        SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
        Image, PageBreak, KeepTogether,
    )
    from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT

    DARK = colors.HexColor("#2D6A4F")
    SAGE = colors.HexColor("#EDF2E7")
    CREAM = colors.HexColor("#FFFBEB")
    GOLD = colors.HexColor("#DDA15E")
    SLATE = colors.HexColor("#52796F")
    TEXT = colors.HexColor("#1C2D27")
    LIGHT = colors.HexColor("#F5F7F2")

    stTitle = ParagraphStyle("Title2", fontName="Helvetica-Bold", fontSize=13, leading=16, textColor=DARK, alignment=TA_CENTER, spaceAfter=2)
    stHead = ParagraphStyle("Head", fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=colors.HexColor("#8B0000"), alignment=TA_CENTER, spaceBefore=4, spaceAfter=2)
    stDept = ParagraphStyle("Dept", fontName="Helvetica-Bold", fontSize=9, leading=11, textColor=TEXT, alignment=TA_CENTER)
    stSub = ParagraphStyle("Sub", fontName="Helvetica", fontSize=8.5, leading=10.5, textColor=TEXT, alignment=TA_CENTER)
    stSec = ParagraphStyle("Sec", fontName="Helvetica-Bold", fontSize=11, leading=14, textColor=DARK, spaceBefore=10, spaceAfter=4, keepWithNext=True)
    stBody = ParagraphStyle("Body", fontName="Helvetica", fontSize=9, leading=12.5, textColor=TEXT, alignment=TA_JUSTIFY, spaceAfter=4)
    stBull = ParagraphStyle("Bull", parent=stBody, leftIndent=14, firstLineIndent=0, bulletIndent=6, spaceAfter=2)
    stCap = ParagraphStyle("Cap", fontName="Helvetica-Oblique", fontSize=7.5, leading=9.5, textColor=SLATE, alignment=TA_CENTER, spaceBefore=2, spaceAfter=6)
    stFoot = ParagraphStyle("Foot", fontName="Helvetica-Oblique", fontSize=7, leading=8.5, textColor=SLATE, alignment=TA_CENTER)
    stCell = ParagraphStyle("Cell", fontName="Helvetica", fontSize=7.5, leading=9.5, textColor=TEXT)
    stCellH = ParagraphStyle("CellH", parent=stCell, fontName="Helvetica-Bold", textColor=colors.white, alignment=TA_CENTER)
    stCellC = ParagraphStyle("CellC", parent=stCell, alignment=TA_CENTER)

    def esc(t):
        return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

    def hdr_table(data, widths, header=True):
        rows = []
        for i, r in enumerate(data):
            if i == 0 and header:
                rows.append([Paragraph(f"<b>{esc(c)}</b>", stCellH) for c in r])
            else:
                rows.append([Paragraph(esc(c), stCell if j > 0 else stCellC) if not (len(r) == 2 and j == 0 and r[0].startswith("["))
                             else Paragraph(f"<b>{esc(c)}</b>", stCellC) for j, c in enumerate(r)])
        t = Table(rows, colWidths=widths, repeatRows=1 if header else 0)
        style = [
            ("BACKGROUND", (0, 0), (-1, 0), DARK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#9AA5A1")),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ]
        for i in range(1, len(rows)):
            if i % 2 == 0:
                style.append(("BACKGROUND", (0, i), (-1, i), LIGHT))
        t.setStyle(TableStyle(style))
        return t

    W = A4[0] - 36 * mm
    story = []
    # Cover header
    story.append(Paragraph("BMS INSTITUTE OF TECHNOLOGY &amp; MANAGEMENT", ParagraphStyle("c1", parent=stHead, textColor=colors.HexColor("#C00000"), fontSize=13)))
    story.append(Paragraph("(An Autonomous Institution affiliated to VTU, Belagavi)", stSub))
    story.append(Paragraph("Yelahanka, Bengaluru.", stSub))
    story.append(Spacer(1, 3))
    story.append(Paragraph("DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING", stDept))
    story.append(Spacer(1, 2))
    story.append(Paragraph("SCHEME - 2022", stSub))
    story.append(Paragraph(f"ACADEMIC YEAR : {AY}", stSub))
    story.append(Spacer(1, 2))
    story.append(Paragraph("ENVIRONMENTAL SCIENCE PROJECT SYNOPSIS", ParagraphStyle("evs", parent=stTitle, fontSize=12)))
    story.append(Spacer(1, 6))

    info = [
        [Paragraph(f"<b>Name of Guide :</b> {GUIDE}", stCell), Paragraph(f"<b>Code:</b> {CODE}", stCell)],
        [Paragraph(f"<b>Semester :</b> {SEM}", stCell), Paragraph(f"<b>Section :</b> {SECTION}", stCell)],
    ]
    t = Table(info, colWidths=[W * 0.62, W * 0.38])
    t.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.7, TEXT), ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#9AA5A1")),
                           ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                           ("LEFTPADDING", (0, 0), (-1, -1), 6)]))
    story.append(t)
    story.append(Spacer(1, 6))
    team_data = [["Sl No", "NAME OF STUDENT (Block Letters)", "USN (Block Letters)", "Email-Id", "Contact No."]]
    for s, u, n in TEAM:
        team_data.append([s, n.upper(), u, "\u2014", "\u2014"])
    team_rows = [[Paragraph(f"<b>{c}</b>" if i == 0 else c, stCellH if i == 0 else stCellC) for c in r] for i, r in enumerate(team_data)]
    tt = Table(team_rows, colWidths=[W * 0.08, W * 0.34, W * 0.20, W * 0.19, W * 0.19], repeatRows=1)
    tt.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), DARK), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#9AA5A1")), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                            ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
    story.append(tt)
    story.append(Spacer(1, 6))
    title_box = [[Paragraph(f"<b>Project Title:</b> {TITLE}", ParagraphStyle("pt", parent=stCell, fontSize=9, leading=12))]]
    pt = Table(title_box, colWidths=[W])
    pt.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.9, DARK), ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#EAF4EC")),
                            ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                            ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8)]))
    story.append(pt)
    story.append(Spacer(1, 4))
    story.append(Paragraph(f"Tier Footnote: {FOOT} &nbsp;&bull;&nbsp; {DISC}", stFoot))

    sec_no = 0
    for sec, paras in SECTIONS:
        sec_no += 1
        story.append(Paragraph(f"{sec_no}. {sec.upper()}" if sec not in ("Project Title",) else f"{sec_no}. {sec.upper()}", stSec))
        for p in paras:
            if p == "TABLE:existing":
                story.append(hdr_table(EXISTING_ROWS, [W * 0.30, W * 0.36, W * 0.34]))
                story.append(Paragraph("Table 1: Existing systems \u2014 observations and gaps.", stCap))
            elif p == "TABLE:milestones":
                story.append(hdr_table(MILESTONE_ROWS, [W * 0.28, W * 0.72]))
                story.append(Paragraph("Table 2: Staged plan of work (twin logic frozen before tuning; every milestone ends in a battery re-run).", stCap))
                story.append(hdr_table(BATTERY_ROWS, [W * 0.30, W * 0.30, W * 0.40]))
                story.append(Paragraph("Table 3: Frozen acceptance battery with M1 current values (sanity check, not proof).", stCap))
            elif p == "FIGURE:all":
                for cap, path in figs.items():
                    story.append(Image(str(path), width=W, height=W * 0.55, hAlign="CENTER"))
                    story.append(Paragraph(cap + f" Tier: {FOOT}.", stCap))
            elif p == "TABLE:hardware":
                story.append(Paragraph("<b>Hardware Requirements</b>", ParagraphStyle("hwb", parent=stBody, fontName="Helvetica-Bold", spaceBefore=4)))
                story.append(hdr_table(HW_ROWS, [W * 0.30, W * 0.70]))
            elif p == "TABLE:software":
                story.append(Paragraph("<b>Software Requirements</b>", ParagraphStyle("swb", parent=stBody, fontName="Helvetica-Bold", spaceBefore=4)))
                story.append(hdr_table(SW_ROWS, [W * 0.30, W * 0.70]))
                story.append(Paragraph(f"Tier Footnote: {FOOT}.", stCap))
            elif p == "TABLE:references":
                stRef = ParagraphStyle("Ref", parent=stBody, fontSize=8.5, leading=11, leftIndent=18, firstLineIndent=-18, spaceAfter=3)
                for num, ref in REF_ROWS:
                    story.append(Paragraph(f"<b>{esc(num)}</b>&nbsp;&nbsp;{esc(ref)}", stRef))
            elif p.startswith("1. ") or p.startswith("2. ") or p.startswith("3. ") or p.startswith("4. ") or p.startswith("5. ") or p.startswith("6. ") or p[0:2] in ("F1", "F2", "F3", "F4", "F5", "F6"):
                import re as _re
                bullet = _re.sub(r"^\d+\.\s*", "", p)
                story.append(Paragraph(esc(bullet), stBull, bulletText="\u2022"))
            elif p.startswith(("1.1", "2.1", "2.2", "4.1")):
                num = p.split(" ", 1)[0]
                rest = p.split(" ", 1)[1] if " " in p else ""
                story.append(Paragraph(f"<b>{esc(num)}</b> {esc(rest)}", stBody))
            else:
                story.append(Paragraph(esc(p), stBody))
        if sec in ("Proposed System", "System Requirement Specifications"):
            story.append(Paragraph(f"Tier Footnote: {FOOT} &nbsp;&bull;&nbsp; {DISC}", stFoot))
    story.append(Spacer(1, 12))
    sig = [[Paragraph("<br/><br/>Signature of Guide<br/><br/>(Seal &amp; Date)", stCellC)]]
    st2 = Table(sig, colWidths=[W * 0.45], hAlign="LEFT")
    st2.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.6, TEXT), ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 10)]))
    story.append(st2)

    def footer(canvas, doc):
        canvas.saveState()
        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(SLATE)
        canvas.drawCentredString(A4[0] / 2, 14 * mm, f"CompostMitra \u2014 Dept of AI & ML, BMSIT&M \u00b7 {AY} \u00b7 Page {doc.page}")
        canvas.setFont("Helvetica-Oblique", 6)
        canvas.drawCentredString(A4[0] / 2, 10 * mm, f"{FOOT} \u00b7 {DISC[:80]}\u2026")
        canvas.restoreState()

    doc = SimpleDocTemplate(str(PDF_OUT), pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=18 * mm,
                            title="CompostMitra EVS Synopsis 2026-27", author="CompostMitra Team")
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    return PDF_OUT

# ---------------------------------------------------------------- DOCX
def build_docx(figs):
    import docx as DX
    from docx.shared import Pt, Inches, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.enum.table import WD_TABLE_ALIGNMENT

    doc = DX.Document()
    sec = doc.sections[0]
    sec.left_margin = Inches(1.0)
    sec.right_margin = Inches(0.8)
    sec.top_margin = Inches(0.8)
    sec.bottom_margin = Inches(0.8)
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10)

    def center(text, bold=False, size=10, color=None):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        r.bold = bold
        r.font.size = Pt(size)
        if color:
            r.font.color.rgb = RGBColor(*color)
        return p

    def heading(text):
        p = doc.add_paragraph()
        r = p.add_run(text)
        r.bold = True
        r.font.size = Pt(12)
        r.font.color.rgb = RGBColor(0x2D, 0x6A, 0x4F)
        return p

    def body(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.add_run(text).font.size = Pt(9.5)
        return p

    def bullet(text):
        p = doc.add_paragraph(style="List Bullet")
        p.clear()
        p.add_run(text).font.size = Pt(9.5)
        return p

    def table(rows, widths=None, hdr=True):
        t = doc.add_table(rows=1, cols=len(rows[0]))
        t.style = "Light Grid Accent 1"
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        for j, c in enumerate(rows[0]):
            cell = t.rows[0].cells[j]
            cell.text = ""
            r = cell.paragraphs[0].add_run(c)
            r.bold = True
            r.font.size = Pt(8)
        for row in rows[1:]:
            cells = t.add_row().cells
            for j, c in enumerate(row):
                cells[j].text = ""
                cells[j].paragraphs[0].add_run(c).font.size = Pt(8)
        return t

    def caption(text):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        r.italic = True
        r.font.size = Pt(8)
        r.font.color.rgb = RGBColor(0x52, 0x79, 0x6F)
        return p

    center("BMS INSTITUTE OF TECHNOLOGY & MANAGEMENT", bold=True, size=14, color=(0xC0, 0x00, 0x00))
    center("(An Autonomous Institution affiliated to VTU, Belagavi)")
    center("Yelahanka, Bengaluru.")
    center("DEPARTMENT OF ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING", bold=True, size=10)
    center("SCHEME - 2022", size=9)
    center(f"ACADEMIC YEAR : {AY}", size=9)
    center("ENVIRONMENTAL SCIENCE PROJECT SYNOPSIS", bold=True, size=12)
    t = doc.add_table(rows=2, cols=2)
    t.style = "Light Grid Accent 1"
    t.rows[0].cells[0].text = f"Name of Guide : {GUIDE}"
    t.rows[0].cells[1].text = f"Code: {CODE}"
    t.rows[1].cells[0].text = f"Semester : {SEM}"
    t.rows[1].cells[1].text = f"Section : {SECTION}"
    team_head = ["Sl No", "NAME OF STUDENT (Block Letters)", "USN (Block Letters)", "Email-Id", "Contact No."]
    team_rows = [[s, n.upper(), u, "\u2014", "\u2014"] for s, u, n in TEAM]
    table([team_head] + team_rows)
    p = doc.add_paragraph()
    r = p.add_run(f"Project Title: {TITLE}")
    r.bold = True
    n = 0
    for sec_name, paras in SECTIONS:
        n += 1
        heading(f"{n}. {sec_name.upper()}")
        for ptext in paras:
            if ptext == "TABLE:existing":
                table(EXISTING_ROWS)
                caption("Table 1: Existing systems \u2014 observations and gaps.")
            elif ptext == "TABLE:milestones":
                table(MILESTONE_ROWS)
                caption("Table 2: Staged plan of work.")
                table(BATTERY_ROWS)
                caption("Table 3: Frozen acceptance battery with M1 current values (sanity check, not proof).")
            elif ptext == "FIGURE:all":
                for cap, path in figs.items():
                    doc.add_picture(str(path), width=Inches(5.8))
                    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
                    caption(cap + f" Tier: {FOOT}.")
            elif ptext == "TABLE:hardware":
                body("Hardware Requirements")
                table(HW_ROWS)
            elif ptext == "TABLE:software":
                body("Software Requirements")
                table(SW_ROWS)
                caption(f"Tier Footnote: {FOOT}.")
            elif ptext == "TABLE:references":
                for num, ref in REF_ROWS:
                    pp = doc.add_paragraph()
                    pp.paragraph_format.left_indent = Inches(0.3)
                    pp.paragraph_format.first_line_indent = Inches(-0.3)
                    r1 = pp.add_run(f"{num}  ")
                    r1.bold = True
                    r1.font.size = Pt(9)
                    r2 = pp.add_run(ref)
                    r2.font.size = Pt(9)
            elif ptext.startswith(("1.1 ", "2.1 ", "2.2 ")):
                num = ptext.split(" ", 1)[0]
                rest = ptext.split(" ", 1)[1] if " " in ptext else ""
                pp = body("")
                pp.clear()
                r1 = pp.add_run(num + " ")
                r1.bold = True
                r1.font.size = Pt(9.5)
                r2 = pp.add_run(rest)
                r2.font.size = Pt(9.5)
            elif ptext[:2] in ("1.", "2.", "3.", "4.", "5.", "6.", "F1", "F2", "F3", "F4", "F5", "F6"):
                import re as _re2
                bullet(_re2.sub(r"^\d+\.\s*", "", ptext))
            else:
                body(ptext)
        if sec_name in ("Proposed System", "System Requirement Specifications"):
            caption(f"Tier Footnote: {FOOT} \u00b7 {DISC}")
    doc.add_paragraph("")
    p = doc.add_paragraph("Signature of Guide (Seal & Date)")
    # footer
    sec.footer.paragraphs[0].text = f"CompostMitra \u2014 Dept of AI & ML, BMSIT&M \u00b7 {AY} \u00b7 {FOOT}"
    doc.save(DOCX_OUT)
    return DOCX_OUT


def main():
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    print("Building figures ...")
    figs = build_figures()
    print("Building PDF ...")
    pdf = build_pdf(figs)
    print("Building DOCX ...")
    docx_path = build_docx(figs)
    print(f"PDF: {pdf} ({pdf.stat().st_size / 1024:.0f} KB)")
    print(f"DOCX: {docx_path} ({docx_path.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    sys.exit(main())
