#!/usr/bin/env python3
"""Arabic desktop hero frames (flag heroArTrueLogo): public/hero-seq/r -> public/hero-seq/ra.

The building must read A then O, so it can't be mirrored, but it also has to stand on the left with
clear sky on the right for the Arabic text. So each frame is slid left by SHIFT, and the gap on the
right is filled with the same frame's own empty side, mirrored and colour matched. From PAN[0] to
PAN[1] the slide eases back to 0, so the logo ends where the English one does; later frames are
taken from r as they are.

Needs: pip install numpy opencv-python-headless.  Run: python3 tools/hero-ar-frames.py [frame ...]
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np

cv2.setNumThreads(1)
ROOT = Path(__file__).resolve().parent.parent / "public"
SRC, OUT = ROOT / "hero-seq/r", ROOT / "hero-seq/ra"
PHOTO = ROOT / "figma/1e882f60669f1ac3b7694c81ce8918a09a23d9a2.jpg"
W, H = 1920, 1080
SHIFT = round(0.265 * W)
PAN = (100, 140)  # 1-based frame numbers; keep PAN[1] in step with AR_FRAMES in lib/fx/hero-video.js
EXT = round(0.06 * W)  # the frame is continued by its own reflection this far past its right edge
CW = W + SHIFT  # canvas: the frame at 0..W, the fill to its right
LO, HI = round(0.966 * W), W + EXT  # where the two may meet: right of the mirrored A, left of the reflected O
QUALITY = 82

smooth = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))


def load(path):
    im = cv2.imread(str(path))
    return im if im.shape[:2] == (H, W) else cv2.resize(im, (W, H), interpolation=cv2.INTER_CUBIC)


def layers(im):
    main = np.zeros((H, CW, 3), np.float32)
    main[:, :W] = im
    main[:, W:W + EXT] = im[:, ::-1][:, :EXT]
    main[:, W + EXT:] = main[:, W + EXT - 1:W + EXT]
    fill = np.zeros_like(main)
    fill[:, SHIFT:] = im[:, ::-1]
    # match the fill to the frame row by row where they meet, easing off towards the far edge
    diff = np.median(main[:, LO:HI] - fill[:, LO:HI], axis=1).astype(np.float32).reshape(H, 1, 3)
    # trees stand in the meeting zone but open sky beyond it: ease the sky's match out before the ground, which needs none
    top, bot = round(0.55 * H), round(0.70 * H)
    t = np.linspace(0, 1, bot - top, dtype=np.float32)[:, None, None]
    diff[top:bot] = diff[top - 40:top].mean(0) * (1 - t)
    diff[bot:] = 0
    diff = cv2.GaussianBlur(diff, (1, 145), sigmaX=1, sigmaY=24, borderType=cv2.BORDER_REPLICATE).reshape(H, 3)
    fall = 1 - 0.55 * smooth((np.arange(CW) - HI) / (CW - HI))
    fill += diff[:, None] * fall[None, :, None].astype(np.float32)
    return main, np.clip(fill, 0, 255)


def seam_mask():
    """One seam for the whole still part of the clip: the path where frame and fill differ least."""
    cost = np.zeros((H, HI - LO), np.float32)
    for n in (1, 30, 60, 85):
        main, fill = layers(load(SRC / f"{n:03d}.webp"))
        cost += np.abs(main - fill)[:, LO:HI].sum(2)
    cost = cv2.GaussianBlur(cost, (0, 0), 2) + 4
    acc = cost.copy()
    for y in range(1, H):
        p = np.pad(acc[y - 1], 2, constant_values=1e9)
        acc[y] += np.min([p[2 + d:2 + d + acc.shape[1]] + abs(d) * 2 for d in (-2, -1, 0, 1, 2)], axis=0)
    x = int(acc[-1].argmin())
    mask = np.zeros((H, CW), np.float32)
    for y in range(H - 1, -1, -1):
        mask[y, :LO + x] = 1
        if y:
            a, b = max(0, x - 2), min(acc.shape[1], x + 3)
            x = a + int(acc[y - 1, a:b].argmin())
    return mask


def blend(main, fill, mask, levels=7):
    """Laplacian pyramid blend: sky melts over a wide band, edges stay sharp."""
    ph, pw = -H % 128, -CW % 128
    pad = lambda a: cv2.copyMakeBorder(a, 0, ph, 0, pw, cv2.BORDER_REPLICATE)
    a, b, m = pad(main), pad(fill), pad(mask)
    parts = []
    for _ in range(levels):
        a2, b2, m2 = cv2.pyrDown(a), cv2.pyrDown(b), cv2.pyrDown(m)
        size = (a.shape[1], a.shape[0])
        parts.append((a - cv2.pyrUp(a2, dstsize=size)) * m[..., None] + (b - cv2.pyrUp(b2, dstsize=size)) * (1 - m[..., None]))
        a, b, m = a2, b2, m2
    out = a * m[..., None] + b * (1 - m[..., None])
    for p in reversed(parts):
        out = cv2.pyrUp(out, dstsize=(p.shape[1], p.shape[0])) + p
    return np.clip(out[:H, :CW], 0, 255)


def make(job):
    path, out, n, mask = job
    im = load(path)
    slide = SHIFT * (1 - float(smooth((n - PAN[0]) / (PAN[1] - PAN[0]))))
    main, fill = layers(im)
    # once the building starts to morph its foot widens: meet further right, softly
    late = float(smooth((n - 103) / 9))
    ramp = 1 - smooth((np.arange(CW) - (W + 0.4 * EXT)) / (0.5 * EXT)).astype(np.float32)
    full = blend(main, fill, mask * (1 - late) + ramp[None] * late)
    # left of the meeting zone the frame is untouched
    keep = (1 - smooth((np.arange(CW) - (LO - 160)) / 120)).astype(np.float32)[None, :, None]
    full = main * keep + full * (1 - keep)
    full = cv2.warpAffine(full, np.float32([[1, 0, -slide], [0, 1, 0]]), (W, H), flags=cv2.INTER_LINEAR)
    cv2.imwrite(str(out), np.clip(full + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, QUALITY])


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    mask = seam_mask()
    want = [int(a) for a in sys.argv[1:]] or range(1, PAN[1])
    jobs = [(SRC / f"{n:03d}.webp", OUT / f"{n:03d}.webp", n, mask) for n in want]
    jobs.append((PHOTO, OUT / "photo.webp", 1, mask))
    with Pool(4) as pool:
        pool.map(make, jobs, chunksize=1)
