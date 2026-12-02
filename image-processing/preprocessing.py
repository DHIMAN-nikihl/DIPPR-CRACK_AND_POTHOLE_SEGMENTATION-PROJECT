"""Preprocessing stages. Pure functions: ndarray in, ndarray out."""
import cv2
import numpy as np

from config import PipelineConfig


def to_gray(img: np.ndarray) -> np.ndarray:
    if img.ndim == 2:
        return img.copy()
    return cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)


def denoise(gray: np.ndarray, cfg: PipelineConfig = PipelineConfig()) -> np.ndarray:
    k = cfg.blur_kernel if cfg.blur_kernel % 2 == 1 else cfg.blur_kernel + 1
    return cv2.GaussianBlur(gray, (k, k), 0)


def enhance_contrast(gray: np.ndarray, cfg: PipelineConfig = PipelineConfig()) -> np.ndarray:
    clahe = cv2.createCLAHE(
        clipLimit=cfg.clahe_clip_limit,
        tileGridSize=(cfg.clahe_tile_grid, cfg.clahe_tile_grid),
    )
    return clahe.apply(gray)
