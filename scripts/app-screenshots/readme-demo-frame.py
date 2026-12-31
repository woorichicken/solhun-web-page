"""The gradient, shadow and rounded corners around the README demo (from climanager-demo's frame-assets.py)."""
import sys
from PIL import Image, ImageDraw, ImageFilter

OUT = sys.argv[1]
WINDOW = (1480, 925)
MARGIN = (60, 50)
CANVAS = (WINDOW[0] + 2 * MARGIN[0], WINDOW[1] + 2 * MARGIN[1] + 1)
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
Image.composite(Image.new('RGB', CANVAS), background, shadow).save(f'{OUT}/frame-bg.png')

mask = Image.new('L', (WINDOW[0], WINDOW[1] + WINDOW[1] % 2), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, WINDOW[0] - 1, WINDOW[1] - 1], RADIUS, fill=255)
mask.save(f'{OUT}/frame-mask.png')
