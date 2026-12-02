import json
import os
import subprocess
import sys

import cv2

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(args):
    return subprocess.run(
        [sys.executable, "image_processing.py", *args],
        capture_output=True, text=True, cwd=HERE,
    )


def test_cli_success_contract(tmp_path, pothole_img):
    src = tmp_path / "in.png"
    cv2.imwrite(str(src), pothole_img)
    out = tmp_path / "out"
    r = run(["--input", str(src), "--output-dir", str(out)])
    assert r.returncode == 0, r.stderr
    data = json.loads(r.stdout)
    assert {"images", "steps", "analysis"} <= data.keys()
    assert (out / "mask.png").exists() and (out / "overlay.png").exists()
    assert len(data["steps"]) == 5
    assert data["analysis"]["regionCount"] >= 1


def test_cli_unreadable_image(tmp_path):
    bad = tmp_path / "bad.png"
    bad.write_bytes(b"not an image")
    r = run(["--input", str(bad), "--output-dir", str(tmp_path / "out")])
    assert r.returncode != 0
    assert json.loads(r.stdout)["error"]["code"] == "UNREADABLE_IMAGE"


def test_cli_missing_file(tmp_path):
    r = run(["--input", str(tmp_path / "nope.png"), "--output-dir", str(tmp_path / "out")])
    assert r.returncode != 0
    assert json.loads(r.stdout)["error"]["code"] == "UNREADABLE_IMAGE"
