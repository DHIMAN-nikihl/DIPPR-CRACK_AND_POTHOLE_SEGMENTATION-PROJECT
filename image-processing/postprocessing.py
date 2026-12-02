"""Morphological clean-up."""
import cv2
import numpy as np

from config import PipelineConfig


def clean_mask(mask: np.ndarray, cfg: PipelineConfig = PipelineConfig()) -> np.ndarray:
    """Opening removes speckle; closing joins nearby fragments."""
    open_k = np.ones((cfg.open_kernel, cfg.open_kernel), np.uint8)
    close_k = np.ones((cfg.close_kernel, cfg.close_kernel), np.uint8)
    opened = cv2.morphologyEx(mask, cv2.MORPH_OPEN, open_k)
    return cv2.morphologyEx(opened, cv2.MORPH_CLOSE, close_k)
