# syntax=docker/dockerfile:1
# CompostMitra 2.0 — Production image (FastAPI backend + ML inference).
#
# The Next.js UI ships in its own image (frontend/Dockerfile.frontend) and is
# wired to this API via the NEXT_PUBLIC_API_URL build arg in docker-compose.yml.
# This image serves the API on ${PORT:-3000}. If a static bundle ever lands at
# frontend/dist, server.py serves it at /; otherwise / returns a JSON fallback.
#
# Reproducibility: PYTHONHASHSEED=42 + SEED=42. Non-root `app` user.
# Healthcheck hits /api/health.

# ── Stage 1: Python venv builder (FastAPI + inference packages) ──
FROM python:3.11-slim-bookworm AS python-builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.inference.txt .

RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --upgrade pip \
    && /opt/venv/bin/pip install --no-cache-dir -r requirements.inference.txt \
    # Pillow: scripts/vision_pipeline.py imports PIL at module top, so BOTH
    # /api/vision/estimate modes (photo + slot bulk-density lookup) need it.
    # (requirements.*.txt are owned by another lane — do not add it there.)
    && /opt/venv/bin/pip install --no-cache-dir pillow \
    # pytest: the `pytest` gates-profile service runs `python -m pytest` from
    # this same image, and requirements.inference.txt does not include it.
    && /opt/venv/bin/pip install --no-cache-dir "pytest==8.3.2" \
    && find /opt/venv -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true

# ── Stage 2: Final Slim Production Runtime ──
FROM python:3.11-slim-bookworm AS final

ENV PYTHONHASHSEED=42 \
    SEED=42 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    PORT=3000

# Install curl for healthcheck and setup non-root user
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --no-create-home --shell /usr/sbin/nologin app

WORKDIR /app

# Copy python dependencies, then application code and agronomic datasets
COPY --from=python-builder /opt/venv /opt/venv
COPY --chown=app:nogroup . .

USER app

EXPOSE 3000

# Healthcheck targeting FastAPI /api/health endpoint (PORT-aware)
HEALTHCHECK --interval=10s --timeout=5s --retries=3 --start-period=20s \
    CMD curl -f "http://localhost:${PORT:-3000}/api/health" || exit 1

CMD ["sh", "-c", "uvicorn server:app --host 0.0.0.0 --port ${PORT:-3000}"]
