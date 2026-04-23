#!/usr/bin/env python3
from pathlib import Path
from PIL import Image

ROOT = Path('/Users/link/Documents/Playground/AcousticGene')
SRC_DIR = Path('/Users/link/Desktop/msti图片')
OUT_DIR = ROOT / 'assets' / 'gallery'

SRC_A = SRC_DIR / 'MBTI风格关系主题图（世另我_emo病友_老夫老妻）_副本2.png'
SRC_B = SRC_DIR / '1756926c-922a-4b0f-8c41-ac16eb3f1528.png'

# 第一张：1x4（按检测到的白卡边界）
FIRST_BOXES = [
  (107, 267, 674, 1360),
  (759, 267, 1321, 1360),
  (1410, 267, 1973, 1360),
  (2058, 267, 2625, 1360),
]
# 第 3 张是历史命名“老夫病友”，不在 30 个正式图鉴中，跳过不导出。
FIRST_TITLES = ['世另我', 'emo病友', None, '老夫老妻']

# 第二张：3x9（按检测到的白卡边界）
SECOND_X = [
  (28, 285), (301, 578), (595, 866),
  (877, 1129), (1143, 1393), (1408, 1659),
  (1674, 1926), (1940, 2190), (2204, 2455),
]
SECOND_Y = [(0, 425), (441, 861), (876, 1283)]
SECOND_TITLES = [
  '精神共振体', '最佳损友', '日夜交替者', '跨频道知己', '同源异构', '躁动联盟', '心碎乌托邦', '原声捍卫者', '赛博信徒',
  '欢喜冤家', '白天不懂夜的黑', '赛博古典学', '理智与情感', '同床异梦', '频率错位', '信息孤岛', '审美隔离', '结构互补',
  '虚实交错', '伪同频搭子', '一丝尚存的默契', '最后的倔强', '形式主义同盟', '物种隔离', '薛定谔的缘分', '天生宿敌', '跨服聊天',
]

ALL_30_TITLES = [
  '世另我', 'emo病友', '老夫老妻', '精神共振体',
  '最佳损友', '日夜交替者', '跨频道知己', '同源异构', '躁动联盟', '心碎乌托邦', '原声捍卫者', '赛博信徒',
  '欢喜冤家', '白天不懂夜的黑', '赛博古典学', '理智与情感', '同床异梦', '频率错位', '信息孤岛', '审美隔离', '结构互补', '虚实交错',
  '伪同频搭子', '一丝尚存的默契', '最后的倔强', '形式主义同盟',
  '物种隔离', '薛定谔的缘分', '天生宿敌', '跨服聊天',
]


def clamp_box(box, width, height):
  x1, y1, x2, y2 = box
  x1 = max(0, min(width - 2, x1))
  y1 = max(0, min(height - 2, y1))
  x2 = max(x1 + 1, min(width - 1, x2))
  y2 = max(y1 + 1, min(height - 1, y2))
  return (x1, y1, x2, y2)


def crop_and_save(img, box, out_path):
  # PIL crop: right/lower are exclusive, so +1 to keep edge pixel.
  x1, y1, x2, y2 = box
  cropped = img.crop((x1, y1, x2 + 1, y2 + 1))
  cropped.save(out_path, format='PNG')


def main():
  OUT_DIR.mkdir(parents=True, exist_ok=True)

  img_a = Image.open(SRC_A).convert('RGB')
  img_b = Image.open(SRC_B).convert('RGB')

  written = []

  # 第一张切 4 张
  for title, box in zip(FIRST_TITLES, FIRST_BOXES):
    if not title:
      continue
    cbox = clamp_box(box, *img_a.size)
    out = OUT_DIR / f'{title}.png'
    crop_and_save(img_a, cbox, out)
    written.append(out.name)

  # 第二张切 27 张
  idx = 0
  for y1, y2 in SECOND_Y:
    for x1, x2 in SECOND_X:
      title = SECOND_TITLES[idx]
      cbox = clamp_box((x1, y1, x2, y2), *img_b.size)
      out = OUT_DIR / f'{title}.png'
      crop_and_save(img_b, cbox, out)
      written.append(out.name)
      idx += 1

  # 输出检查
  existing_30 = [t for t in ALL_30_TITLES if (OUT_DIR / f'{t}.png').exists()]
  missing_30 = [t for t in ALL_30_TITLES if (OUT_DIR / f'{t}.png').exists() is False]

  print('written files:', len(set(written)))
  print('all-30 ready:', len(existing_30), '/ 30')
  if missing_30:
    print('missing:', ', '.join(missing_30))
  else:
    print('missing: none')


if __name__ == '__main__':
  main()
