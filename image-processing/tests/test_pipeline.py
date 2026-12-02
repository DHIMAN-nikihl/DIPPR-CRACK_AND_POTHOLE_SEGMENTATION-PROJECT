import numpy as np

from analysis import classify, extract_regions
from config import PipelineConfig
from postprocessing import clean_mask
from preprocessing import denoise, enhance_contrast, to_gray
from segmentation import build_mask


def test_to_gray_returns_single_channel(crack_img):
    assert to_gray(crack_img).ndim == 2


def test_to_gray_accepts_gray_input(crack_img):
    g = to_gray(crack_img)
    assert to_gray(g).shape == g.shape


def test_denoise_and_clahe_keep_shape_and_dtype(clean_img):
    g = to_gray(clean_img)
    out = enhance_contrast(denoise(g))
    assert out.shape == g.shape and out.dtype == np.uint8


def test_mask_is_binary(pothole_img):
    mask = build_mask(to_gray(pothole_img))
    assert set(np.unique(mask)) <= {0, 255}


def test_clean_mask_removes_isolated_speck():
    mask = np.zeros((50, 50), np.uint8)
    mask[10, 10] = 255
    assert clean_mask(mask).sum() == 0


def test_clean_image_yields_no_regions(clean_img):
    assert extract_regions(build_mask(to_gray(clean_img))) == []


def test_crack_classified_as_crack(crack_img):
    regions = extract_regions(build_mask(to_gray(crack_img)))
    assert any(r["type"] == "crack" for r in regions)


def test_pothole_classified_as_pothole(pothole_img):
    regions = extract_regions(build_mask(to_gray(pothole_img)))
    assert any(r["type"] == "pothole" for r in regions)


def test_small_noise_regions_are_filtered(clean_img):
    clean_img[50:52, 50:52] = 0
    assert extract_regions(build_mask(to_gray(clean_img))) == []


def test_classify_rules():
    cfg = PipelineConfig()
    assert classify(900, 8.0, 0.3, cfg) == "crack"
    assert classify(2000, 1.2, 0.95, cfg) == "pothole"
    assert classify(100, 1.2, 0.95, cfg) == "unknown"
