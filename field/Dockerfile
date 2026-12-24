FROM python:3.13-slim
COPY --from=ghcr.io/astral-sh/uv:0.9.11 /uv /usr/local/bin/uv
WORKDIR /app
COPY pyproject.toml uv.lock ./
COPY src src
RUN uv sync --frozen --no-dev --no-editable
USER 10001
CMD ["/app/.venv/bin/uvicorn","orbitdesk.service:app","--host","0.0.0.0","--port","8000"]