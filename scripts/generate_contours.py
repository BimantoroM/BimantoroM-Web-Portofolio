"""
Generates the static contour-line textures used on the glass panels.

    pip install numpy scipy scikit-image
    python scripts/generate_contours.py            # writes public/contours/c1..c8.svg
    python scripts/generate_contours.py 8 100      # 8 files, seeds start at 100

Every seed gives a different drawing. Change the starting seed (second argument)
to get a fresh set, then keep the ones you like.
"""
import sys
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage import measure

SIZE = 1000          # svg viewBox is SIZE x SIZE
GRID = 500           # field resolution (SIZE / GRID = 2)
OUT = Path(__file__).resolve().parent.parent / "public" / "contours"


def smooth_noise(rng, sigma):
    a = gaussian_filter(rng.standard_normal((GRID, GRID)), sigma, mode="wrap")
    return a / a.std()


def make_field(rng):
    # a few octaves of smooth noise, then bent by a second noise field
    f = smooth_noise(rng, 95) + 0.30 * smooth_noise(rng, 48) + 0.05 * smooth_noise(rng, 22)
    wx = smooth_noise(rng, 80) * 30
    wy = smooth_noise(rng, 80) * 30
    yy, xx = np.mgrid[0:GRID, 0:GRID]
    f = map_coordinates(f, [yy + wy, xx + wx], mode="wrap")
    f = (f - f.mean()) / f.std()
    # tanh flattens the field into plateaus joined by steep slopes, so the
    # lines bunch up into bands with calm empty areas between them
    return np.tanh(rng.uniform(0.85, 1.15) * f)


def build_svg(seed):
    rng = np.random.default_rng(seed)
    s = make_field(rng)
    n_levels = int(rng.integers(20, 27))
    levels = np.linspace(-0.88, 0.88, n_levels)
    k = SIZE / GRID

    paths = []
    for li, lv in enumerate(levels):
        # line weight and strength vary a little from line to line
        w = 1.1 + (0.9 if rng.random() < 0.2 else 0.0) + (0.8 if rng.random() < 0.05 else 0.0)
        o = rng.uniform(0.55, 1.0)
        d = []
        for c in measure.find_contours(s, lv):
            if len(c) < 24:
                continue
            c = measure.approximate_polygon(c, 0.3)
            pts = [f"{x * k:.1f} {y * k:.1f}" for y, x in c]
            d.append("M" + "L".join(pts))
        if d:
            paths.append(
                f'<path d="{"".join(d)}" stroke-width="{w:.1f}" stroke-opacity="{o:.2f}"/>'
            )

    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" '
        f'preserveAspectRatio="xMidYMid slice">'
        f'<g fill="none" stroke="#e4f4f0" stroke-linecap="round" stroke-linejoin="round">'
        + "".join(paths)
        + "</g></svg>"
    )


if __name__ == "__main__":
    count = int(sys.argv[1]) if len(sys.argv) > 1 else 8
    start = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    OUT.mkdir(parents=True, exist_ok=True)
    for i in range(count):
        svg = build_svg(start + i)
        (OUT / f"c{i + 1}.svg").write_text(svg)
        print(f"c{i + 1}.svg  seed {start + i}  {len(svg) / 1024:.0f} KB")
