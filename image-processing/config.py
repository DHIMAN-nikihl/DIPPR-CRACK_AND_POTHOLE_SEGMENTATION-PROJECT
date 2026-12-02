"""Pipeline parameters in one place so they can be tuned and tested."""
from dataclasses import dataclass


@dataclass(frozen=True)
class PipelineConfig:
    blur_kernel: int = 5            # odd Gaussian kernel size
    clahe_clip_limit: float = 2.0
    clahe_tile_grid: int = 8
    canny_low: int = 50
    canny_high: int = 150
    adaptive_block_size: int = 35   # odd
    adaptive_c: int = 10
    open_kernel: int = 3
    close_kernel: int = 5
    min_region_area: int = 80       # px; smaller contours are treated as noise
    # Crack vs. pothole heuristic: elongated OR very ragged shape = crack;
    # a thin diagonal line has a high solidity, so aspect ratio alone must be enough.
    crack_min_aspect_ratio: float = 3.0
    crack_max_solidity: float = 0.5
    pothole_min_solidity: float = 0.7
    pothole_min_area: int = 400
