# Compost Mitra EVS report — similarity and AI-detector risk audit

Date: 10 December 2026; compression note added 18 December 2026. Scope: the LaTeX
source and built PDF in `report/`.
This is a local audit. No Turnitin, iThenticate, GPTZero, Originality.ai or Copyleaks
account was available from this machine, so no vendor score is reported and none should
be inferred from the numbers below.

## 1. Where the text exists

- `report/*.tex` (six chapters, front matter, appendices) and `report/Thesis.pdf`.
- `Compost_Mitra_EVS_Report_Thesis bef.tex` in the parent folder is the earlier
  skeleton; it contains only placeholders, no report prose.
- The report is not inside the `compost-mitra` repository. That repository is separate
  and does not contain the manuscript, so there is no public-repo self-match to disclose.
- No preprint, conference version, or earlier thesis of this text exists.

## 2. Similarity evidence

**Exact-phrase web checks (with control).** These checks were run on the full draft
before compression; the compressed report keeps the same claims and citations. Three
distinctive sentences were searched in quotes, plus one control phrase that must return
results.

| Phrase | Result |
|---|---|
| control: "The Earth's energy budget, climate feedbacks and climate sensitivity" | exact IPCC page returned — search is working |
| "Compost maturity is not a single property" | related compost-maturity papers, no exact sentence |
| "The blender resolves the first half of the question without statistics" | unrelated pages, no exact sentence |
| "A campus canteen that serves a few hundred meals a day clears the bulk-generator threshold" | unrelated US food-waste regulations, no exact sentence |

**Overlap with cited abstracts.** Eight-word shingle overlap between the report body and
the abstracts retrievable through the Semantic Scholar API:

- Mullick et al. 2025 (ACM NSysS): 0 shared 8-grams.
- Kong et al. 2023 (Waste Management): 0 shared 8-grams.
- Elsevier abstracts for Khandakar et al. 2025 and Zhang et al. 2026 were not exposed by
  the API, so those two were not machine-compared. They are cited for facts (dataset
  size, provenance) that appear as numbers, not as copied prose.

**Internal duplication.** Six-word shingle overlap between chapters:
18 between Chapter 2 and Chapter 4, 15 between Chapter 4 and Chapter 5, and 4–6 for
the remaining pairs. Inspection shows these are dataset descriptions and metric names
repeated where required (for example "day, temperature, moisture, pH" and the holdout
counts). No duplicated paragraph or reused sentence was found.

**Attribution.** 18 references, all cited and verified against DOI/publisher records.
Every dataset is identified by source and licence in Chapter 4 and in the references.
The architecture diagram is original TikZ; the screenshots are from this project's own
build. No figure or table is reproduced from another work.

Risk assessment for external similarity: **low**. The main residual risk is ordinary
method-name matching (C/N ratio, germination index, random forest) and short technical
phrases, which Turnitin normally excludes or treats as small matches. Run the
department's iThenticate/Turnitin and read the match list, not only the percentage.

## 3. AI-detector risk evidence

Metrics recomputed over about 4,200 words of Chapters 1–6 prose in the 34-page build
(tables and figure environments excluded from the sentence statistics):

| Signal | Value | Reading |
|---|---|---|
| Sentences | 194 | — |
| Mean sentence length | 21.7 words | normal academic range |
| Standard deviation | 11.7 | high variance |
| Coefficient of variation | 0.54 | moderate burstiness |
| Sentences under 10 words | 14% | some short sentences break rhythm |
| Sentences over 35 words | 11% | long sentences are present but not dominant |
| Em dashes | 0 | not a marker either way |
| "X, not Y" antithesis | 7 | about one per 600 words |
| AI-marker vocabulary (delve, leverage, harness, showcase, robust, moreover, furthermore, additionally, pivotal, crucial, comprehensive, holistic, paradigm, streamline, foster, navigate, intricate, nuanced, testament, underscore, vibrant) | 0 occurrences | near-zero |
| Repeated 8-grams | 81, shared architecture/overview phrasing and repeated data/metric lists | no duplicated paragraph or copied sentence |

The prose also carries specific, checkable detail throughout: exact row counts, batch
IDs, seed values, Wilson intervals, confusion matrices, latency measurements, and two
reported failures (cross-dataset transfer, uncalibrated probabilities). Detectors that
reward specificity should score this lower than generic prose; that is a hypothesis, not
a guarantee.

Risk assessment for AI-detector flags: **low to moderate**. The structure is regular in
places (each results subsection follows claim → number → interpretation), and formal
technical prose is a known false-positive category. No vendor score is claimed.

## 4. Changes made during this audit

- Rewrote five antithesis constructions into positive statements (computed/predicted,
  blender output, empty card, training script, cosmetic defects). Facts unchanged.
- No number, citation, claim, or dataset count was altered for style.
- No synonym substitution was used to reduce similarity.

## 5. What still must be run by the authors

1. Turnitin similarity through the department; check long uninterrupted matches, quoted
   material, and bibliography exclusion settings.
2. Two AI detectors (for example Turnitin AI indicator and one of GPTZero/Originality),
   recorded as advisory scores. If they disagree, record both.
3. Confirm the repository containing any manuscript stays private during review. The
   current manuscript is outside the code repository, so this is already satisfied.
4. Keep the Turnitin report and any response as evidence of good faith.

## 6. Checklist status

- Quoted passages: none; all external facts are paraphrased and cited.
- Paraphrases genuinely rewritten and cited: yes.
- Reuse of own prior work: none exists.
- Public repo containing manuscript: no.
- Prior submission status: not submitted.
- Figures/tables/code permission: all original or own screenshots; datasets CC BY 4.0.
- Venue AI-use policy: not applicable to the course format; disclosure can be added if
  the department requires it.
- iThenticate run: pending (department).
- Two AI detectors run: pending (no access here).
- Control phrase used for web checks: yes.
- Facts/numbers unchanged during style editing: yes.
