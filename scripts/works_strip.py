"""Small grey copies of the works for the film strip on the Works entry (components/WorksLight.tsx).

Behind a hovered word the works are drawn soft and grey, so the full pictures are not needed: this writes
480 px greyscale WebP copies to public/works/strip/ and their list to components/worksStrip.ts.
Run it again after adding or changing a work:  python scripts/works_strip.py
"""
import re, json, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'works' / 'strip'
PER_PART = 9          # covers first, then gallery pictures
SIZE = 480
TOP = 185             # the brightest grey a picture may have

src = (ROOT / 'constants.ts').read_text(encoding='utf-8')
# each project: its part, its cover and the pictures in its gallery, in the order they are written
blocks = re.split(r"\n  \{\n    id: '", src)[1:]
parts = {'interactive': ([], []), 'product': ([], []), 'form': ([], [])}
for b in blocks:
    m = re.search(r"part: '(\w+)'", b)
    if not m or m.group(1) not in parts: continue
    cover = re.search(r"\bimage: '([^']+)'", b)
    covers, more = parts[m.group(1)]
    if cover: covers.append(cover.group(1))
    gal = b.split('gallery:', 1)[1] if 'gallery:' in b else ''
    for g in re.findall(r"type: 'image', src: '([^']+)'|\{ src: '([^']+)' \}", gal):
        s = g[0] or g[1]
        if re.search(r'\.(webp|jpe?g|png)$', s, re.I): more.append(s)

OUT.mkdir(parents=True, exist_ok=True)
for f in OUT.glob('*.webp'): f.unlink()
lists = {}
for part, (covers, more) in parts.items():
    seen, names = set(), []
    for s in covers + more:
        p = ROOT / 'public' / s.split('?')[0].lstrip('/')
        if s in seen or not p.exists(): continue
        seen.add(s)
        im = Image.open(p)
        if im.mode in ('RGBA', 'LA', 'P'):   # transparent parts sit on the page's dark, not on white
            im = im.convert('RGBA'); bg = Image.new('RGBA', im.size, (18, 18, 18, 255)); bg.alpha_composite(im); im = bg
        im = im.convert('L'); im.thumbnail((SIZE, SIZE))
        im = im.point(lambda v: round(v * TOP / 255))   # no pure white: bright skies and snow would glare out of the dark
        name = f'{part}-{len(names) + 1}.webp'
        im.save(OUT / name, 'WEBP', quality=72, method=6)
        names.append(f'/works/strip/{name}')
        if len(names) == PER_PART: break
    lists[part] = names

(ROOT / 'components' / 'worksStrip.ts').write_text(
    '// written by scripts/works_strip.py: small grey copies of each part\'s works for the film strip on the Works entry\n'
    f'export const STRIP: Record<string, string[]> = {json.dumps(lists, indent=2)};\n', encoding='utf-8')
print({k: len(v) for k, v in lists.items()}, round(sum(f.stat().st_size for f in OUT.glob('*.webp')) / 1024), 'KB')
