#!/usr/bin/env python3
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

SRC_PATH = Path("/Users/link/Desktop/林克.png")
OUT_DIR = Path("/Users/link/Documents/Playground/AcousticGene/assets/gallery")
REPORT_PATH = Path("/Users/link/Documents/Playground/AcousticGene/assets/gallery_crop_report_link.json")

ROWS = 5
COLS = 6
EXTRA_SHRINK_PX = 3


def split_edges(total: int, parts: int) -> list[int]:
  return [round(i * total / parts) for i in range(parts + 1)]


def bbox_from_mask(mask: np.ndarray):
  ys, xs = np.where(mask)
  if ys.size == 0:
    return None
  return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def detect_art_bbox(cell: np.ndarray):
  h, w = cell.shape[:2]
  pad_x = max(3, int(w * 0.04))
  pad_y = max(3, int(h * 0.04))

  inner = cell[pad_y:h - pad_y, pad_x:w - pad_x]
  if inner.size == 0:
    return (0, 0, w - 1, h - 1)

  # 下方通常是编号/文字，这里只在上半区域做主体检测。
  search_h = max(1, int(inner.shape[0] * 0.84))
  search = inner[:search_h]

  maxc = search.max(axis=2)
  minc = search.min(axis=2)
  mean = search.mean(axis=2)

  # 主 mask：优先抓“彩色主体”，规避灰黑文字。
  mask = ((maxc - minc) >= 14) & (mean <= 245)
  if int(mask.sum()) < 180:
    # 兜底 mask：抓非纯白区域。
    mask = (search[:, :, 0] < 242) | (search[:, :, 1] < 242) | (search[:, :, 2] < 242)

  box = bbox_from_mask(mask)
  if box is None:
    return (0, 0, w - 1, h - 1)

  x1, y1, x2, y2 = box
  x1 += pad_x
  x2 += pad_x
  y1 += pad_y
  y2 += pad_y

  x1 = max(0, min(w - 2, x1))
  y1 = max(0, min(h - 2, y1))
  x2 = max(x1 + 1, min(w - 1, x2))
  y2 = max(y1 + 1, min(h - 1, y2))
  return (x1, y1, x2, y2)


def crop_by_bbox(cell: np.ndarray, box):
  x1, y1, x2, y2 = box
  out = cell[y1:y2 + 1, x1:x2 + 1]
  if out.shape[0] > 2 * EXTRA_SHRINK_PX + 10 and out.shape[1] > 2 * EXTRA_SHRINK_PX + 10:
    out = out[
      EXTRA_SHRINK_PX:out.shape[0] - EXTRA_SHRINK_PX,
      EXTRA_SHRINK_PX:out.shape[1] - EXTRA_SHRINK_PX,
    ]
  return out


def edge_stats(arr: np.ndarray):
  if arr.size == 0:
    return {"white_ratio_max": 1.0, "dark_ratio_max": 1.0}

  edges = [
    arr[0, :, :],
    arr[-1, :, :],
    arr[:, 0, :],
    arr[:, -1, :],
  ]

  white_max = 0.0
  dark_max = 0.0
  for edge in edges:
    edge2d = edge.reshape(-1, 3)
    white_ratio = float(np.mean((edge2d[:, 0] > 245) & (edge2d[:, 1] > 245) & (edge2d[:, 2] > 245)))
    dark_ratio = float(np.mean((edge2d[:, 0] < 12) & (edge2d[:, 1] < 12) & (edge2d[:, 2] < 12)))
    white_max = max(white_max, white_ratio)
    dark_max = max(dark_max, dark_ratio)

  return {
    "white_ratio_max": round(white_max, 4),
    "dark_ratio_max": round(dark_max, 4),
  }


def main():
  if not SRC_PATH.exists():
    raise FileNotFoundError(f"Source not found: {SRC_PATH}")
  OUT_DIR.mkdir(parents=True, exist_ok=True)

  img = Image.open(SRC_PATH).convert("RGB")
  arr = np.array(img)
  h, w = arr.shape[:2]

  x_edges = split_edges(w, COLS)
  y_edges = split_edges(h, ROWS)

  report = {
    "source": str(SRC_PATH),
    "source_size": [w, h],
    "grid": {"rows": ROWS, "cols": COLS},
    "files": [],
  }

  idx = 1
  for r in range(ROWS):
    for c in range(COLS):
      x0, x1 = x_edges[c], x_edges[c + 1]
      y0, y1 = y_edges[r], y_edges[r + 1]
      cell = arr[y0:y1, x0:x1]

      box = detect_art_bbox(cell)
      cropped = crop_by_bbox(cell, box)

      out_path = OUT_DIR / f"{idx}.png"
      Image.fromarray(cropped).save(out_path, format="PNG")

      report["files"].append({
        "index": idx,
        "file": out_path.name,
        "cell_box": [x0, y0, x1 - 1, y1 - 1],
        "art_box_in_cell": list(box),
        "output_size": [int(cropped.shape[1]), int(cropped.shape[0])],
        "edge_stats": edge_stats(cropped),
      })
      idx += 1

  REPORT_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
  print(f"done: wrote 30 files to {OUT_DIR}")
  print(f"report: {REPORT_PATH}")


if __name__ == "__main__":
  main()
