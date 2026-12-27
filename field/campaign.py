"""Run python campaign.py bank-full.csv. Use bank-full.csv only from the original UCI release."""
# Standard CLI and filesystem path utilities.
import argparse
from pathlib import Path


# Pre-call features available before contact; excludes post-call leakage like duration.
FEATURES = ["previous", "pdays", "poutcome"]


def train(path, export=None):
    # Defer heavy ML and scientific imports until training runs.
    import pandas as pd
    import numpy as np
    from sklearn.compose import ColumnTransformer
    from sklearn.ensemble import HistGradientBoostingClassifier
    from sklearn.inspection import permutation_importance
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import average_precision_score, brier_score_loss
    from sklearn.pipeline import make_pipeline
    from sklearn.preprocessing import OneHotEncoder, StandardScaler

    # Load the semicolon-separated UCI bank dataset and verify expected size and labels.
    df = pd.read_csv(path, sep=";")
    if len(df) != 45211 or not df.y.isin(["yes", "no"]).all():
        raise ValueError("Expected original ordered bank-full.csv")
    # Preserve chronological order with a 60% train, 20% validation, 20% test split.
    a, b = int(len(df)*.6), int(len(df)*.8)
    y = (df.y == "yes").astype(int)
    X = df[FEATURES]
    # Log development split size and prevalence of missing prior campaign history.
    print("development rows", a, "unknown history", (X.poutcome[:a] == "unknown").sum())

    def fit(columns, estimator):
        # Scale numeric fields and one-hot encode poutcome while ignoring unseen labels.
        numeric = [c for c in columns if c != "poutcome"]
        prep = ColumnTransformer([
            ("history", StandardScaler(), numeric),
            ("category", OneHotEncoder(handle_unknown="ignore", sparse_output=False), ["poutcome"])])
        # Fit preprocessing and classifier strictly on the training slice [:a].
        return make_pipeline(prep, estimator).fit(df[columns].iloc[:a], y[:a])

    def report(start, end, scores):
        # Evaluate ranking quality (AP), calibration (Brier), and top-10% call budget recall.
        target = y.iloc[start:end].to_numpy()
        budget = len(target)//10
        # Use stable descending argsort so tied scores resolve deterministically.
        selected = np.argsort(-scores, kind="stable")[:budget]
        print("AP %.4f Brier %.4f top-decile recall %.4f" % (
            average_precision_score(target, scores), brier_score_loss(target, scores),
            target[selected].sum()/max(1, target.sum())))

    # Only validation receives this deliberately invalid feature.
    # Demonstrate target leakage by adding call duration, which is unknown before dialing.
    bad = FEATURES + ["duration"]
    print("invalid duration experiment")
    report(a,b,fit(bad, LogisticRegression()).predict_proba(df[bad].iloc[a:b])[:,1])
    # Benchmark against a zero-ML heuristic that predicts prior campaign successes.
    print("rule based on prior success")
    report(a,b,(X.poutcome.iloc[a:b]=="success").to_numpy(dtype=float))
    # Train both a linear baseline and a tree-based candidate on valid pre-call features.
    candidates = {
        "linear": fit(FEATURES, LogisticRegression()),
        "boosted": fit(FEATURES, HistGradientBoostingClassifier(random_state=7, max_iter=50))}
    quality = {}
    # Score each candidate on the validation window and record Average Precision.
    for name, model in candidates.items():
        scores = model.predict_proba(X.iloc[a:b])[:,1]
        print(name, "validation")
        report(a,b,scores)
        quality[name] = average_precision_score(y[a:b],scores)
    # Select the candidate with the highest validation Average Precision.
    name = max(quality,key=quality.get)
    if export:
        from campaign_api import export_linear
        # Export the interpretable baseline irrespective of the comparison winner.
        export_linear(candidates["linear"], X.iloc[a:a+32], export)
    # Measure validation AP drop per feature via permutation importance on the winner.
    winner = candidates[name]
    importance = permutation_importance(winner,X.iloc[a:b],y[a:b],scoring="average_precision",
                                        n_repeats=5,random_state=7)
    print("validation AP drop",dict(zip(FEATURES, importance.importances_mean.round(4).tolist())))
    # Run a single final evaluation on the untouched test partition [b:].
    print(name, "frozen test")
    report(b,len(y),winner.predict_proba(X.iloc[b:])[:,1])
    return winner


if __name__ == "__main__":
    # Parse the dataset CSV path and optional JSON model export destination.
    parser = argparse.ArgumentParser()
    parser.add_argument("csv", type=Path)
    parser.add_argument("--export-linear",type=Path,help="Write a new JSON file and verify API parity")
    args = parser.parse_args()
    train(args.csv,args.export_linear)
