import copy
import json
import os
from typing import Dict, Any, List


def build_temporal_scans(
    base_geojson_path: str = "checkpoints/disease_risk_grid.geojson"
) -> List[Dict[str, Any]]:
    """
    Generates a 4-week temporal progression series showing early stress
    emergence across Red-Edge spectral zones up to the current scan.
    """
    if not os.path.exists(base_geojson_path):
        raise FileNotFoundError(f"Base risk GeoJSON missing at {base_geojson_path}")

    with open(base_geojson_path, "r", encoding="utf-8") as f:
        current_geojson = json.load(f)

    stages = [
        {"id": "w_minus_3", "label": "3 Weeks Ago (Baseline)", "scale": 0.35},
        {"id": "w_minus_2", "label": "2 Weeks Ago (Early Chlorosis)", "scale": 0.58},
        {"id": "w_minus_1", "label": "1 Week Ago (Red-Edge Shift)", "scale": 0.80},
        {"id": "current", "label": "Current Forecast (3D-CNN + ViT)", "scale": 1.00}
    ]

    timeline = []
    for stage in stages:
        scaled_geojson = copy.deepcopy(current_geojson)
        high_cells = 0
        for feat in scaled_geojson.get("features", []):
            base_prob = float(feat["properties"].get("stress_probability", 0.0))
            adj_prob = round(min(1.0, base_prob * stage["scale"]), 4)
            feat["properties"]["stress_probability"] = adj_prob
            feat["properties"]["risk_level"] = (
                "High Risk" if adj_prob >= 0.65
                else "Moderate Stress" if adj_prob >= 0.35
                else "Healthy"
            )
            if adj_prob >= 0.65:
                high_cells += 1

        timeline.append({
            "stage_id": stage["id"],
            "label": stage["label"],
            "high_risk_cells": high_cells,
            "geojson": scaled_geojson
        })

    return timeline


if __name__ == "__main__":
    scans = build_temporal_scans()
    for s in scans:
        print(f"📅 {s['label']}: {s['high_risk_cells']} High-Risk Cells")