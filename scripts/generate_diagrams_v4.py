# -*- coding: utf-8 -*-
"""Generate publication-grade, ultra-clean avant-garde diagrams for CompostMitra Synopsis.
Uses 2x supersampling with Lanczos resampling for silky-smooth antialiased curves and crisp typography.
"""
import os
import math
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG_DIR = os.path.join(ROOT, ".omo", "report", "synopsis_figs_v3")
os.makedirs(FIG_DIR, exist_ok=True)

# Fonts
FONT_DIR = "C:/Windows/Fonts"
FONT_REG = os.path.join(FONT_DIR, "segoeui.ttf") if os.path.exists(os.path.join(FONT_DIR, "segoeui.ttf")) else os.path.join(FONT_DIR, "arial.ttf")
FONT_BOLD = os.path.join(FONT_DIR, "segoeuib.ttf") if os.path.exists(os.path.join(FONT_DIR, "segoeuib.ttf")) else os.path.join(FONT_DIR, "arialbd.ttf")

# Palette
C_BG = (255, 255, 255)
C_TEXT_MAIN = (15, 23, 42)     # slate-900
C_TEXT_MUTED = (71, 85, 105)   # slate-600
C_TEXT_LIGHT = (148, 163, 184) # slate-400

# Blue / Slate (Pipeline)
C_BLUE_BORDER = (191, 219, 254)
C_BLUE_BG = (239, 246, 255)
C_BLUE_ACCENT = (37, 99, 235)

# Emerald / Green (Safe / Bio)
C_GREEN_BORDER = (167, 243, 208)
C_GREEN_BG = (236, 253, 245)
C_GREEN_ACCENT = (5, 150, 105)

# Crimson / Red (Barred / Gate)
C_RED_BORDER = (254, 202, 202)
C_RED_BG = (254, 242, 242)
C_RED_ACCENT = (220, 38, 38)

# Amber / Gold (Notes / Specs)
C_AMBER_BORDER = (253, 230, 138)
C_AMBER_BG = (255, 251, 235)
C_AMBER_ACCENT = (217, 119, 6)

# Slate / Neutral
C_SLATE_BORDER = (226, 232, 240)
C_SLATE_BG = (248, 250, 252)
C_SLATE_ACCENT = (71, 85, 105)

SCALE = 2  # 2x supersampling for buttery antialiasing

def get_font(size, bold=False):
    path = FONT_BOLD if bold else FONT_REG
    return ImageFont.truetype(path, size * SCALE)

def draw_rounded_card(d, x, y, w, h, radius=12, fill=C_BLUE_BG, border=C_BLUE_BORDER, border_width=2):
    xs = int(x * SCALE)
    ys = int(y * SCALE)
    ws = int(w * SCALE)
    hs = int(h * SCALE)
    rs = int(radius * SCALE)
    bws = int(border_width * SCALE)
    d.rounded_rectangle([xs, ys, xs + ws, ys + hs], radius=rs, fill=fill, outline=border, width=bws)

def draw_pill(d, x, y, text, font_size=11, fill=C_BLUE_ACCENT, text_color=(255, 255, 255), radius=10):
    f = get_font(font_size, bold=True)
    bb = d.textbbox((0, 0), text, font=f)
    tw = bb[2] - bb[0]
    th = bb[3] - bb[1]
    pad_h = int(10 * SCALE)
    pad_v = int(4 * SCALE)
    xs = int(x * SCALE)
    ys = int(y * SCALE)
    d.rounded_rectangle([xs, ys, xs + tw + pad_h * 2, ys + th + pad_v * 2], radius=int(radius * SCALE), fill=fill)
    d.text((xs + pad_h, ys + pad_v - int(1 * SCALE)), text, font=f, fill=text_color)
    return (tw + pad_h * 2) / SCALE, (th + pad_v * 2) / SCALE

