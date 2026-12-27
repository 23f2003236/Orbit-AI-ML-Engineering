FROM python:3.13-slim
WORKDIR /app
RUN python -m pip install --no-cache-dir fastapi==0.129.0 uvicorn==0.40.0
COPY campaign_api.py .
USER 10001
CMD ["python","-m","uvicorn","campaign_api:create_app","--factory","--host","0.0.0.0","--port","8000"]
