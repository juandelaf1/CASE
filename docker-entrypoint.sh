#!/bin/bash
set -e

echo "Starting CASE - Case Assessment and Structured Evaluation"
echo "=========================================================="

PORT="${PORT:-8000}"
echo "API mode - port ${PORT}"
exec uvicorn case_api.api.v1.app:app --host 0.0.0.0 --port "${PORT}"
