# Ton für die kurzen Reels: python3 video/januar/ton.py posts.json 01-01 ziel.wav   (posts.json aus tonplan.mjs)
import json, sys, wave
import numpy as np
P = json.load(open(sys.argv[1]))[sys.argv[2]]; R = 48000; L = P['lang']; N = int(L * R); T = np.arange(N) / R; z = np.random.default_rng(int(sys.argv[2].replace('-', ''))); aus = np.zeros((N, 2)); hall = np.zeros((N, 2))
def band(n, lo, hi, weich=0.35):
    F = np.fft.rfft(z.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / R) + 1e-6; x = np.fft.irfft(F * np.exp(-0.5 * (np.log2(f / np.sqrt(lo * hi)) / (np.log2(hi / lo) / 2 + weich)) ** 2), n); return x / np.abs(x).max()
def rein(x, t, v=1.0, pan=0.0, h=0.25):
    i = int(round(t * R)); a = max(0, -i); i = max(0, i); x = x[a:a + max(0, N - i)]; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * v * 1.41; aus[i:i + len(x)] += s; hall[i:i + len(x)] += s * h
def huell(n, k=2): return np.sin(np.pi * np.arange(n) / n) ** k
def ton(f, lang, ab=8, art=(1, .3, .1)):
    q = np.arange(int(lang * R)) / R; return sum(a * np.sin(2 * np.pi * f * (j + 1) * q) * np.exp(-q * ab * (1 + j * .7)) for j, a in enumerate(art)) * np.clip(q / 0.004, 0, 1) * np.clip((lang - q) / 0.05, 0, 1)
def m2f(m): return 146.83 * 2 ** (m / 12)
def saite(m, lang=2.4): return ton(m2f(m), lang, 2.2, (1, .35, .12))
def zupf(m): return ton(m2f(m), 0.7, 7, (1, .5, .25, .1))
def summ(lang, toene, nase=260, brust=110, oben=950):
    n = int(lang * R); t = np.arange(n) / R; f = np.interp(t / lang, np.linspace(0, 1, len(toene)), toene); f = np.convolve(np.pad(f, 2400, 'edge'), np.ones(4801) / 4801, 'valid')[:n] + f.mean() * 0.014 * np.sin(2 * np.pi * 5.1 * t); ph = 2 * np.pi * np.cumsum(f) / R; x = np.zeros(n)
    for j in range(1, 15): fk = f * j; x += (np.exp(-((fk - nase) / (nase * .65)) ** 2) + 0.55 * np.exp(-((fk - brust) / (brust * .8)) ** 2) + 0.16 * np.exp(-((fk - oben) / 300) ** 2)) * np.sin(ph * j + j * 0.6)
    h = np.clip(t / 0.1, 0, 1) * np.clip((lang - t) / min(0.4, lang * .4), 0, 1) ** 1.3; return (x * h + band(n, nase * .8, nase * 2.6) * 0.05 * h) / 1.6
# Draußen Wind, Atem, Grillen oder Vögel; drinnen Stille mit Uhr
drin = np.zeros(N)
for a, b, i in P['orte']:
    if i: drin = np.maximum(drin, np.clip((T - a + .03) / .06, 0, 1) * np.clip((b + .03 - T) / .06, 0, 1))
wind = band(N, 160, 600) * (0.65 + 0.35 * np.sin(2 * np.pi * T / 9)); aus += np.stack([wind, np.roll(wind, 900)], 1) * 0.034 * (1 - drin)[:, None]
PH = (T / 5.2) % 1; ein = np.clip(np.sin(np.pi * PH / 0.48), 0, 1) * (PH < 0.48); raus = np.sin(np.pi * np.clip((PH - 0.5) / 0.48, 0, 1)) ** 1.3; k = 0.13 if P.get('atem') else 0.045
aus += ((band(N, 260, 700) * ein * .6 + band(N, 130, 420) * raus) * (1 - drin))[:, None] * k
aus += (band(N, 90, 240) * drin)[:, None] * 0.018
if P.get('regen'):
    for c in (0, 1): aus[:, c] += band(N, 1400, 7000, 0.5) * 0.06 + band(N, 300, 1100) * 0.04
    for t in z.uniform(0, L, int(L * 11)): n = int(0.03 * R); q = np.arange(n) / R; rein(np.sin(2 * np.pi * z.uniform(900, 2600) * q * (1 + q * 9)) * np.exp(-q * 190), t, z.uniform(.006, .03), z.uniform(-.9, .9), .2)
