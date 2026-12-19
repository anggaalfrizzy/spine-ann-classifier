"""Spine Classifier — Flask app untuk TA-11 (ANN, Vertebral Column 3C).
Inferensi memakai NumPy murni (bobot hasil ekspor model Keras), jadi server
tidak membutuhkan TensorFlow: build cepat dan ringan di Railway."""
import json, os
from pathlib import Path
import numpy as np
from flask import Flask, jsonify, render_template, request

BASE = Path(__file__).parent
app = Flask(__name__)

META = json.loads((BASE / "model" / "meta.json").read_text())
_w = np.load(BASE / "model" / "weights.npz")
LAYERS = [(_w[f"W{i}"], _w[f"b{i}"]) for i in range(len(_w.files) // 2)]
FEATURES, CLASSES = META["features"], META["classes"]
MEAN, SCALE = np.array(META["mean"]), np.array(META["scale"])
LO, HI = META["min"], META["max"]

LABELS_ID = {"Hernia": "Hernia diskus", "Normal": "Normal", "Spondylolisthesis": "Spondylolisthesis"}


def predict(values):
    x = (np.array(values, dtype=float) - MEAN) / SCALE
    for i, (W, b) in enumerate(LAYERS):
        x = x @ W + b
        if i < len(LAYERS) - 1:
            x = np.maximum(x, 0)
    e = np.exp(x - x.max())
    return e / e.sum()


def parse(payload):
    vals, errors, outside = [], [], []
    for i, f in enumerate(FEATURES):
        raw = payload.get(f)
        if raw is None or str(raw).strip() == "":
            vals.append(META["median"][i])  # imputasi median, sama seperti saat training
            continue
        try:
            v = float(str(raw).replace(",", "."))
        except ValueError:
            errors.append(f"{f}: bukan angka")
            continue
        if not np.isfinite(v) or abs(v) > 1000:
            errors.append(f"{f}: nilai tidak masuk akal")
            continue
        if v < LO[i] or v > HI[i]:
            outside.append(f)
        vals.append(v)
    return vals, errors, outside


@app.get("/")
def index():
    return render_template("index.html", meta=META)


@app.post("/api/predict")
def api_predict():
    payload = request.get_json(silent=True) or request.form.to_dict()
    vals, errors, outside = parse(payload)
    if errors:
        return jsonify(ok=False, errors=errors), 400
    p = predict(vals)
    k = int(p.argmax())
    return jsonify(ok=True, label=CLASSES[k], label_id=LABELS_ID[CLASSES[k]],
                   confidence=float(p[k]),
                   probabilities={c: float(p[i]) for i, c in enumerate(CLASSES)},
                   outside_range=outside)


@app.get("/health")
def health():
    return jsonify(status="ok")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=bool(os.environ.get("FLASK_DEBUG")))
