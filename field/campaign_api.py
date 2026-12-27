"""Serve a reviewed JSON export. For local coursework only."""
# Standard math, OS, and JSON utilities for pure-Python inference.
import json
import math
import os
from pathlib import Path
from typing import Literal

# Web framework and strict schema validation imports.
from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field


class History(BaseModel):
    # Disallow type coercion (e.g. bool as int) and reject unknown fields like duration.
    model_config = ConfigDict(strict=True, extra="forbid")
    previous: int = Field(ge=0)
    pdays: int = Field(ge=-1)
    poutcome: Literal["failure", "other", "success", "unknown"]


def probability(artifact, row):
    # Sum linear terms with fsum to minimize floating-point cancellation error.
    z = math.fsum([
        artifact["bias"],
        row.previous * artifact["previous"],
        row.pdays * artifact["pdays"],
        artifact["effects"].get(row.poutcome, 0.0)])
    # Use a numerically stable two-branch logistic sigmoid to avoid exp overflow.
    return 1/(1+math.exp(-z)) if z >= 0 else math.exp(z)/(1+math.exp(z))


def create_app():
    # Load the exported model parameters from CAMPAIGN_MODEL or default campaign.json.
    artifact = json.loads(Path(os.environ.get("CAMPAIGN_MODEL","campaign.json")).read_text("utf8"))
    app = FastAPI()

    # Single-record prediction endpoint returning model version and calibrated score.
    @app.post("/v1/predict")
    def predict(row:History):
        return {"version":artifact["version"], "score":probability(artifact,row)}

    # Batch prediction endpoint reusing the exact single-record scoring logic.
    @app.post("/v1/batch")
    def batch(rows:list[History]):
        return [predict(row) for row in rows]

    return app


def export_linear(pipeline, sample, path):
    """Fold standardization into the coefficients and verify both HTTP routes."""
    # Import test and numerical helpers only during export verification.
    import numpy as np
    from fastapi.testclient import TestClient
    from unittest.mock import patch

    # Unpack the ColumnTransformer and LogisticRegression classifier from the pipeline.
    prep, clf = pipeline.steps[0][1], pipeline.steps[1][1]
    scale = prep.named_transformers_["history"]
    categories = prep.named_transformers_["category"].categories_[0]
    # Fold StandardScaler means and scales into unstandardized weights and intercept.
    w = clf.coef_[0]
    numeric = w[:2]/scale.scale_
    artifact = dict(version="bank-linear-v1", previous=float(numeric[0]), pdays=float(numeric[1]),
                    bias=float(clf.intercept_[0]-numeric @ scale.mean_),
                    effects=dict(zip(categories.tolist(),w[2:].tolist(),strict=True)))
    # Verify pure-Python probability() matches scikit-learn pipeline predictions closely.
    rows = sample.to_dict(orient="records")
    expected = pipeline.predict_proba(sample)[:,1]
    actual = [probability(artifact,History(**r)) for r in rows]
    np.testing.assert_allclose(actual,expected,rtol=1e-10)
    # Write JSON with exclusive creation ("x") and forbid NaN/Infinity values.
    with path.open("x",encoding="utf8") as out:
        json.dump(artifact,out,allow_nan=False)
    # Spin up an in-process TestClient to verify single, batch, and schema rejection parity.
    with patch.dict(os.environ, CAMPAIGN_MODEL=str(path)), TestClient(create_app()) as client:
        batch = client.post("/v1/batch",json=rows).json()
        assert client.post("/v1/predict",json=rows[0]).json() == batch[0]
        assert client.post("/v1/predict",json={**rows[0],"duration":123}).status_code == 422
        np.testing.assert_allclose([r["score"] for r in batch],expected,rtol=1e-10)
    print("API parity passed", len(rows))
