"""Link preview images (1200x630) for the section pages: three works side by side, like the bands on the Works pages.
Run from the repo root: python scripts/og_pages.py   ->   public/og/pages/<page>.jpg"""
import os
from PIL import Image, ImageOps

# (picture, horizontal centre of the crop 0..1)
PAGES = {
    'works':       [('og/works/kuzey-masali.jpg', .14), ('og/works/wizepod.jpg', .72), ('og/works/poster.jpg', .5)],
    'interactive': [('og/works/kuzey-masali.jpg', .14), ('og/works/sudi-reels.jpg', .125), ('og/works/age-soft.jpg', .46)],
    'product':     [('og/works/wizepod.jpg', .72), ('og/works/hiltar-sutas.jpg', .5), ('og/works/north-keyboard.jpg', .5)],
    'form':        [('works/Madde_Motion/hero.webp', .5), ('og/works/poster.jpg', .5), ('og/works/octopus-bridge.jpg', .5)],
    'fragments':   [('og/fragments/Immersive_LED_Room.jpg', .5), ('og/fragments/Anamorphic_Corner_LED.jpg', .25), ('og/fragments/The_Materialization_of_Madde.jpg', .26)],
}

os.makedirs('public/og/pages', exist_ok=True)
for page, pictures in PAGES.items():
    out = Image.new('RGB', (1200, 630))
    for i, (src, cx) in enumerate(pictures):
        im = Image.open('public/' + src).convert('RGB')
        out.paste(ImageOps.fit(im, (400, 630), Image.LANCZOS, centering=(cx, .5)), (i * 400, 0))
    out.save(f'public/og/pages/{page}.jpg', quality=84, optimize=True, progressive=True)
