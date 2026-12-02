import os
import sys

import cv2
import numpy as np
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


@pytest.fixture
def crack_img():
    img = np.full((200, 200, 3), 160, np.uint8)
    cv2.line(img, (20, 20), (180, 170), (30, 30, 30), 3)
    return img


@pytest.fixture
def pothole_img():
    img = np.full((200, 200, 3), 160, np.uint8)
    cv2.ellipse(img, (100, 100), (35, 25), 0, 0, 360, (30, 30, 30), -1)
    return img


@pytest.fixture
def clean_img():
    rng = np.random.default_rng(0)
    return np.clip(160 + rng.normal(0, 3, (200, 200, 3)), 0, 255).astype(np.uint8)