elif not P.get('winter') and not P.get('morgen'):
    for p, f, tempo in ((-0.6, 4300, 1.31), (0.55, 4750, 1.73)): x = np.sin(2 * np.pi * f * T) * np.clip(np.sin(2 * np.pi * 27 * T), 0, 1) * (np.sin(2 * np.pi * T / tempo) > 0.35) * (1 - drin); aus += np.stack([x * (1 - p) / 2, x * (1 + p) / 2], 1) * 0.007
if P.get('morgen'):
    for t0 in np.arange(0.6, L, 2.3):
        f0 = z.uniform(2800, 3500); p = z.uniform(-.7, .7)
        for j in range(int(z.integers(3, 6))): n = int(.075 * R); q = np.arange(n) / R; rein(np.sin(2 * np.pi * (f0 * q + 5200 * (1 if j % 2 else -.6) * q * q)) * huell(n), t0 + j * .13, .015, p, .7)
# Geräusche
def klirr():
    n = int(1.1 * R); q = np.arange(n) / R; x = band(n, 2200, 9000) * np.exp(-q * 26) + .7 * band(n, 200, 700) * np.exp(-q * 45)
    for f in (2650, 3480, 4320, 5230, 6120): x += .16 * np.sin(2 * np.pi * f * q + f) * np.exp(-q * (11 + f / 900))
    return x / np.abs(x).max()
