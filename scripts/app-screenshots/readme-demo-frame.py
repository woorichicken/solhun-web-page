"""The gradient, shadow and rounded corners around the demo window (from climanager-demo's frame-assets.py).

  frame.py <out folder> <name> <window width> <window height> <canvas width> <canvas height>
"""
import sys
from PIL import Image, ImageDraw, ImageFilter

OUT, NAME = sys.argv[1:3]
WINDOW = tuple(int(n) for n in sys.argv[3:5])
CANVAS = tuple(int(n) for n in sys.argv[5:7])
MARGIN = ((CANVAS[0] - WINDOW[0]) // 2, (CANVAS[1] - WINDOW[1]) // 2)
RADIUS = 20
TOP, BOTTOM = (28, 32, 64), (74, 40, 96)

background = Image.new('RGB', CANVAS)
pixels = background.load()
for y in range(CANVAS[1]):
    for x in range(CANVAS[0]):
        t = x / CANVAS[0] * 0.4 + y / CANVAS[1] * 0.6
        pixels[x, y] = tuple(int(a + (b - a) * t) for a, b in zip(TOP, BOTTOM))

left, top = MARGIN
shadow = Image.new('L', CANVAS, 0)
ImageDraw.Draw(shadow).rounded_rectangle([left, top + 14, left + WINDOW[0], top + WINDOW[1] + 14], RADIUS, fill=150)
shadow = shadow.filter(ImageFilter.GaussianBlur(22))
Image.composite(Image.new('RGB', CANVAS), background, shadow).save(f'{OUT}/{NAME}-bg.png')

mask = Image.new('L', (WINDOW[0], WINDOW[1] + WINDOW[1] % 2), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, WINDOW[0] - 1, WINDOW[1] - 1], RADIUS, fill=255)
mask.save(f'{OUT}/{NAME}-mask.png')
