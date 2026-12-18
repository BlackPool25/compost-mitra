# Compost Mitra EVS Report — LaTeX source package

Environmental Science Project (BAIP508) report:
**“Compost Mitra: Smart Compost Quality Prediction and Plant-Need-Driven Recipe Recommender”**

This folder contains the complete LaTeX source, images, bibliography and a ready-built
PDF (`Compost_Mitra_EVS_Report.pdf`, 34 pages). The report uses the 5th SEM AIML EVS
project format (`Classes/VTU.cls` and the supplied front-matter pages).

## 1. What is in this package?

```
Thesis.tex                         Main LaTeX document (compile this file)
Compost_Mitra_EVS_Report.pdf       Final built PDF (34 pages)
Classes/VTU.cls                    VTU report class — required
StyleFiles/watermark.sty           Watermark style — required
Macros/MacroFile1.tex              Project macros
Abstract/Abstract.tex              Abstract page
Acknowledgement/
  acknowledgement.tex              Acknowledgements
  declaration.tex                  Declaration with team photos
  visionMission.tex                Institute/department vision, mission, PEO/PSO/PO
CertificateGuide/
  certificateGuide.tex             Certificate page
  CertificateGuide/image.png       Certificate image asset
Chapter1/ … Chapter6/              Six report chapters
  Chapter4/figures/                Screenshots used in Chapter 4 (and spare screenshots)
  Chapter3 uses an inline TikZ architecture diagram (no external figure needed)
Appendix/
  sustainableComplex.tex           SDG mapping and Complex Engineering Problems tables
  publications.tex                 Publications page
  plagiarism.tex                   Plagiarism/Turnitin declaration page
References/
  references.bib                   BibTeX database
  ref.tex                          Template placeholder (not included by Thesis.tex)
Photos/                            Team photographs for the declaration page
bmsit25yearslogo.png, vtulogo.png, VTU.png, bmsitlogo.jpg, ThesisFigs/   Image assets
```

The included PDF is the 34-page version current at packaging time. Rebuilding from
this source produces `Thesis.pdf` (same content, with a fresh PDF timestamp).

## 2. Tools you need to install

The report is built with **pdfLaTeX + BibTeX**, normally driven by **latexmk**. No
shell-escape, Python or network access is needed during compilation.

### Easiest option — use Overleaf (nothing to install)

1. Download the ZIP from Google Drive.
2. Go to <https://www.overleaf.com/> → **New Project → Upload Project** and upload the ZIP.
3. Open **Menu**:
   - **Main document:** `Thesis.tex`
   - **Compiler:** `pdfLaTeX`
   - **TeX Live version:** 2024 or 2025 (any recent version)
4. Click **Recompile**. Overleaf runs BibTeX automatically. The output is
   `Thesis.pdf`.

Because the ZIP has `Thesis.tex` at its root, no folders need to be moved.

### Recommended local installation — full TeX distribution

Install a complete TeX distribution; it includes `pdflatex`, `bibtex`, `latexmk` and
all packages used by this report.

| OS | Install |
|---|---|
| Windows | TeX Live: <https://tug.org/texlive/> (or MiKTeX: <https://miktex.org/download>) |
| macOS | MacTeX: <https://tug.org/mactex/> |
| Linux (Debian/Ubuntu) | `sudo apt install texlive-full latexmk` |
| Linux (Fedora) | `sudo dnf install texlive-scheme-full latexmk` |
| Arch Linux | `sudo pacman -S texlive-most latexmk` |

**Editors (optional):** TeXstudio (<https://www.texstudio.org/>), TeXworks (bundled
with TeX Live/MacTeX), VS Code with the LaTeX Workshop extension, or any text editor.
You can also compile from a terminal without an editor.

> MiKTeX users: when MiKTeX asks to install missing packages during the first build,
> click **Install**. TeX Live “full” and MacTeX already contain everything.

### Minimal/TinyTeX users (only if you do not install full TeX Live)

If you use TinyTeX or a small TeX Live install, install packages as missing `.sty`/`.bst`
files are reported by `pdflatex`, using `tlmgr install <package>`. The report uses
these main packages (all included in TeX Live full):

`latexmk`, `booktabs`, `caption`, `dashrule`, `enumitem`, `eso-pic`, `fancyhdr`,
`float`, `ieeetran`, `makecell`, `microtype`, `multirow`, `pdfpages`, `pgf` (TikZ),
`placeins`, `rotating`, `setspace`, `soul`, `subfig`, `titlesec`, `tocbibind`,
`ulem`, `xcolor`, `algorithmic`, `algorithms`, `alltt`, `amsmath`, `amssymb`,
`amsfonts`, `amsthm`, `amscd`, `psnfss` (Times fonts), `graphics`/`graphicx`,
`hyperref`, `url`, `longtable`, `pdflscape`, `adjustbox`, `collectbox`, `tools`,
`wrapfig`, `geometry`.

