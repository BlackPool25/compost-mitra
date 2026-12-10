# ADR8 — Full-stack pivot: React + FastAPI + Postgres + monitoring loop (SUPERSEDES ADR1)

**Date:** 2026-09-30 | **Decided by:** team (user directive) | **Status:** ACCEPTED with scope guards
**Variance note (kanon):** kanon forbids live MCP writes; user explicitly ordered Linear creation —
override logged here. Kanon docs on disk still say Streamlit; this ADR is the authoritative patch.

## Decision
Replace Streamlit single-app (ADR1) with: React (Vite) frontend + FastAPI backend (serves blender +
sklearn pkls in-process) + Postgres (households, plants, batches, journal, observations) +
rule-based monitoring loop (timelines, adherence, re-feed reminders, association-worded insights).

## Context
User requires high-quality frontend engineering + persistent per-user plant monitoring with
history-based results — impossible in Streamlit session state. Report+analysis grading unchanged.

## Consequences (+ risks accepted)
- (+) Real UX, persistent monitoring headline, no model-porting (Python serves Python).
- (−) ~2× engineering load: API contracts, migrations, seed data, runbook, integration week.
- (−) Classroom demo now needs API+DB running → runbook rehearsal + video backup mandatory.
- Guards: NO auth v1 (household_id in localStorage); reminders rule-based not ML; insights
  association-worded (n=1, no causal claims); TS-or-JS decided day 1; static PDF backup on USB.
- Preserved: ADR2–ADR7 intact (models, kill bars, LOO method, guardrails, disclaimers).

## Rejected at pivot
Streamlit (can't persist/monitor) · Next.js (heavier than needed) · Firebase/Supabase (external
dependency, classroom-offline risk) · login/auth v1 (classic student time-sink) · ML reminders
(no data, dishonest).
