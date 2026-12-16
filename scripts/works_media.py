"""Width to height of every picture and film the Works part pages lay out (components/WorkBands.tsx).

The bands set each work's pictures and films side by side at their own proportions, so the page needs those
proportions before anything has loaded. This reads every /works/... picture or film named in constants.ts and
components/WorkBands.tsx, measures it, and writes components/worksMedia.ts.
Run it again after adding or changing a work:  python scripts/works_media.py
"""
import re, struct, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / 'public'
MEDIA = r"/works/[^'\"`\s?]+\.(?:webp|jpe?g|png|mp4|webm|mov)"


def film_size(path: pathlib.Path):
    """A film's picture size, from the track header (tkhd) of its first track that has one."""
    data = path.read_bytes()

    def boxes(start, end):
        i = start
        while i + 8 <= end:
            size, kind = struct.unpack('>I4s', data[i:i + 8]); head = 8
            if size == 1: size = struct.unpack('>Q', data[i + 8:i + 16])[0]; head = 16
            elif size == 0: size = end - i
            yield kind, i + head, i + size
            i += size

    def find(start, end, path):
        for kind, a, b in boxes(start, end):
            if kind == path[0]:
                if len(path) == 1: yield a, b
                else: yield from find(a, b, path[1:])

    for a, _ in find(0, len(data), [b'moov', b'trak', b'tkhd']):
        at = a + (88 if data[a] == 1 else 76)          # width and height follow the 3×3 matrix
        w, h = (v / 65536 for v in struct.unpack('>II', data[at:at + 8]))
        if w and h:
            m = struct.unpack('>9i', data[at - 36:at])
            return (h, w) if m[0] == 0 and m[1] != 0 else (w, h)   # turned a quarter
    return None


names = set()
for f in ('constants.ts', 'components/WorkBands.tsx'):
    names.update(re.findall(MEDIA, (ROOT / f).read_text(encoding='utf-8'), re.I))

rows = []
for n in sorted(names):
    p = PUBLIC / n.lstrip('/')
    if not p.exists(): print('missing', n); continue
    if p.suffix.lower() in ('.mp4', '.webm', '.mov'): wh = film_size(p)
    else:
        with Image.open(p) as im: wh = im.size
    if not wh: print('no size', n); continue
    rows.append(f"  '{n}': {wh[0] / wh[1]:.4f},")

out = ROOT / 'components' / 'worksMedia.ts'
out.write_text(
    '// Width ÷ height of the pictures and films the Works part pages lay out, measured from the files.\n'
    '// Written by scripts/works_media.py: run it again after adding or changing a work.\n'
    'export const ASPECT: Record<string, number> = {\n' + '\n'.join(rows) + '\n};\n',
    encoding='utf-8')
print(len(rows), 'measured ->', out.relative_to(ROOT))
