# Ton zu Folge 1: python3 video/streuner/ton.py drehbuch.json stimmenordner ziel.wav
import json, sys, wave
import numpy as np
R = 48000; D = json.load(open(sys.argv[1])); L = D['laenge']; N = int(L * R); T = np.arange(N) / R; z = np.random.default_rng(5)
aus = np.zeros((N, 2)); hall = np.zeros((N, 2)); RB = D['regenBis']
def band(n, lo, hi, weich=0.35):
    F = np.fft.rfft(z.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / R) + 1e-6
    x = np.fft.irfft(F * np.exp(-0.5 * (np.log2(f / np.sqrt(lo * hi)) / (np.log2(hi / lo) / 2 + weich)) ** 2), n); return x / np.abs(x).max()
def rein(x, t, v=1.0, pan=0.0, h=0.25):
    i = int(t * R); x = x[:max(0, N - i)]; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * v * 1.41; aus[i:i + len(x)] += s; hall[i:i + len(x)] += s * h
def kurve(*p): return np.interp(T, *zip(*p))
def summ(lang, toene, nase, brust, oben, k=15, hauch=0.05):   # geschlossener Mund, Tonhöhe folgt den Stützpunkten
    n = int(lang * R); t = np.arange(n) / R; f = np.interp(t / lang, np.linspace(0, 1, len(toene)), toene); f = np.convolve(np.pad(f, 2400, 'edge'), np.ones(4801) / 4801, 'valid')[:n] + f.mean() * 0.014 * np.sin(2 * np.pi * 5.1 * t); ph = 2 * np.pi * np.cumsum(f) / R; x = np.zeros(n)
    for j in range(1, k): fk = f * j; x += (np.exp(-((fk - nase) / (nase * .65)) ** 2) + 0.55 * np.exp(-((fk - brust) / (brust * .8)) ** 2) + 0.16 * np.exp(-((fk - oben) / 300) ** 2)) * np.sin(ph * j + j * 0.6)
    h = np.clip(t / 0.1, 0, 1) * np.clip((lang - t) / min(0.4, lang * .4), 0, 1) ** 1.3; return (x * h + band(n, nase * .8, nase * 2.6) * hauch * h) / 1.6
def saite(m, lang=2.8):
    n = int(lang * R); t = np.arange(n) / R; f = 146.83 * 2 ** (m / 12); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.8) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3.4) + 0.12 * np.sin(6.01 * np.pi * f * t) * np.exp(-t * 7)) * np.clip(t / 0.006, 0, 1) * np.clip((lang - t) / 0.2, 0, 1)
# Regen, der aufhört; Wind; sein Atem
regen = kurve((0, 1), (4.6, 1), (4.7, 0.8), (26.3, 0.8), (26.5, 0.62), (RB, 0.62), (RB + 4.2, 0), (L, 0))
for s in D['text']:   # der Regen macht Platz, wenn der Hund spricht
    if s['wer'] == 'hund': regen = regen * (1 - 0.5 * np.clip((T - s['von'] + 0.35) / 0.3, 0, 1) * np.clip((s['von'] + s['lang'] + 0.5 - T) / 0.4, 0, 1))
for c in (0, 1): aus[:, c] += (band(N, 1400, 7000, 0.5) * 0.085 + band(N, 300, 1100) * 0.05) * regen
for t in np.sort(z.uniform(0, RB + 5, 620)):
    if z.random() < np.interp(t, [0, RB, RB + 5], [1, 1, 0]): n = int(z.uniform(0.012, 0.035) * R); f = z.uniform(900, 2600); q = np.arange(n) / R; rein(np.sin(2 * np.pi * f * q * (1 + q * 9)) * np.exp(-q * 190), t, z.uniform(0.008, 0.035), z.uniform(-0.9, 0.9), 0.2)
wind = band(N, 160, 600) * (0.6 + 0.4 * np.sin(2 * np.pi * T / 11)); aus += np.stack([wind, np.roll(wind, 900)], 1) * 0.035
aus += (band(N, 200, 560) * np.clip(np.sin(2 * np.pi * T / 6.2), 0, 1) ** 1.6 * kurve((0, .5), (4.6, .6), (26, .9), (L, 1)))[:, None] * 0.055
# Pfoten im Gras, seine große Pfote, Hinlegen
for a, b, v in ((0, 4.6, 0.05), (43.6, 46.5, 0.05)):
    for t in np.arange(a, b, np.pi / 11.5): n = int(0.09 * R); rein(band(n, 1200, 5200) * np.sin(np.pi * np.arange(n) / n) ** 2, t, v * z.uniform(.7, 1.1), -0.3, 0.1)
