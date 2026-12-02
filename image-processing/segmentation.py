"""Segmentation stages: edges, thresholding and mask combination."""
import cv2
import numpy as np

from config import PipelineConfig


def detect_edges(gray: np.ndarray, cfg: PipelineConfig = PipelineConfig()) -> np.ndarray:
    return cv2.Canny(gray, cfg.canny_low, cfg.canny_high)


def threshold_dark(gray: np.ndarray, cfg: PipelineConfig = PipelineConfig()) -> np.ndarray:
    """Adaptive threshold: damage is usually darker than its local surroundings."""
    block = cfg.adaptive_block_size if cfg.adaptive_block_size % 2 == 1 else cfg.adaptive_block_size + 1
    return cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, block, cfg.adaptive_c
    )


def combine_mask(edges: np.ndarray, dark: np.ndarray) -> np.ndarray:
    """Keep dark regions; add edges only where they touch dark regions to cut texture noise."""
    near_dark = cv2.dilate(dark, np.ones((3, 3), np.uint8))
    return cv2.bitwise_or(dark, cv2.bitwise_and(edges, near_dark))


def build_mask(gray: np.ndarray, cfg: PipelineConfig = PipelineConfig()) -> np.ndarray:
    """Convenience: raw binary mask (0/255) from a grayscale image."""
    from postprocessing import clean_mask
    from preprocessing import denoise, enhance_contrast

    prepared = enhance_contrast(denoise(gray, cfg), cfg)
    raw = combine_mask(detect_edges(prepared, cfg), threshold_dark(prepared, cfg))
    return clean_mask(raw, cfg)
