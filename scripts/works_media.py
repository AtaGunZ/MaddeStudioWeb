"""Width to height, and a light still, of every picture and film the Works part pages lay out (components/WorkBands.tsx).

The bands set each work's pictures and films side by side at their own proportions, so the page needs those
proportions before anything has loaded. This reads every /works/... picture or film named in constants.ts and
components/WorkBands.tsx, measures it, and writes components/worksMedia.ts.

The bands show a film, or a moving picture, as a still of a few kilobytes until its work is the one in view, and
only then load the film or the moving picture itself. Stills sit in public/works/_still/ at the same path, as .webp.
This makes the stills of moving pictures itself (a frame 30% in). It cannot open films: their stills (a frame 30% in,
or 4 s in if sooner, at most 1280x720) were taken from the browser. A film without one shows its first frame instead.
Run it again after adding or changing a work:  python scripts/works_media.py
"""
import re, struct, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / 'public'
STILLS = PUBLIC / 'works' / '_still'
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

def make_still(im: Image.Image, out: pathlib.Path):
    """A moving picture's frame 30% in, at most 1280x720."""
    im.seek(int(im.n_frames * 0.3))
    f = im.convert('RGBA')
    if f.getextrema()[3][0] == 255: f = f.convert('RGB')
    f.thumbnail((1280, 720), Image.LANCZOS)
    out.parent.mkdir(parents=True, exist_ok=True)
    f.save(out, 'WEBP', quality=80, method=6)


rows, stills = [], []
for n in sorted(names):
    p = PUBLIC / n.lstrip('/')
    if not p.exists(): print('missing', n); continue
    still = STILLS / pathlib.Path(n.lstrip('/')).relative_to('works').with_suffix('.webp')
    if p.suffix.lower() in ('.mp4', '.webm', '.mov'): wh = film_size(p)
    else:
        with Image.open(p) as im:
            wh = im.size
            if getattr(im, 'n_frames', 1) > 1 and (not still.exists() or still.stat().st_mtime < p.stat().st_mtime):
                make_still(im, still)
    if not wh: print('no size', n); continue
    rows.append(f"  '{n}': {wh[0] / wh[1]:.4f},")
    if still.exists(): stills.append(f"  '{n}': '/{still.relative_to(PUBLIC).as_posix()}',")

out = ROOT / 'components' / 'worksMedia.ts'
out.write_text(
    '// Width ÷ height of the pictures and films the Works part pages lay out, measured from the files.\n'
    '// Written by scripts/works_media.py: run it again after adding or changing a work.\n'
    'export const ASPECT: Record<string, number> = {\n' + '\n'.join(rows) + '\n};\n\n'
    '// A light still of each film and moving picture, shown until its work is the one in view\n'
    'export const STILL: Record<string, string> = {\n' + '\n'.join(stills) + '\n};\n',
    encoding='utf-8')
print(len(rows), 'measured,', len(stills), 'stills ->', out.relative_to(ROOT))
