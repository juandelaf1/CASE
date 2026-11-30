FROM python:3.13-slim AS base

WORKDIR /app

RUN apt-get update && \
    apt-get install -y --no-install-recommends curl && \
    rm -rf /var/lib/apt/lists/*

COPY pyproject.toml ./
COPY src/ ./src/

RUN pip install --no-cache-dir -e "."

COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

RUN groupadd -r caseuser && \
    useradd -r -g caseuser -d /app -s /sbin/nologin caseuser && \
    mkdir -p /app/data /data && \
    chown -R caseuser:caseuser /app /data

USER caseuser

ENV CASE_DB_PATH=/app/data/case_audit.db
ENV PYTHONPATH=/app

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
