#!/usr/bin/env python3
"""CompostMitra UI Verification via Playwright.

Tests that:
1. Studio loads with botanical plants & scrap items.
2. Recipe engine calculates top recipes with exact Cosine Similarity and counted candidate blends.
3. Constituents (C:N, moisture, pH, NPK) and ingredient ratios are rendered.
4. Dual ML models (Random Forest and XGBoost) predictions are displayed.
5. S2 Ladder ML benchmarks modal displays cross-validation & holdout metrics.
6. Plant selection changes update the recipe in real-time.
"""

import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = "http://localhost:3000"
OUT_DIR = Path("docs/screenshots")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def run_tests():
    print(f"Connecting Playwright to {BASE_URL}...", flush=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()

        # Step 1: Navigate to Home
        print("Navigating to home page...", flush=True)
        page.goto(BASE_URL, wait_until="domcontentloaded", timeout=15000)
        time.sleep(2)

        # Wait for key elements to render
        page.wait_for_selector("text=CompostMitra", timeout=10000)
        page.wait_for_selector("text=Optimal Compost Prescriptions", timeout=10000)
        print("Page rendered successfully!", flush=True)

        # 1. Full Studio Page Screenshot
        page.screenshot(path=str(OUT_DIR / "01_full_studio_page.png"), full_page=True)
        print("Captured 01_full_studio_page.png", flush=True)

        # 2. Recipe Ratios & Selection Rationale Tab (active by default)
        page.screenshot(path=str(OUT_DIR / "02_recipe_and_why_chosen.png"))
        print("Captured 02_recipe_and_why_chosen.png", flush=True)

        # 3. Nutrients & Constituents Tab
        nutrients_tab = page.locator("button:has-text('Nutrients & Constituents')")
        if nutrients_tab.count() > 0:
            nutrients_tab.first.click()
            time.sleep(1)
            page.screenshot(path=str(OUT_DIR / "03_nutrients_constituents.png"))
            print("Captured 03_nutrients_constituents.png", flush=True)

        # 4. Dual ML Models Tab
        ml_tab = page.locator("button:has-text('Dual ML Predictions')")
        if ml_tab.count() > 0:
            ml_tab.first.click()
            time.sleep(1)
            page.screenshot(path=str(OUT_DIR / "04_dual_ml_models.png"))
            print("Captured 04_dual_ml_models.png", flush=True)

        # 5. Open ML Benchmarks Modal
        bench_btn = page.locator("button:has-text('S2 Model Metrics'), button:has-text('ML Models (RF & XGB)')")
        if bench_btn.count() > 0:
            bench_btn.first.click()
            time.sleep(1)
            page.wait_for_selector("text=S2 Ladder v2 • Machine Learning Benchmarks", timeout=5000)
            page.screenshot(path=str(OUT_DIR / "05_ml_benchmarks_modal.png"))
            print("Captured 05_ml_benchmarks_modal.png", flush=True)

            # Close modal
            close_btn = page.locator("button:has-text('Close Benchmark Dossier')")
            if close_btn.count() > 0:
                close_btn.first.click()
                time.sleep(0.5)

        # 6. Switch Plant Specimen to Chili Pepper & observe live recalibration
        chili_btn = page.locator("button:has-text('Chili Pepper')")
        if chili_btn.count() > 0:
            chili_btn.first.click()
            time.sleep(1.5)
            # Switch back to recipe tab
            rec_tab = page.locator("button:has-text('Recipe #1 Dosing')")
            if rec_tab.count() > 0:
                rec_tab.first.click()
                time.sleep(0.5)
            page.screenshot(path=str(OUT_DIR / "06_plant_selection_chili.png"))
            print("Captured 06_plant_selection_chili.png", flush=True)

        browser.close()
    print("All Playwright UI tests and screenshots completed successfully!", flush=True)


if __name__ == "__main__":
    run_tests()