## 3. How to generate the PDF

Open a terminal in the folder that contains `Thesis.tex` (the folder with this README).

```bash
latexmk -pdf -interaction=nonstopmode Thesis.tex
```

`latexmk` automatically runs pdfLaTeX multiple times, runs BibTeX for the references,
and resolves the Table of Contents, List of Figures, List of Tables and citations.
The output is **`Thesis.pdf`** in the same folder.

If you want the final report filename:

```bash
cp Thesis.pdf Compost_Mitra_EVS_Report.pdf
```

(Windows PowerShell: `Copy-Item Thesis.pdf Compost_Mitra_EVS_Report.pdf`.)

### Clean rebuild

If cross-references or page numbers look stale, or after changing many labels:

```bash
latexmk -C Thesis.tex
latexmk -pdf -interaction=nonstopmode Thesis.tex
```

`latexmk -C` deletes the generated `.aux`, `.log`, `.toc`, `.lof`, `.lot`, `.bbl`
and `Thesis.pdf`; the included `Compost_Mitra_EVS_Report.pdf` is not deleted.

### Manual build (alternative if you do not have latexmk)

```bash
pdflatex -interaction=nonstopmode Thesis.tex
bibtex Thesis
pdflatex -interaction=nonstopmode Thesis.tex
pdflatex -interaction=nonstopmode Thesis.tex
```

A single `pdflatex` run is not enough: citations/table of contents need the extra
passes.

## 4. What to edit, and what to leave alone

- **Title, authors, degree, guide:** `Thesis.tex` preamble and the front matter
  files under `Acknowledgement/`, `CertificateGuide/` and `Abstract/`.
- **Chapters:** `Chapter1/chapter1.tex` through `Chapter6/chapter6.tex`. Keep the
  prescribed section titles in Chapters 1–5. Each chapter currently fits on one page;
  adding material can push a chapter to a second page.
- **References:** add BibTeX entries to `References/references.bib` and cite them
  with `\cite{key}`. The bibliography is printed in `Thesis.tex` using IEEEtran style.
- **Screenshots/charts:** put images in `Chapter4/figures/` and reference them with
  `\includegraphics{...}`. The archive also keeps spare screenshots from earlier
  drafts that are not currently included in the PDF.
- **Do not rename or delete** `Classes/VTU.cls`, `StyleFiles/watermark.sty`, the
  `Photos/` folder, the logo PNG/JPG files, or the `Chapter*/` and `Appendix/` folders
  unless you update the `\include`/`\graphicspath` lines in `Thesis.tex`.
- **Compile from the main document:** always build `Thesis.tex` (not a standalone
  chapter file), because relative image paths and cross-references are set up there.

## 5. Current report facts (at packaging time)

- **Build:** pdfLaTeX, BibTeX, latexmk; 34 pages, 0 overfull boxes, 0 undefined
  references.
- **Contents:** fixed front matter (10 pages), Chapters 1–6 (2, 3, 3, 5, 4 and 2 pages
  respectively), References (2 pages), and three appendices (SDG/CEP, Publications,
  Plagiarism — one page each).
- **Figures and tables:** Figure 3.1 is a TikZ architecture diagram; Figures 4.1–4.5
  are Playwright screenshots (balancer, recipe reverse, dose panel, day-45 maturity
  check and monthly impact ledger). Tables cover the system comparison, requirements,
  datasets, stack, validation and appendix mappings.
- **References:** 18 cited entries in `References/references.bib`.

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| `latexmk: command not found` | Install full TeX Live/MacTeX or `latexmk` package; or use Overleaf. |
| `File '...sty' not found` | Install the missing package (e.g. `tlmgr install caption`) or use TeX Live full. On MiKTeX accept the package installation prompt. |
| `IEEETran.bst not found` | Install the `ieeetran` TeX package or TeX Live full. |
| Warnings about `Label(s) may have changed` | Run the compile command again; or `latexmk -C` then rebuild. |
| References or TOC show `??` | Run `latexmk` (not a single `pdflatex` run); BibTeX may not have completed yet. |
| Images missing in Overleaf | Set **Main document** to `Thesis.tex` at the project root and keep the folder structure from the ZIP unchanged. |
| Page count increased after editing | Check `Chapter*/chapter*.tex`; the current layout is 34 pages and should stay in the 30–35 range. |

## 7. Sharing / licence notes

The report is course work for the Environmental Science Project (BAIP508), BMS
Institute of Technology and Management, 2026–2027. Datasets cited in the report are
public under their stated licences (CC BY 4.0 where noted in the chapters). The
screenshots in `Chapter4/figures/` are from this project’s own application build.
