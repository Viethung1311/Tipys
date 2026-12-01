"""Generate optional lossless WebP copies; keep every source PNG and verify decoded RGBA."""
from pathlib import Path
import hashlib, json, sys
sys.path.insert(0, str(Path('.tools/image-codec').resolve()))
from PIL import Image
root = Path('public/guard-art')
report = []
for stem in ['space_01', 'space_02', 'space_03', 'space_04', 'shield', 'meteor', 'bolt']:
    source = root / (stem + '.png')
    target = root / (stem + '.webp')
    with Image.open(source) as image:
        rgba = image.convert('RGBA')
        options = {'lossless': True, 'exact': True, 'method': 6}
        if image.info.get('icc_profile'):
            options['icc_profile'] = image.info['icc_profile']
        rgba.save(target, 'WEBP', **options)
        with Image.open(target) as decoded:
            assert decoded.size == rgba.size and decoded.convert('RGBA').tobytes() == rgba.tobytes(), stem
        assert target.stat().st_size < source.stat().st_size, stem
        report.append({'source': '/' + source.relative_to('public').as_posix(), 'optimized': '/' + target.relative_to('public').as_posix(), 'sourceBytes': source.stat().st_size, 'optimizedBytes': target.stat().st_size, 'width': rgba.width, 'height': rgba.height, 'rgbaSha256': hashlib.sha256(rgba.tobytes()).hexdigest(), 'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(), 'optimizedSha256': hashlib.sha256(target.read_bytes()).hexdigest()})
source = root / 'ship.png'
target = root / 'ship-intro.webp'
with Image.open(source) as image:
    thumbnail = image.convert('RGBA')
    thumbnail.thumbnail((400, 400), Image.Resampling.LANCZOS)
    thumbnail.save(target, 'WEBP', lossless=True, exact=True, method=6)
    with Image.open(target) as decoded:
        assert decoded.convert('RGBA').tobytes() == thumbnail.tobytes()
    intro = {'source': '/guard-art/ship.png', 'optimized': '/guard-art/ship-intro.webp', 'sourceBytes': source.stat().st_size, 'optimizedBytes': target.stat().st_size, 'width': thumbnail.width, 'height': thumbnail.height, 'purpose': '200 CSS px intro illustration at 2x; gameplay frames unchanged'}
Path('public/guard-art/optimized-manifest.json').write_text(json.dumps({'encoding': 'Seven same-size lossless/exact copies and one 2x intro thumbnail; originals retained', 'files': report, 'intro': intro}, indent=2), encoding='utf-8')
print(json.dumps({'files': len(report), 'before': sum(x['sourceBytes'] for x in report), 'after': sum(x['optimizedBytes'] for x in report), 'identicalRgba': True}))
