"""Palette-crunch the kid and cousin bakes: python tools/crunch_kids.py"""
import os
from PIL import Image, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for name, cols in (('kid', 32), ('cousin', 40)):
    im = Image.open(os.path.join(R, 'tools', 'bakes', 'm_%s_raw.png' % name)).convert('RGB').resize((128, 128), Image.BOX)
    im = ImageEnhance.Contrast(im).enhance(1.12).quantize(colors=cols, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    im.save(os.path.join(R, 'assets', 'tex', 'm_%s.png' % name), optimize=True); print(name)
