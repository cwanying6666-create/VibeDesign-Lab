"""Run manually with fonttools[woff] and brotli installed; CI uses committed WOFF2 files."""
from pathlib import Path
from fontTools import subset

root = Path(__file__).resolve().parents[1]
characters = set(chr(i) for i in range(32, 127))
for source in (root / 'src').rglob('*'):
    if source.suffix in {'.ts', '.tsx', '.json'}:
        characters.update(source.read_text())
fonts = [
    ('SourceHanSansCN-VF.woff2', 'SourceHanSansCN-core.woff2', ''.join(characters)),
    ('SmileySans.woff2', 'SmileySans-brand.woff2', '浪味设计所'),
    ('Inter.ttf', 'Inter-latin.woff2', ''.join(chr(i) for i in range(32, 591)) + '—–→←↗×·’“”…'),
]
for original, target, text in fonts:
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['*']
    font = subset.load_font(str(root / 'public/fonts' / original), options)
    builder = subset.Subsetter(options=options)
    builder.populate(text=text)
    builder.subset(font)
    subset.save_font(font, str(root / 'public/fonts' / target), options)