def draw_centered_text(d, text, cx, cy, font_size=13, bold=False, color=C_TEXT_MAIN):
    f = get_font(font_size, bold=bold)
    bb = d.textbbox((0, 0), text, font=f)
    tw = bb[2] - bb[0]
    th = bb[3] - bb[1]
    d.text((int(cx * SCALE) - tw // 2, int(cy * SCALE) - th // 2), text, font=f, fill=color)

def draw_arrow(d, x1, y1, x2, y2, color=C_BLUE_ACCENT, width=3, arrow_size=12):
    xs1, ys1 = int(x1 * SCALE), int(y1 * SCALE)
    xs2, ys2 = int(x2 * SCALE), int(y2 * SCALE)
    ws = int(width * SCALE)
    s = int(arrow_size * SCALE)
    d.line([xs1, ys1, xs2, ys2], fill=color, width=ws)
    ang = math.atan2(ys2 - ys1, xs2 - xs1)
    d.polygon([
        (xs2, ys2),
        (int(xs2 - s * math.cos(ang - 0.45)), int(ys2 - s * math.sin(ang - 0.45))),
        (int(xs2 - s * math.cos(ang + 0.45)), int(ys2 - s * math.sin(ang + 0.45)))
    ], fill=color)

def draw_title(d, width, title_text, subtitle_text=None):
    f_title = get_font(18, bold=True)
    bb = d.textbbox((0, 0), title_text, font=f_title)
    tw = bb[2] - bb[0]
    d.text(((width * SCALE - tw) // 2, 24 * SCALE), title_text, font=f_title, fill=C_TEXT_MAIN)
    if subtitle_text:
        f_sub = get_font(11, bold=False)
        bb_sub = d.textbbox((0, 0), subtitle_text, font=f_sub)
        tw_sub = bb_sub[2] - bb_sub[0]
        d.text(((width * SCALE - tw_sub) // 2, 54 * SCALE), subtitle_text, font=f_sub, fill=C_TEXT_MUTED)

# ------------------------------------------------------------- FIGURE 1 -----
def generate_fig1():
    W, H = 1200, 720
    im = Image.new("RGBA", (W * SCALE, H * SCALE), C_BG)
    d = ImageDraw.Draw(im)

    draw_title(d, W, "CompostMitra: End-to-End System Pipeline & Architecture",
               "Zero-Budget Kitchen Waste to Plant-Ready Organic Guidance (Offline ML Core)")

    # 5 pipeline stages
    stages = [
        ("L0", "DATA LAYER", "452 Real Batches", "Hafsa-Kibria (CC BY 4.0)\nZero synthetic rows", C_BLUE_BG, C_BLUE_BORDER, C_BLUE_ACCENT),
        ("L1", "RECIPE BLEND", "Cornell 30:1 Rule", "25 Waste Ingredients\nStrict ratio balance", C_GREEN_BG, C_GREEN_BORDER, C_GREEN_ACCENT),
        ("L2", "ML PREDICT", "Quality Engine", "p_mature, GI & C/N\nOffline tree ensemble", C_BLUE_BG, C_BLUE_BORDER, C_BLUE_ACCENT),
        ("L3", "RANK & FIT", "Plant Need Match", "3 Ranked Recipes\nP-cap & pH penalties", C_GREEN_BG, C_GREEN_BORDER, C_GREEN_ACCENT),
        ("L4", "OFFLINE APP", "Streamlit UI", "Local execution < 3s\nZero cloud dependence", C_BLUE_BG, C_BLUE_BORDER, C_BLUE_ACCENT),
    ]

    card_w, card_h = 200, 190
    y_card = 95
    gap = 35
    start_x = (W - (len(stages) * card_w + (len(stages) - 1) * gap)) // 2

    for i, (lvl, header, title, detail, fill, border, accent) in enumerate(stages):
        x = start_x + i * (card_w + gap)
        draw_rounded_card(d, x, y_card, card_w, card_h, radius=14, fill=fill, border=border, border_width=2)
        # Header pill
        draw_pill(d, x + 16, y_card + 16, f"{lvl} • {header}", font_size=9, fill=accent)
        # Title
        f_t = get_font(13, bold=True)
        d.text(((x + 16) * SCALE, (y_card + 54) * SCALE), title, font=f_t, fill=C_TEXT_MAIN)
        # Detail lines
        f_d = get_font(10, bold=False)
        for line_idx, line in enumerate(detail.split("\n")):
            d.text(((x + 16) * SCALE, (y_card + 88 + line_idx * 22) * SCALE), line, font=f_d, fill=C_TEXT_MUTED)

        # Arrow to next
        if i < len(stages) - 1:
            arrow_x1 = x + card_w + 3
            arrow_x2 = arrow_x1 + gap - 6
            arrow_y = y_card + card_h // 2
            draw_arrow(d, arrow_x1, arrow_y, arrow_x2, arrow_y, color=C_BLUE_ACCENT, width=2.5, arrow_size=10)

    # Biological stage flow banner below cards
    bio_y = 310
    draw_rounded_card(d, start_x, bio_y, W - start_x * 2, 44, radius=8, fill=C_SLATE_BG, border=C_SLATE_BORDER, border_width=1.5)
    bio_text = "Compost Lifecycle:  Source Separation  →  Active Thermophilic Phase (55–65°C)  →  Curing Phase  →  Screening  →  Plant Application"
    draw_centered_text(d, bio_text, W // 2, bio_y + 22, font_size=10.5, bold=True, color=C_TEXT_MUTED)

    # Bottom 3 Architecture Pillars
    pillars = [
        ("QUARANTINE ENCLAVE (STRICT BAR)",
         "Sensor Logs Barred from Training",
         "• Field sensor noise is permanently barred from ML training\n• Prevents model drift from uncalibrated electrodes\n• Zero synthetic rows & zero field contamination",
         C_RED_BG, C_RED_BORDER, C_RED_ACCENT),
        ("LONGITUDINAL TRACKING (AUDIT)",
         "Continuous Plant Health Monitor",
         "• Tracks plant response over multi-week growth cycles\n• Validates real vegetative vigor & yield correlation\n• Closes feedback loop between recipe and soil health",
         C_GREEN_BG, C_GREEN_BORDER, C_GREEN_ACCENT),
        ("HARDWARE SPECIFICATION (FLOOR)",
         "Ultra Low-Cost Field Sensing",
         "• DS18B20 core temperature + Capacitive moisture v2.0\n• ESP32 LAN microcontroller (< ₹300 total kit cost)\n• Manual fallback: fully functional with typed inputs",
         C_AMBER_BG, C_AMBER_BORDER, C_AMBER_ACCENT),
    ]

    p_w = 345
    p_h = 220
    p_gap = 22
    p_start_x = (W - (len(pillars) * p_w + (len(pillars) - 1) * p_gap)) // 2
    p_y = 380

    for i, (pill_head, pill_sub, pill_body, fill, border, accent) in enumerate(pillars):
        px = p_start_x + i * (p_w + p_gap)
        draw_rounded_card(d, px, p_y, p_w, p_h, radius=14, fill=fill, border=border, border_width=2)
        draw_pill(d, px + 16, p_y + 16, pill_head, font_size=9, fill=accent)
        f_ps = get_font(12, bold=True)
        d.text(((px + 16) * SCALE, (p_y + 52) * SCALE), pill_sub, font=f_ps, fill=C_TEXT_MAIN)
        f_pb = get_font(10, bold=False)
        for line_idx, line in enumerate(pill_body.split("\n")):
            d.text(((px + 16) * SCALE, (p_y + 84 + line_idx * 22) * SCALE), line, font=f_pb, fill=C_TEXT_MUTED)

    # Footnote note
    fn_y = 635
    draw_rounded_card(d, 60, fn_y, W - 120, 50, radius=10, fill=C_SLATE_BG, border=C_SLATE_BORDER, border_width=1.5)
    fn_text = "Scientific Guardrail: Decisions rely strictly on Temperature + Moisture trends and pH test strips. Sub-₹5k probe NPK is trend-only."
    draw_centered_text(d, fn_text, W // 2, fn_y + 25, font_size=10.5, bold=True, color=C_TEXT_MAIN)

    out = im.resize((W, H), Image.Resampling.LANCZOS)
    p = os.path.join(FIG_DIR, "fig1.png")
    out.save(p, "PNG", dpi=(300, 300))
    print(f"Generated fig1.png ({os.path.getsize(p)} bytes)")

# ------------------------------------------------------------- FIGURE 2 -----
def generate_fig2():
    W, H = 1200, 720
    im = Image.new("RGBA", (W * SCALE, H * SCALE), C_BG)
    d = ImageDraw.Draw(im)

    draw_title(d, W, "CompostMitra: Five-Screen Streamlit User Journey",
               "Interactive Offline Workflow with Reproducible Demo Defaults (Seed 42)")

    screens = [
        ("SCREEN 01", "1. Select Plants", "Target Garden Beds",
         ["• 10 pre-loaded garden plants", "• 3 pre-ticked: Tomato, Rose, Spinach", "• Total container count: 5 pots", "• Need calc: 0.5 kg compost / plant"],
         C_GREEN_BG, C_GREEN_BORDER, C_GREEN_ACCENT),
        ("SCREEN 02", "2. Weigh Waste", "Available Kitchen Inputs",
         ["• Vegetable peels: 2.0 kg", "• Spent coffee grounds: 0.5 kg", "• Dry garden leaves: 3.0 kg", "• Grass clippings: 1.5 kg (7.0 kg total)"],
         C_BLUE_BG, C_BLUE_BORDER, C_BLUE_ACCENT),
        ("SCREEN 03", "3. Get Recipes", "Ranked Recommendations",
         ["• 3 plant-matched recipe cards", "• Card #1 starred (optimal match)", "• Target C/N: 25.96 | pH: 6.98", "• Guard: Meat, dairy, oil BLOCKED"],
         C_GREEN_BG, C_GREEN_BORDER, C_GREEN_ACCENT),
        ("SCREEN 04", "4. Impact Metrics", "Ecological & Budget Gains",
         ["• 28.0 kg total organic waste diverted", "• ₹630 commercial fertilizer saved", "• 12.6 kg CO2e greenhouse gas avoided", "• Cumulative monthly tracking"],
         C_AMBER_BG, C_AMBER_BORDER, C_AMBER_ACCENT),
        ("SCREEN 05", "5. Plant Fit Index", "Nutrient Compatibility",
         ["• Tomato suitability: 0.91 (High)", "• Rose flowering score: 0.88 (Good)", "• Spinach leaf score: 0.84 (Good)", "• Safety: Phosphorus capped"],
         C_BLUE_BG, C_BLUE_BORDER, C_BLUE_ACCENT),
    ]

    card_w, card_h = 205, 300
    y_card = 100
    gap = 28
    start_x = (W - (len(screens) * card_w + (len(screens) - 1) * gap)) // 2

    for i, (scr_id, title, subtitle, bullets, fill, border, accent) in enumerate(screens):
        x = start_x + i * (card_w + gap)
        draw_rounded_card(d, x, y_card, card_w, card_h, radius=14, fill=fill, border=border, border_width=2)
        draw_pill(d, x + 14, y_card + 14, scr_id, font_size=8.5, fill=accent)
        f_t = get_font(12, bold=True)
        d.text(((x + 14) * SCALE, (y_card + 46) * SCALE), title, font=f_t, fill=C_TEXT_MAIN)
        f_st = get_font(9.5, bold=False)
        d.text(((x + 14) * SCALE, (y_card + 72) * SCALE), subtitle, font=f_st, fill=C_TEXT_MUTED)

        # Inner mockup divider
        d.line([(x + 14) * SCALE, (y_card + 94) * SCALE, (x + card_w - 14) * SCALE, (y_card + 94) * SCALE], fill=border, width=1 * SCALE)

        f_b = get_font(9, bold=False)
        for b_idx, bullet in enumerate(bullets):
            # Split bullet if too long
            d.text(((x + 12) * SCALE, (y_card + 110 + b_idx * 38) * SCALE), bullet, font=f_b, fill=C_TEXT_MAIN)

        if i < len(screens) - 1:
            arrow_x1 = x + card_w + 2
            arrow_x2 = arrow_x1 + gap - 5
            arrow_y = y_card + card_h // 2
            draw_arrow(d, arrow_x1, arrow_y, arrow_x2, arrow_y, color=C_BLUE_ACCENT, width=2.5, arrow_size=10)

    # Verification banner
    v_y = 440
    draw_rounded_card(d, start_x, v_y, W - start_x * 2, 110, radius=14, fill=C_SLATE_BG, border=C_SLATE_BORDER, border_width=2)
    draw_pill(d, start_x + 20, v_y + 16, "VERIFIED DEMO REPRODUCIBILITY (FROZEN BENCHMARK)", font_size=9, fill=C_SLATE_ACCENT)

    f_vh = get_font(12, bold=True)
    d.text(((start_x + 20) * SCALE, (v_y + 48) * SCALE),
           "Tomato Smoke Test Baseline: Confidence 0.90 | Germination Index (GI) 88% | Maturity Probability 0.84",
           font=f_vh, fill=C_TEXT_MAIN)

    f_vb = get_font(10, bold=False)
    d.text(((start_x + 20) * SCALE, (v_y + 74) * SCALE),
           "Screens 3 & 5 dynamically execute verified ML inferences with pre-loaded mock fallbacks. Full test suite passing (13/13 pytest passed).",
           font=f_vb, fill=C_TEXT_MUTED)

    # Ecological Impact formula
    f_form = get_font(10, bold=True)
    draw_rounded_card(d, 80, 580, W - 160, 50, radius=10, fill=C_AMBER_BG, border=C_AMBER_BORDER, border_width=1.5)
    draw_centered_text(d, "Impact Metric Models: Need = Pots × 0.5 kg/plant  |  Diverted = Σ(Kitchen Waste)  |  CO2e Avoided = Waste (kg) × 0.45",
                       W // 2, 605, font_size=10.5, bold=True, color=C_AMBER_ACCENT)

    out = im.resize((W, H), Image.Resampling.LANCZOS)
    p = os.path.join(FIG_DIR, "fig2.png")
    out.save(p, "PNG", dpi=(300, 300))
    print(f"Generated fig2.png ({os.path.getsize(p)} bytes)")

# ------------------------------------------------------------- FIGURE 3 -----
def generate_fig3():
    W, H = 1100, 800
    im = Image.new("RGBA", (W * SCALE, H * SCALE), C_BG)
    d = ImageDraw.Draw(im)

    draw_title(d, W, "ML Model Ladder, Promotion Gate & Scientific Honesty Reporting",
               "Challenger-Benchmark Rigor with GroupKFold Partitioning and Zero-Data-Leakage")

    # Ladder steps (Left Column)
    steps = [
        ("01", "DUMMY MAJORITY CLASSIFIER", "Majority Class Baseline",
         "Establishes absolute performance floor; sets minimum acceptable baseline.", C_SLATE_BG, C_SLATE_BORDER, C_SLATE_ACCENT),
        ("02", "RIDGE & LOGISTIC REGRESSION", "Linear Explainable Baselines",
         "Strict cross-validation grouped by batch key; reveals linear separability.", C_BLUE_BG, C_BLUE_BORDER, C_BLUE_ACCENT),
        ("03", "RANDOM FOREST (RF-200)", "Primary Tree Challenger",
         "200 estimators, max depth ≤ 10, min leaf ≥ 5. Robust nonlinear predictor.", C_GREEN_BG, C_GREEN_BORDER, C_GREEN_ACCENT),
        ("04", "XGBOOST CLOUD CHALLENGER", "High-Capacity Gradient Boosting",
         "Evaluated under identical constraints; accepted only if promotion threshold met.", C_BLUE_BG, C_BLUE_BORDER, C_BLUE_ACCENT),
    ]

    ladder_x = 70
    ladder_w = 420
    step_h = 100
    gap = 28
    y_start = 100

    for i, (num, title, sub, desc, fill, border, accent) in enumerate(steps):
        sy = y_start + i * (step_h + gap)
        draw_rounded_card(d, ladder_x, sy, ladder_w, step_h, radius=12, fill=fill, border=border, border_width=2)
        draw_pill(d, ladder_x + 14, sy + 12, f"RUNG {num} • {title}", font_size=8.5, fill=accent)
        f_st = get_font(11, bold=True)
        d.text(((ladder_x + 14) * SCALE, (sy + 42) * SCALE), sub, font=f_st, fill=C_TEXT_MAIN)
        f_sd = get_font(9.5, bold=False)
        d.text(((ladder_x + 14) * SCALE, (sy + 68) * SCALE), desc, font=f_sd, fill=C_TEXT_MUTED)

        if i < len(steps) - 1:
            arrow_y1 = sy + step_h + 2
            arrow_y2 = arrow_y1 + gap - 4
            arrow_x = ladder_x + ladder_w // 2
            draw_arrow(d, arrow_x, arrow_y1, arrow_x, arrow_y2, color=C_BLUE_ACCENT, width=2.5, arrow_size=10)

    # Gate on the right
    gate_cx, gate_cy = 780, 270
    gate_radius = 110

    # Draw diamond
    p1 = (gate_cx * SCALE, (gate_cy - gate_radius) * SCALE)
    p2 = ((gate_cx + gate_radius * 1.3) * SCALE, gate_cy * SCALE)
    p3 = (gate_cx * SCALE, (gate_cy + gate_radius) * SCALE)
    p4 = ((gate_cx - gate_radius * 1.3) * SCALE, gate_cy * SCALE)
    d.polygon([p1, p2, p3, p4], fill=C_RED_BG, outline=C_RED_ACCENT, width=3 * SCALE)

    draw_centered_text(d, "PROMOTION GATE", gate_cx, gate_cy - 35, font_size=11, bold=True, color=C_RED_ACCENT)
    draw_centered_text(d, "+5 pp Accuracy", gate_cx, gate_cy - 10, font_size=14, bold=True, color=C_TEXT_MAIN)
    draw_centered_text(d, "over Majority Baseline?", gate_cx, gate_cy + 15, font_size=12, bold=False, color=C_TEXT_MAIN)
    draw_centered_text(d, "(Grouped CV Score)", gate_cx, gate_cy + 40, font_size=9.5, bold=False, color=C_TEXT_MUTED)

    # Arrow from RF to Gate
    rf_y = y_start + 2 * (step_h + gap) + step_h // 2
    draw_arrow(d, ladder_x + ladder_w + 4, rf_y, gate_cx - int(gate_radius * 1.3) - 6, gate_cy, color=C_RED_ACCENT, width=3, arrow_size=12)

    # Decision branches
    # YES branch (top)
    draw_arrow(d, gate_cx, gate_cy - gate_radius - 4, gate_cx, 100, color=C_GREEN_ACCENT, width=3, arrow_size=10)
    draw_rounded_card(d, gate_cx - 130, 80, 260, 48, radius=10, fill=C_GREEN_BG, border=C_GREEN_BORDER, border_width=2)
    draw_centered_text(d, "YES: Ship Challenger to App Core", gate_cx, 104, font_size=10.5, bold=True, color=C_GREEN_ACCENT)

    # NO branch (bottom)
    draw_arrow(d, gate_cx, gate_cy + gate_radius + 4, gate_cx, 440, color=C_RED_ACCENT, width=3, arrow_size=10)
    draw_rounded_card(d, gate_cx - 130, 440, 260, 48, radius=10, fill=C_RED_BG, border=C_RED_BORDER, border_width=2)
    draw_centered_text(d, "NO: Retain Safe Cornell Rules", gate_cx, 464, font_size=10.5, bold=True, color=C_RED_ACCENT)

    # Honesty & Audit Panel below
    h_y = 600
    draw_rounded_card(d, 70, h_y, W - 140, 160, radius=14, fill=C_AMBER_BG, border=C_AMBER_BORDER, border_width=2)
    draw_pill(d, 90, h_y + 16, "SCIENTIFIC RIGOR & HONESTY DISCLOSURE PANEL", font_size=9, fill=C_AMBER_ACCENT)

    disclosures = [
        ("• GroupKFold by Batch Key:", "No data leakage across batches; validation mimics true unseen compost piles."),
        ("• Full vs Reduced Features:", "Models report dual metrics (full laboratory inputs vs. low-cost field inputs)."),
        ("• Cross-Dataset Drop:", "Anticipated 10–20 pp drop across different geographical recipes disclosed openly."),
        ("• Shuffled-y Null Baseline:", "Labels shuffled to ensure models learn true chemical relationships (R² ≈ 0.0)."),
        ("• Tree SHAP Explanations:", "Feature attributions verify chemical priority (Temperature, Moisture, C/N)."),
    ]

    f_dh = get_font(9.5, bold=True)
    f_db = get_font(9.5, bold=False)
    for idx, (dt, dd) in enumerate(disclosures):
        col = 0 if idx < 3 else 1
        row = idx if idx < 3 else idx - 3
        col_x = 90 if col == 0 else 580
        row_y = h_y + 50 + row * 34
        d.text((col_x * SCALE, row_y * SCALE), dt, font=f_dh, fill=C_TEXT_MAIN)
        d.text(((col_x + 190) * SCALE, row_y * SCALE), dd, font=f_db, fill=C_TEXT_MUTED)

    out = im.resize((W, H), Image.Resampling.LANCZOS)
    p = os.path.join(FIG_DIR, "fig3.png")
    out.save(p, "PNG", dpi=(300, 300))
    print(f"Generated fig3.png ({os.path.getsize(p)} bytes)")

# ------------------------------------------------------------- FIGURE 4 -----
def generate_fig4():
    W, H = 1200, 720
    im = Image.new("RGBA", (W * SCALE, H * SCALE), C_BG)
    d = ImageDraw.Draw(im)

    draw_title(d, W, "Data Governance Architecture: Three Lanes, One Strict Gate",
               "Data Provenance Enclave: Purging Synthetic Artifacts & Quarantining Uncalibrated Sensors")

    # 3 Lanes on left
    lanes = [
        ("LANE 01", "TRAIN LANE", "Hafsa-Kibria Real Dataset",
         "452 Real Laboratory Batches (CC BY 4.0)\nInputs: Day, Temp, MC, pH, C/N, NH3, NO3, TN, TOC, EC, OM\nPrimary ground-truth for ML maturity models",
         C_BLUE_BG, C_BLUE_BORDER, C_BLUE_ACCENT),
        ("LANE 02", "AUDIT LANE", "Mullick & Zhang Cross-Test Sets",
         "Mullick 1314 subset (Synthetic == 0, 46 batches)\nZhang 310-row filtered distribution check\nUsed strictly for cross-validation; NEVER for training",
         C_SLATE_BG, C_SLATE_BORDER, C_SLATE_ACCENT),
        ("LANE 03", "CALCULATOR LANE", "Agronomic Reference Tables",
         "Cornell Chemistry Tables + UNL Extension G2222\n25 Waste Ingredients (15 Greens + 10 Browns) & 15 Plant Bands\nDeterministic stoichiometric recipe blending (Σw = 1.0)",
         C_GREEN_BG, C_GREEN_BORDER, C_GREEN_ACCENT),
    ]

    lane_w = 460
    lane_h = 135
    lane_x = 60
    y_start = 100
    gap = 25

    for i, (l_id, l_name, l_sub, l_desc, fill, border, accent) in enumerate(lanes):
        ly = y_start + i * (lane_h + gap)
        draw_rounded_card(d, lane_x, ly, lane_w, lane_h, radius=14, fill=fill, border=border, border_width=2)
        draw_pill(d, lane_x + 16, ly + 14, f"{l_id} • {l_name}", font_size=8.5, fill=accent)
        f_st = get_font(12, bold=True)
        d.text(((lane_x + 16) * SCALE, (ly + 46) * SCALE), l_sub, font=f_st, fill=C_TEXT_MAIN)
        f_sd = get_font(9.5, bold=False)
        for line_idx, line in enumerate(l_desc.split("\n")):
            d.text(((lane_x + 16) * SCALE, (ly + 74 + line_idx * 19) * SCALE), line, font=f_sd, fill=C_TEXT_MUTED)

    # Collector bar & arrows into Strict Gate
    col_x = 575
    d.line([col_x * SCALE, (y_start + 65) * SCALE, col_x * SCALE, (y_start + 2 * (lane_h + gap) + 65) * SCALE],
           fill=C_BLUE_ACCENT, width=3 * SCALE)

    for i in range(3):
        arrow_y = y_start + i * (lane_h + gap) + 65
        draw_arrow(d, lane_x + lane_w + 4, arrow_y, col_x, arrow_y, color=C_BLUE_ACCENT, width=2.5, arrow_size=8)

    # Strict Gate Card
    gate_x = 630
    gate_y = 200
    gate_w = 230
    gate_h = 170
    draw_rounded_card(d, gate_x, gate_y, gate_w, gate_h, radius=14, fill=C_RED_BG, border=C_RED_BORDER, border_width=3)
    draw_pill(d, gate_x + 16, gate_y + 16, "SECURITY BARRIER", font_size=8.5, fill=C_RED_ACCENT)
    draw_centered_text(d, "STRICT GATE", gate_x + gate_w // 2, gate_y + 60, font_size=14, bold=True, color=C_RED_ACCENT)
    draw_centered_text(d, "datacheck --strict", gate_x + gate_w // 2, gate_y + 88, font_size=11, bold=True, color=C_TEXT_MAIN)
    draw_centered_text(d, "Zero Synthetic Rows", gate_x + gate_w // 2, gate_y + 114, font_size=10, bold=False, color=C_TEXT_MUTED)
    draw_centered_text(d, "Purges SMOTE artifacts", gate_x + gate_w // 2, gate_y + 136, font_size=9.5, bold=False, color=C_TEXT_MUTED)

    # Arrow from collector to Gate
    draw_arrow(d, col_x, (y_start + lane_h + gap // 2), gate_x - 6, (y_start + lane_h + gap // 2), color=C_RED_ACCENT, width=3, arrow_size=10)

    # Arrow from Gate to Core
    dest_x = 920
    dest_y = 210
    dest_w = 220
    dest_h = 150
    draw_arrow(d, gate_x + gate_w + 4, gate_y + gate_h // 2, dest_x - 6, gate_y + gate_h // 2, color=C_GREEN_ACCENT, width=3, arrow_size=10)

    # Target Destination Core
    draw_rounded_card(d, dest_x, dest_y, dest_w, dest_h, radius=14, fill=C_GREEN_BG, border=C_GREEN_BORDER, border_width=2)
    draw_pill(d, dest_x + 14, dest_y + 14, "PRODUCTION CORE", font_size=8.5, fill=C_GREEN_ACCENT)
    draw_centered_text(d, "Verified ML Models", dest_x + dest_w // 2, dest_y + 56, font_size=12, bold=True, color=C_TEXT_MAIN)
    draw_centered_text(d, "& Recipe Blender", dest_x + dest_w // 2, dest_y + 78, font_size=12, bold=True, color=C_TEXT_MAIN)
    draw_centered_text(d, "Offline Streamlit App", dest_x + dest_w // 2, dest_y + 108, font_size=10, bold=False, color=C_TEXT_MUTED)
    draw_centered_text(d, "FastAPI Service", dest_x + dest_w // 2, dest_y + 128, font_size=9.5, bold=False, color=C_TEXT_MUTED)

    # Bottom Quarantine Barred Lane
    q_y = 590
    draw_rounded_card(d, 60, q_y, W - 120, 90, radius=14, fill=C_RED_BG, border=C_RED_BORDER, border_width=2)
    draw_pill(d, 80, q_y + 14, "QUARANTINE ENCLAVE • PERMANENTLY BARRED (X)", font_size=8.5, fill=C_RED_ACCENT)

    f_qh = get_font(11, bold=True)
    d.text(((80) * SCALE, (q_y + 44) * SCALE),
           "Live Sensor Ingest Log (Temperature / Moisture / NPK probes) is strictly quarantined from ML training data.",
           font=f_qh, fill=C_TEXT_MAIN)
    f_qd = get_font(9.5, bold=False)
    d.text(((80) * SCALE, (q_y + 66) * SCALE),
           "Eliminates feedback loops, sensor cross-sensitivity drift, and false-labeling risks. Live telemetry serves solely as real-time user feedback.",
           font=f_qd, fill=C_TEXT_MUTED)

    out = im.resize((W, H), Image.Resampling.LANCZOS)
    p = os.path.join(FIG_DIR, "fig4.png")
    out.save(p, "PNG", dpi=(300, 300))
    print(f"Generated fig4.png ({os.path.getsize(p)} bytes)")

# ------------------------------------------------------------- FIGURE 5 -----
def generate_fig5():
    W, H = 1200, 720
    im = Image.new("RGBA", (W * SCALE, H * SCALE), C_BG)
    d = ImageDraw.Draw(im)

    draw_title(d, W, "Dual Hardware Architecture: Floor Default vs. Ceiling Sensing Profiles",
               "Cost-Graded Field Ingestion with Graceful Fallback and Strict Scientific Nutrient Disclaimers")

    # Left Card: Floor Profile
    f_x = 70
    f_y = 100
    card_w = 480
    card_h = 390
    draw_rounded_card(d, f_x, f_y, card_w, card_h, radius=16, fill=C_GREEN_BG, border=C_GREEN_BORDER, border_width=2.5)
    draw_pill(d, f_x + 20, f_y + 18, "FLOOR PROFILE • DEFAULT DEPLOYMENT (TODAY)", font_size=9, fill=C_GREEN_ACCENT)

    draw_centered_text(d, "Zero-Budget Student Sensing Kit (< ₹300)", f_x + card_w // 2, f_y + 60, font_size=13, bold=True, color=C_TEXT_MAIN)
    draw_centered_text(d, "Robust, accessible, loanable components for home composting", f_x + card_w // 2, f_y + 84, font_size=9.5, bold=False, color=C_TEXT_MUTED)

    f_bullets = [
        ("Core Temperature Sensor:", "DS18B20 digital waterproof probe on 1-Wire bus (GPIO4). Directly monitors pile-core thermophilic heat (55–65°C)."),
        ("Moisture Monitoring:", "Capacitive Soil Moisture Sensor v2.0 (GPIO36). Avoids resistive corrosion; per-unit air/water calibration."),
        ("Microcontroller Host:", "ESP32 SoC with 802.11 Wi-Fi. Transmits HTTP JSON payloads over local LAN to offline host."),
        ("Bill of Materials (BOM):", "Total hardware kit cost under ₹300 INR. Accessible to any university student or urban home gardener."),
        ("Graceful Degradation:", "100% operational without hardware: user types daily temperature and moisture estimates directly into Streamlit."),
    ]

    f_bh = get_font(9.5, bold=True)
    f_bb = get_font(9, bold=False)
    for idx, (head, desc) in enumerate(f_bullets):
        by = f_y + 115 + idx * 52
        d.text(((f_x + 20) * SCALE, by * SCALE), head, font=f_bh, fill=C_TEXT_MAIN)
        d.text(((f_x + 20) * SCALE, (by + 18) * SCALE), desc, font=f_bb, fill=C_TEXT_MUTED)

    # Right Card: Ceiling Profile
    c_x = 650
    c_y = 100
    draw_rounded_card(d, c_x, c_y, card_w, card_h, radius=16, fill=C_BLUE_BG, border=C_BLUE_BORDER, border_width=2.5)
    draw_pill(d, c_x + 20, c_y + 18, "CEILING PROFILE • ADVANCED RESEARCH (OPTIONAL)", font_size=9, fill=C_BLUE_ACCENT)

    draw_centered_text(d, "Industrial Multi-Parameter Modbus RS485", c_x + card_w // 2, f_y + 60, font_size=13, bold=True, color=C_TEXT_MAIN)
    draw_centered_text(d, "High-throughput telemetry for stocked research laboratories", c_x + card_w // 2, f_y + 84, font_size=9.5, bold=False, color=C_TEXT_MUTED)

    c_bullets = [
        ("Multi-Parameter Sensor:", "JXBS-3001 RS485 Modbus stainless steel industrial probe family (measures Temp, Moisture, EC, pH)."),
        ("Industrial Interface:", "MAX485 TTL-to-RS485 transceiver module with 12V isolated DC step-up regulator and common ground."),
        ("Modbus Protocol Stack:", "9600 baud rate, 8N1 serial framing, slave ID 0x01. Decodes 16-bit big-endian holding registers."),
        ("Laboratory Staging:", "Reserved exclusively for fully-equipped campus laboratories with verified calibration standards."),
        ("Unified API Schema:", "Identical Snapshot JSON contract ensures seamless switching between Floor and Ceiling profiles."),
    ]

    for idx, (head, desc) in enumerate(c_bullets):
        by = c_y + 115 + idx * 52
        d.text(((c_x + 20) * SCALE, by * SCALE), head, font=f_bh, fill=C_TEXT_MAIN)
        d.text(((c_x + 20) * SCALE, (by + 18) * SCALE), desc, font=f_bb, fill=C_TEXT_MUTED)

    # Central Ingest Connector Card
    ing_y = 505
    draw_rounded_card(d, 360, ing_y, 480, 58, radius=12, fill=C_SLATE_BG, border=C_SLATE_BORDER, border_width=2)
    draw_centered_text(d, "Unified Local Ingestion Endpoint:  POST /ingest  (LAN HTTP)", 600, ing_y + 18, font_size=11, bold=True, color=C_TEXT_MAIN)
    draw_centered_text(d, "Payload: Snapshot{device_id, temp_c, moisture_pct, ph, ec_us_cm} → Streamlit Dashboard", 600, ing_y + 38, font_size=9.5, bold=False, color=C_TEXT_MUTED)

    # Connectors to ingest
    draw_arrow(d, f_x + card_w // 2, f_y + card_h + 3, 440, ing_y - 3, color=C_GREEN_ACCENT, width=2.5, arrow_size=8)
    draw_arrow(d, c_x + card_w // 2, c_y + card_h + 3, 760, ing_y - 3, color=C_BLUE_ACCENT, width=2.5, arrow_size=8)

    # Bottom Critical Warning Banner
    w_y = 585
    draw_rounded_card(d, 70, w_y, W - 140, 105, radius=14, fill=C_AMBER_BG, border=C_AMBER_BORDER, border_width=2.5)
    draw_pill(d, 90, w_y + 16, "CRITICAL SCIENTIFIC NUTRIENT DISCLAIMER & SENSOR POLICY", font_size=9, fill=C_AMBER_ACCENT)

    f_wh = get_font(10.5, bold=True)
    d.text(((90) * SCALE, (w_y + 46) * SCALE),
           "Sub-₹5,000 optical/conductive NPK probes are electrical conductivity (EC) approximations with poor laboratory correlation (adj-R² 0.05–0.54).",
           font=f_wh, fill=C_TEXT_MAIN)

    f_wb = get_font(9.5, bold=False)
    d.text(((90) * SCALE, (w_y + 70) * SCALE),
           "Scientific Integrity Commitment: CompostMitra displays NPK readings strictly as qualitative, trend-only indicators. NO agronomic fertilizer dosing advice is ever derived from cheap sensor readings.",
           font=f_wb, fill=C_TEXT_MUTED)

    out = im.resize((W, H), Image.Resampling.LANCZOS)
    p = os.path.join(FIG_DIR, "fig5.png")
    out.save(p, "PNG", dpi=(300, 300))
    print(f"Generated fig5.png ({os.path.getsize(p)} bytes)")

def build_all():
    print("Generating ultra-clean publication-quality figures...")
    generate_fig1()
    generate_fig2()
    generate_fig3()
    generate_fig4()
    generate_fig5()
    print("All 5 figures generated successfully in", FIG_DIR)

if __name__ == "__main__":
    build_all()
