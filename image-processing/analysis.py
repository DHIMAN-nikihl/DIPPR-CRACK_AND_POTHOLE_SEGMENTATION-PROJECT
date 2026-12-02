"""Region extraction and a simple, explainable crack/pothole heuristic."""
from typing import Dict, List, Tuple

import cv2
import numpy as np

from config import PipelineConfig


def classify(area: float, aspect_ratio: float, solidity: float, cfg: PipelineConfig) -> str:
    if aspect_ratio >= cfg.crack_min_aspect_ratio or solidity <= cfg.crack_max_solidity:
        return "crack"
    if solidity >= cfg.pothole_min_solidity and area >= cfg.pothole_min_area:
        return "pothole"
    return "unknown"


def _contours(mask: np.ndarray, cfg: PipelineConfig):
    found, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    return [c for c in found if cv2.contourArea(c) >= cfg.min_region_area]


def extract_regions(mask: np.ndarray, cfg: PipelineConfig = PipelineConfig()) -> List[Dict]:
    regions = []
    for i, c in enumerate(_contours(mask, cfg), start=1):
        area = float(cv2.contourArea(c))
        (_, _), (w, h), _ = cv2.minAreaRect(c)
        long_side, short_side = max(w, h), max(min(w, h), 1.0)
        aspect = long_side / short_side
        hull_area = cv2.contourArea(cv2.convexHull(c))
        solidity = area / hull_area if hull_area > 0 else 0.0
        regions.append({
            "id": i,
            "type": classify(area, aspect, solidity, cfg),
            "areaPx": int(round(area)),
            "aspectRatio": round(aspect, 2),
            "solidity": round(solidity, 2),
        })
    return regions


def draw_overlay(img: np.ndarray, mask: np.ndarray, cfg: PipelineConfig = PipelineConfig()) -> np.ndarray:
    """Tint damaged pixels red and outline each region (green = pothole, yellow = crack)."""
    out = img.copy()
    tint = np.zeros_like(out)
    tint[mask > 0] = (0, 0, 255)
    out = cv2.addWeighted(out, 1.0, tint, 0.4, 0)
    for c in _contours(mask, cfg):
        area = cv2.contourArea(c)
        (_, _), (w, h), _ = cv2.minAreaRect(c)
        aspect = max(w, h) / max(min(w, h), 1.0)
        hull_area = cv2.contourArea(cv2.convexHull(c))
        solidity = area / hull_area if hull_area > 0 else 0.0
        kind = classify(area, aspect, solidity, cfg)
        colour = {"crack": (0, 255, 255), "pothole": (0, 255, 0)}.get(kind, (255, 255, 255))
        cv2.drawContours(out, [c], -1, colour, 2)
    return out


def summarize(regions: List[Dict], mask: np.ndarray) -> Dict:
    total = int(sum(r["areaPx"] for r in regions))
    return {
        "regionCount": len(regions),
        "totalDamageAreaPx": total,
        "damagePercent": round(100.0 * total / mask.size, 2) if mask.size else 0.0,
        "regions": regions,
    }
