"""Create web delivery variants; keep the original photographs and fonts intact."""
from pathlib import Path
import json
from PIL import Image, ImageOps
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter

root = Path(__file__).resolve().parents[1] / 'dist'
gallery = root / 'assets/field-notes'
output = gallery / 'optimized'
output.mkdir(exist_ok=True)
manifest = {}
for source in sorted(gallery.iterdir()):
    if source.suffix.lower() not in {'.jpeg', '.jpg', '.webp'} or 'poster' in source.stem:
        continue
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert('RGB')
        width, height = image.size
        variants = []
        for target in [480, 960]:
            size = min(target, width)
            destination = output / f'{source.stem}-{size}.webp'
            if not destination.exists() or destination.stat().st_mtime < source.stat().st_mtime:
                resized = image.resize((size, round(height * size / width)), Image.Resampling.LANCZOS)
                resized.save(destination, 'WEBP', quality=82, method=6)
            variants.append([destination.relative_to(gallery).as_posix(), size])
        manifest[source.name] = {'width': width, 'height': height, 'variants': variants}
(root / 'media-manifest.js').write_text('export const mediaManifest=' + json.dumps(manifest, separators=(',', ':')) + ';\n', encoding='utf-8')

for name in ['sap-studio-cover-v1', 'excel-studio-cover-v1', 'lihatech-homepage', 'inspection-hub', 'gst-invoice', 'parts-monitoring-visual']:
    source = root / f'assets/projects/{name}.png'
    destination = source.with_suffix('.webp')
    if not destination.exists() or destination.stat().st_mtime < source.stat().st_mtime:
        with Image.open(source) as image:
            image.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
            image.save(destination, 'WEBP', quality=86, method=6)

source = root / 'assets/shahid-white-hoodie-cutout-v2.png'
destination = source.with_suffix('.webp')
if not destination.exists() or destination.stat().st_mtime < source.stat().st_mtime:
    with Image.open(source) as image:
        image.thumbnail((1000, 1500), Image.Resampling.LANCZOS)
        image.save(destination, 'WEBP', quality=88, method=6)

for name in ['TikTokSans', 'GeistMono[wght]']:
    source = root / f'haoqi-study/assets/{name}.ttf'
    destination = source.with_suffix('.woff2')
    if not destination.exists() or destination.stat().st_mtime < Path(__file__).stat().st_mtime:
        font = TTFont(source)
        subsetter = Subsetter()
        subsetter.populate(unicodes=list(range(0x20, 0x100)) + list(range(0x2000, 0x2070)) + list(range(0x2190, 0x2200)) + [0x20ac, 0x2122])
        subsetter.subset(font)
        font.flavor = 'woff2'
        font.save(destination)
print(f'Prepared responsive variants for {len(manifest)} photos, project covers, portrait and WOFF2 fonts.')