def ger(t, art, d=1.0):
    r = lambda s, lo, hi, v, k=2, p=0: rein(band(int(s * R), lo, hi) * huell(int(s * R), k), t, v, p, .2)
    if art == 'ping': rein(ton(1318, .5, 9), t, .11, .1, .4); rein(ton(1760, .7, 8), t + .11, .11, .1, .4)
    elif art == 'senden': rein(ton(880, .25, 16), t, .1, .1, .3); rein(ton(1318, .4, 12), t + .07, .1, .1, .3)
    elif art in ('tippen', 'loeschen'):
        q = t
        while q < t + d: n = int(.02 * R); rein(band(n, 1700, 5200) * np.exp(-np.arange(n) / R * 260), q, .07 if art == 'tippen' else .05, .15, .1); q += z.uniform(.045, .09) if art == 'tippen' else .045
    elif art == 'rascheln': r(.8, 1000, 4200, .06)
    elif art == 'pfote': r(1.8, 70, 260, .2, 1.5, .3); r(1.7, 900, 3600, .04, 2, .3)
    elif art == 'plumps': n = int(.35 * R); q = np.arange(n) / R; rein(np.sin(2 * np.pi * (95 * q - 60 * q * q)) * np.exp(-q * 14) + .4 * band(n, 300, 1800) * np.exp(-q * 22), t, .3, 0, .2)
    elif art == 'plopp': n = int(.13 * R); q = np.arange(n) / R; rein(np.sin(2 * np.pi * (300 * q + 2600 * q * q)) * np.exp(-q * 24), t, .2, 0, .3)
    elif art == 'stoff': r(.3, 500, 3200, .1, 1.4, .2); r(.12, 90, 300, .12, 1, .2)
    elif art == 'holz':
        for j, f in enumerate((410, 760, 1290)): rein(ton(f, .22, 34 + j * 9), t, .13 / (j + 1), -.1, .25)
        r(.25, 900, 3600, .04)
    elif art == 'klirr': rein(klirr(), t, .36, .1, .45)
    elif art == 'schieben': n = int(1.2 * R); q = np.arange(n) / n; rein(band(n, 700, 2600) * np.sin(np.pi * q) ** .6 * (.55 + .45 * np.sin(2 * np.pi * 9 * q)), t, .075, -.1, .2)
    elif art == 'tuerauf': r(.25, 120, 700, .16, 1.2); n = int(.12 * R); rein(band(n, 1500, 6000) * huell(n), t, .06); n = int(1.0 * R); q = np.arange(n) / R; rein((np.sin(2 * np.pi * 100 * q) + .4 * np.sin(2 * np.pi * 200 * q)) * huell(n, .5), t + .2, .03)
    elif art == 'tuerzu': n = int(.3 * R); q = np.arange(n) / R; rein(np.sin(2 * np.pi * 70 * q) * np.exp(-q * 18) + .5 * band(n, 150, 900) * np.exp(-q * 30), t, .34, 0, .3)
    elif art == 'strich': r(.3, 1500, 6000, .08, 1)
    elif art == 'papier': r(.26, 1200, 7000, .13, 1.2)
    elif art == 'wecker':
        for q in np.arange(t, t + d, .085): rein(ton(1980 if int(q * 12) % 2 else 1660, .12, 26, (1, .5, .4, .2)), q, .09, .1, .3)
    elif art == 'uhr':
        for q in np.arange(t + .1, t + d, .62): n = int(.03 * R); s = np.arange(n) / R; rein((np.sin(2 * np.pi * 2300 * s) + .6 * np.sin(2 * np.pi * 3700 * s)) * np.exp(-s * 260), q, .035, .4, .5)
    elif art == 'herz':
        q = t; ab = .62
        while q < t + d: n = int(.2 * R); s = np.arange(n) / R; x = np.sin(2 * np.pi * 62 * s) * np.exp(-s * 22); rein(x, q, .4, 0, .1); rein(x, q + .19, .28, 0, .1); q += ab; ab = max(.4, ab - .03)
    elif art == 'herzschnell':
        q = t
        while q < t + d: n = int(.18 * R); s = np.arange(n) / R; x = np.sin(2 * np.pi * 66 * s) * np.exp(-s * 24); rein(x, q, .42, 0, .1); rein(x, q + .134, .3, 0, .1); q += 1 / 2.1
    elif art in ('alarm', 'alarmleise', 'alarmaus'):   # weicher Zweiklang, kein schriller Ton
        n = int(d * R); q = np.arange(n) / R; f = np.where((q * 2.6) % 2 < 1, 587.3, 440.0); f = np.convolve(np.pad(f, 600, 'edge'), np.ones(1201) / 1201, 'valid')[:n]; ph = 2 * np.pi * np.cumsum(f) / R; x = (np.sin(ph) + .28 * np.sin(2 * ph) + .1 * np.sin(3 * ph)) * (.55 + .45 * np.abs(np.sin(np.pi * 2.6 * q)) ** .6)
        h = np.clip(q / .05, 0, 1) * np.clip((d - q) / (.9 if art == 'alarmaus' else .06), 0, 1); rein(x * h, t, .018 if art == 'alarmleise' else .05, 0, .5)
    elif art == 'fanfare':
        for j, m in enumerate((7, 7, 12, 16)): rein(ton(m2f(m + 12), .34, 7, (1, .6, .45, .3, .15)), t + (0, .14, .28, .42)[j], .075, -.2 + j * .13, .5)
        for j in range(6): n = int(.05 * R); rein(band(n, 3000, 9000) * np.exp(-np.arange(n) / R * 90), t + j * .21, .05, .2, .2)
    elif art == 'lachen':
        for p, g in ((-.5, 1), (.5, 1.22)):
            for j in range(5): f0 = 330 * g * (1.12 - j * .05); n = int(.1 * R); s = np.arange(n) / R; rein((np.sin(2 * np.pi * f0 * s) + .5 * np.sin(4 * np.pi * f0 * s) + .25 * np.sin(6 * np.pi * f0 * s)) * huell(n, 1.3), t + j * .15 + (.08 if p > 0 else 0), .035, p, .4)
    elif art == 'sturm':
        n = int(d * R); q = np.arange(n) / R; h = np.clip(q / .25, 0, 1); rein((band(n, 120, 520) * (.7 + .3 * np.sin(2 * np.pi * .7 * q)) * .9 + band(n, 1500, 6500) * .3) * h, t, .13, 0, .3); g = int(1.6 * R); s = np.arange(g) / R; rein(band(g, 40, 160) * np.exp(-s * 2.2) * np.clip(s / .05, 0, 1), t + .25, .3, .1, .4)
    elif art == 'grusel':
        for m in (-17, -11, -5, 1): rein(ton(m2f(m), 1.8, 1.8, (1, .5, .4, .3, .2)), t, .1, 0, .8)
    elif art in ('glanz', 'jubel'):
        for j, m in enumerate((12, 16, 19, 24) if art == 'glanz' else (7, 12, 16, 19, 24, 28)): rein(zupf(m), t + j * (.07 if art == 'glanz' else .085), .12, -.2 + j * .1, .7)
    else: raise SystemExit('unbekannt: ' + art)
