# Ergänzt der Überschrift-Schrift (Bagel Fat One, SIL OFL 1.1) die Buchstaben ş Ş ğ Ğ İ.
# Aufruf: python3 schrift/tuerkisch.py   (braucht fonttools und brotli)
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen

f = TTFont('node_modules/@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2')
satz, cmap = f.getGlyphSet(), f.getBestCmap()

def punkt(pen, dx, dy):  # der Punkt vom i
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    r = DecomposingRecordingPen(satz); satz['i'].draw(r); t = TransformPen(pen, (1, 0, 0, 1, dx, dy))
    for name, args in r.value:
        getattr(t, name)(*args)
        if name in ('closePath', 'endPath'): return

def bogen(pen, x, y, b=150, h=170):  # rundes Breve, unten dick, Enden rund
    p = lambda a, c: (round(x + a), round(y + c))
    pen.moveTo(p(-b, h - 45))
    pen.qCurveTo(p(-b, h), p(-b + 45, h)); pen.qCurveTo(p(-b + 84, h), p(-b + 90, h - 40))
    pen.qCurveTo(p(-42, 96), p(0, 96)); pen.qCurveTo(p(42, 96), p(b - 90, h - 40))
    pen.qCurveTo(p(b - 84, h), p(b - 45, h)); pen.qCurveTo(p(b, h), p(b, h - 45))
    pen.qCurveTo(p(b - 8, 0), p(0, 0)); pen.qCurveTo(p(-b + 8, 0), p(-b, h - 45)); pen.closePath()

def neu(zeichen, basis, akzent):
    pen, name = TTGlyphPen(satz), 'uni%04X' % ord(zeichen)
    satz[cmap[ord(basis)]].draw(pen); akzent(pen)
    f['glyf'][name] = pen.glyph(); f['hmtx'][name] = f['hmtx'][cmap[ord(basis)]]
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[ord(zeichen)] = name

haken = lambda dx, dy: lambda pen: satz['cedilla'].draw(TransformPen(pen, (1, 0, 0, 1, dx, dy)))
neu('ş', 's', haken(24, 14)); neu('Ş', 'S', haken(76, 18))
neu('ğ', 'g', lambda p: bogen(p, 274, 565)); neu('Ğ', 'G', lambda p: bogen(p, 372, 780))
neu('İ', 'I', lambda p: punkt(p, 14, 232))
for t in ('GPOS', 'GSUB', 'GDEF'):
    if t in f: del f[t]
o = subset.Options(); o.flavor = 'woff2'; o.name_IDs = ['*']; o.notdef_outline = True
s = subset.Subsetter(o); s.populate(text='şŞğĞİ'); s.subset(f)
f.flavor = 'woff2'; f.save('schrift/titel-tuerkisch.woff2')
