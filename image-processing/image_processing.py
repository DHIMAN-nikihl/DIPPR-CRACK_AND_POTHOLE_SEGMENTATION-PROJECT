"""CLI entry point and pipeline orchestrator.

Usage: python image_processing.py --input <path> --output-dir <dir>
Stdout: one JSON object (success or {"error": {...}}). Logs go to stderr.
"""
import argparse
import json
import os
import sys

import cv2

from analysis import draw_overlay, extract_regions, summarize
from config import PipelineConfig
from postprocessing import clean_mask
from preprocessing import denoise, enhance_contrast, to_gray
from segmentation import combine_mask, detect_edges, threshold_dark


class PipelineError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code


def run_pipeline(input_path: str, output_dir: str, cfg: PipelineConfig = PipelineConfig()) -> dict:
    img = cv2.imread(input_path, cv2.IMREAD_COLOR)
    if img is None:
        raise PipelineError("UNREADABLE_IMAGE", "Could not decode the image.")
    os.makedirs(output_dir, exist_ok=True)

    gray = to_gray(img)
    blurred = denoise(gray, cfg)
    enhanced = enhance_contrast(blurred, cfg)
    edges = detect_edges(enhanced, cfg)
    dark = threshold_dark(enhanced, cfg)
    mask = clean_mask(combine_mask(edges, dark), cfg)
    regions = extract_regions(mask, cfg)
    overlay = draw_overlay(img, mask, cfg)

    files = {
        "original": ("original.png", img),
        "mask": ("mask.png", mask),
        "overlay": ("overlay.png", overlay),
    }
    step_defs = [
        ("grayscale", "01_gray.png", gray),
        ("clahe", "02_clahe.png", enhanced),
        ("edges", "03_edges.png", edges),
        ("threshold", "04_threshold.png", dark),
        ("morphology", "05_morph.png", mask),
    ]
    images, steps = {}, []
    for key, (name, data) in files.items():
        cv2.imwrite(os.path.join(output_dir, name), data)
        images[key] = name
    for label, name, data in step_defs:
        cv2.imwrite(os.path.join(output_dir, name), data)
        steps.append({"name": label, "file": name})

    return {"images": images, "steps": steps, "analysis": summarize(regions, mask)}


def main(argv=None) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args(argv)
    try:
        result = run_pipeline(args.input, args.output_dir)
        print(json.dumps(result))
        return 0
    except PipelineError as e:
        print(json.dumps({"error": {"code": e.code, "message": str(e)}}))
        return 1
    except Exception as e:  # unexpected
        print(f"unexpected error: {e}", file=sys.stderr)
        print(json.dumps({"error": {"code": "PROCESSING_FAILED", "message": "Unexpected processing error."}}))
        return 2


if __name__ == "__main__":
    sys.exit(main())