for x in P['ton']: ger(*x)
# Echte Sätze aus stimmen/, sonst kleine Laute: Hund hell und hölzern, Katze tief und trocken. Er brummt.
import os
def satz(n):
    with wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stimmen', n + '.wav')) as f: return np.frombuffer(f.readframes(f.getnframes()), '<i2') / 32768
stimme = np.zeros((N, 2)); leiser = np.ones(N)
for s in P['text']:
    if s.get('stimme'):
        x = satz(s['stimme']); i = int(s['a'] * R); x = x[:max(0, N - i)]; p = {'H': .1, 'K': -.1}.get(s.get('wer', s['w']), 0) * (.3 if s.get('wer') else 1); stimme[i:i + len(x)] += np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], 1) * 1.41 * 1.9; hall[i:i + len(x)] += x[:, None] * .1
        leiser = np.minimum(leiser, 1 - .55 * np.clip((T - s['a'] + .25) / .25, 0, 1) * np.clip((s['a'] + len(x) / R + .3 - T) / .3, 0, 1))
    elif s['w'] == 'E': rein(summ(min(1.5, s['e'] - s['a'] - .3), [100, 96, 82] if not s.get('sinn') else [92, 88, 104, 96, 80]), s['a'], .27, .1, .35)
    elif s['w'] in 'HK':
        k = s['w'] == 'K'; w = s['en'].split(); t = s['a'] + .02; frage = s['en'].endswith('?'); leiter = (3, 0, 5, 3, 7, 0, 5, 2) if not k else (-9, -12, -7, -9, -5, -12)
        for i, o in enumerate(w):
            for j in range(max(1, round(len(o) / 3.4))): m = leiter[(i * 3 + j * 2 + len(o)) % len(leiter)] + (12 if not k else 9) + (4 if frage and i == len(w) - 1 else 0); x = ton(m2f(m), .11 if not k else .14, 20 if not k else 15, (1, .2, .3) if not k else (1, .55, .18, .1)); rein(x, t + j * .085, .15 if not k else .2, -.12 if not k else .12, .18)
            t += len(o) * .05 + .045 + (.22 if o[-1] in '.!?…,' else 0)
# Musik: Saiten, je nach Stimmung. Sie schweigt, solange er brummt und direkt vor den Pointen
STILL = [(s['a'] - .25, s['e'] - .4) for s in P['text'] if s['w'] == 'E'] + [(s['a'], s['e']) for s in P['text'] if s['w'] == 'T' and s['en'] == '…']
MUS = dict(heiter=([0, 7, 12, 16, 14, 7, 11, 14, 9, 16, 12, 16, 5, 12, 9, 7], [.3, .3, .3, .3], .075, zupf), trocken=([0, 7, 3, 7, -2, 5, 2, 5, -4, 3, 0, 3, -5, 2, -1, 2], [.45, .45, .45, .9], .075, zupf), ruhe=([0, 7, 14, 16, -3, 4, 12, 16, -7, 0, 9, 12, -5, 2, 11, 14], [.65, .65, .65, .65], .06, saite), warm=([0, 7, 12, 16, 19, 16, 12, 7, 5, 9, 12, 17, 16, 12, 7, 4], [.52, .52, .52, 1.04], .07, saite), still=None)
PLAN = P.get('musik') or [[0, P['stimmung']]]   # die Stimmung darf wechseln: [[ab, Name], …]
t, i = 0.03, 0
while t < L - .5:
    MU = MUS[[n for a, n in PLAN if a <= t + .05][-1]]
    if MU is None: t += .05; i = 0; continue
    if not any(a < t < b for a, b in STILL): rein(MU[3](MU[0][i % 16]), t, MU[2], -.25 + .5 * (i % 2), .7)
    t += MU[1][i % 4]; i += 1
n = int(1.6 * R); ir = np.stack([z.standard_normal(n), z.standard_normal(n)], 1) * (np.exp(-np.arange(n) / R * 4.6))[:, None]; M = 1 << int(np.ceil(np.log2(N + n)))
for c in (0, 1): aus[:, c] += np.fft.irfft(np.fft.rfft(hall[:, c], M) * np.fft.rfft(ir[:, c], M), M)[:N] * .013
aus = aus * leiser[:, None] + stimme
aus *= (np.clip(T / .02, 0, 1) * np.clip((L - T) / .35, 0, 1))[:, None]; aus = aus / np.abs(aus).max() * .9
with wave.open(sys.argv[3], 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes((aus * 32767).astype('<i2').tobytes())