n = int(2.2 * R); rein(band(n, 70, 260) * np.sin(np.pi * np.arange(n) / n) ** 1.5, 42.0, 0.2, 0.3, 0.2); n = int(2 * R); rein(band(n, 900, 3600) * np.sin(np.pi * np.arange(n) / n) ** 2, 42.1, 0.045, 0.3, 0.2)
n = int(0.5 * R); rein(band(n, 500, 2400) * np.sin(np.pi * np.arange(n) / n) ** 2, 47.2, 0.07, 0, 0.2)
# Vögel nach dem Regen
for t0, f0, p in ((47.6, 3300, 0.6), (50.0, 2900, -0.6), (52.9, 3500, 0.4), (55.2, 3000, -0.5), (58.2, 3300, 0.6)):
    for k in range(int(z.integers(3, 6))): n = int(0.075 * R); q = np.arange(n) / R; rein(np.sin(2 * np.pi * (f0 * q + 5200 * (1 if k % 2 else -0.6) * q * q)) * np.sin(np.pi * q * R / n) ** 2, t0 + k * 0.13, 0.016, p, 0.7)
# Saiten: erst wenige und traurig, in den Pausen still, nach dem Regen hell
def melodie(noten, von, bis, schritt, v):
    t, i = von, 0
    while t < bis:
        if not any(a < t < b for a, b in ((8.9, 12.6), (24.7, 26.9), (29, 30.1), (37.4, 39.6))): rein(saite(noten[i % len(noten)]), t, v, -0.25 + 0.5 * (i % 2), 0.8)
        t += schritt[i % len(schritt)]; i += 1
melodie([0, 7, 12, 15, 14, 10, 7, 3, -4, 3, 8, 12, 10, 7, 3, 2], 0.3, 29, [0.8, 0.8, 1.2, 1.6], 0.085)
melodie([-4, 3, 8, 12, -2, 5, 10, 14], 30.2, 41, [0.8, 0.8, 1.2, 1.6], 0.085)
melodie([0, 7, 12, 16, 19, 16, 12, 7, 5, 9, 12, 17, 16, 12, 7, 4], 42.4, D['ende'] - 0.6, [0.52, 0.52, 0.78, 1.04], 0.1)
for m, d in ((-12, 0), (0, 0.02), (7, 0.18), (12, 0.36), (16, 0.54), (19, 0.72)): rein(saite(m, 3.3), D['ende'] + d, 0.11, 0, 0.8)
# Stimmen
for s in D['text']:
    d = s['bis'] - s['von']
    if s['wer'] == 'er':
        t = dict(frage=[88, 84, 92, 128]).get(s['ton']) or ([96, 106, 98, 90, 80] if d > 3 and s['von'] < 33 else [92, 88, 108, 102, 94, 78] if d > 3 else [84, 92, 84, 76] if s['von'] > 55 else [100, 96, 82]); rein(summ(d - 0.35, t, 260, 110, 950), s['von'], 0.34, 0.1, 0.35)
    elif s['stimme'] == 'hm': rein(summ(0.5, [330, 300, 340, 470], 420, 330, 1300, 7, 0.03), s['von'], 0.24, -0.1, 0.2)
    else:
        with wave.open(f"{sys.argv[2]}/{s['stimme']}.wav") as f: y = np.frombuffer(f.readframes(f.getnframes()), '<i2') / 32768; r0 = f.getframerate()
        y = np.interp(np.arange(int(len(y) * R / r0)) * r0 / R, np.arange(len(y)), y); F = np.fft.rfft(y); fr = np.fft.rfftfreq(len(y), 1 / R); y = np.fft.irfft(F * np.clip((fr - 90) / 90, 0, 1), len(y)); rein(y / np.abs(y).max(), s['von'], 0.5, -0.06, 0.16)
n = int(1.8 * R); ir = np.stack([z.standard_normal(n), z.standard_normal(n)], 1) * (np.exp(-np.arange(n) / R * 4.2))[:, None]; M = 1 << int(np.ceil(np.log2(N + n)))
for c in (0, 1): aus[:, c] += np.fft.irfft(np.fft.rfft(hall[:, c], M) * np.fft.rfft(ir[:, c], M), M)[:N] * 0.016
aus *= (np.clip(T / 0.12, 0, 1) * np.clip((L - T) / 1.1, 0, 1))[:, None]; aus = np.tanh(aus * 0.92 / np.abs(aus).max() * 1.5) / np.tanh(1.38) * 0.88
with wave.open(sys.argv[3], 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes((aus * 32767).astype('<i2').tobytes())
