# Ton zu Folge 2: python3 video/katze/ton.py stimmen.wav ziel.wav  (stimmen.wav: das ganze Gespräch, beginnt 0.5 s nach dem Bild)
import sys, wave
import numpy as np
R = 48000; L = 77.2; N = int(L * R); T = np.arange(N) / R; z = np.random.default_rng(8); aus = np.zeros((N, 2)); hall = np.zeros((N, 2))
ZIMMER = ((14.2, 19.25), (25.05, 29.85), (48.15, 51.05), (53.35, 57.3)); innen = np.zeros(N)
for a, b in ZIMMER: innen = np.maximum(innen, np.clip((T - a + 0.05) / 0.1, 0, 1) * np.clip((b + 0.05 - T) / 0.1, 0, 1))
def band(n, lo, hi, weich=0.35):
    F = np.fft.rfft(z.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / R) + 1e-6; x = np.fft.irfft(F * np.exp(-0.5 * (np.log2(f / np.sqrt(lo * hi)) / (np.log2(hi / lo) / 2 + weich)) ** 2), n); return x / np.abs(x).max()
def rein(x, t, v=1.0, pan=0.0, h=0.25):
    i = int(t * R); x = x[:max(0, N - i)]; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * v * 1.41; aus[i:i + len(x)] += s; hall[i:i + len(x)] += s * h
def saite(m, lang=2.4):
    n = int(lang * R); t = np.arange(n) / R; f = 146.83 * 2 ** (m / 12); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4) + 0.12 * np.sin(6.01 * np.pi * f * t) * np.exp(-t * 8)) * np.clip(t / 0.005, 0, 1) * np.clip((lang - t) / 0.2, 0, 1)
# Wiese: Wind, sein Atem, Grillen. Im Zimmer: fast nichts, eine Uhr.
wind = band(N, 160, 600) * (0.6 + 0.4 * np.sin(2 * np.pi * T / 11)); aus += np.stack([wind, np.roll(wind, 900)], 1) * 0.032 * (1 - innen)[:, None]
aus += (band(N, 200, 520) * np.clip(np.sin(2 * np.pi * T / 4.6), 0, 1) ** 1.6 * (1 - innen))[:, None] * 0.045
for p, f, tempo in ((-0.6, 4300, 1.31), (0.55, 4750, 1.73)):
    x = np.sin(2 * np.pi * f * T) * np.clip(np.sin(2 * np.pi * 27 * T), 0, 1) * (np.sin(2 * np.pi * T / tempo) > 0.35) * (1 - innen); aus += np.stack([x * (1 - p) / 2, x * (1 + p) / 2], 1) * 0.0085
for a, b in ZIMMER:
    schnell = a == 14.2
    t = a + 0.15
    while t < b - 0.05:                                                       # nachts läuft die Zeit am Ende davon
        n = int(0.03 * R); q = np.arange(n) / R; rein((np.sin(2 * np.pi * 2300 * q) + 0.6 * np.sin(2 * np.pi * 3700 * q)) * np.exp(-q * 260), t, 0.03, 0.4, 0.5); t += 0.62 if not schnell or t < 17.2 else 0.17
aus += (band(N, 90, 240) * innen)[:, None] * 0.02
# Die Tasse: schieben, kippen, unten ankommen
n = int(1.2 * R); q = np.arange(n) / n; rein(band(n, 700, 2600) * np.sin(np.pi * q) ** 0.6 * (0.55 + 0.45 * np.sin(2 * np.pi * 9 * q)), 48.92, 0.075, -0.1, 0.2)
n = int(1.1 * R); q = np.arange(n) / R; klirr = band(n, 2200, 9000) * np.exp(-q * 26) + 0.7 * band(n, 200, 700) * np.exp(-q * 45)
for f in (2650, 3480, 4320, 5230, 6120): klirr += 0.16 * np.sin(2 * np.pi * f * q + f) * np.exp(-q * (11 + f / 900))
rein(klirr / np.abs(klirr).max(), 50.71, 0.42, 0.1, 0.45)
for _ in range(9): m = int(0.16 * R); q = np.arange(m) / R; rein(np.sin(2 * np.pi * z.uniform(2600, 6200) * q) * np.exp(-q * 45), 50.78 + z.uniform(0, 0.42), z.uniform(0.02, 0.07), z.uniform(-0.4, 0.5), 0.5)
# Licht an, dann Schimpfen durch die Decke: nur Laute, keine Wörter, leise unter der Stimme
n = int(0.02 * R); rein(band(n, 1500, 5000) * np.exp(-np.arange(n) / R * 300), 53.42, 0.16, 0.3, 0.3); n = int(0.5 * R); rein(band(n, 300, 1400) * np.sin(np.pi * np.arange(n) / n) ** 2, 53.45, 0.06, 0.2, 0.2)
for t, f0, d in ((55.24, 260, 0.16), (55.42, 300, 0.2), (56.72, 285, 0.16), (56.9, 255, 0.2), (57.1, 215, 0.18)):
    n = int(d * R); q = np.arange(n) / R; f = f0 * (1 + 0.16 * np.sin(np.pi * q / d)); ph = 2 * np.pi * np.cumsum(f) / R; x = sum(np.exp(-((f0 * j - 520) / 330) ** 2) * np.sin(ph * j + j) for j in range(1, 7)); rein(x * np.sin(np.pi * q / d) ** 0.7, t, 0.05, 0.35, 0.5)
# Rascheln, wenn sich die beiden am Ende zusammenlegen
for t, d, v in ((72.3, 0.9, 0.05), (73.5, 0.7, 0.06)): n = int(d * R); rein(band(n, 1000, 4200) * np.sin(np.pi * np.arange(n) / n) ** 2, t, v, -0.2, 0.15)
# Saiten: trocken und etwas schief, in den wichtigen Pausen still
STILL = ((2.9, 4.2), (13.2, 14.3), (34.8, 36.5), (41.0, 45.6), (50.0, 53.6), (56.9, 62.6), (68.0, 73.7))
def melodie(noten, von, bis, schritt, v):
    t, i = von, 0
    while t < bis:
        if not any(a < t < b for a, b in STILL): rein(saite(noten[i % len(noten)]), t, v, -0.25 + 0.5 * (i % 2), 0.7)
        t += schritt[i % len(schritt)]; i += 1
melodie([0, 7, 3, 7, -2, 5, 2, 5, -4, 3, 0, 3, -5, 2, -1, 2], 0.1, 41, [0.6, 0.6, 0.6, 1.2], 0.06); melodie([0, 7, 3, 7, -4, 3, 0, 3], 45.6, 50.0, [0.6, 0.6, 0.6, 1.2], 0.06); melodie([3, 10, 7, 12, 0, 7, 3, 10], 62.7, 68, [0.6, 0.6, 0.6, 1.2], 0.055)
for m, d in ((-9, 0), (3, 0.02), (10, 0.18), (15, 0.36), (19, 0.54), (22, 0.72)): rein(saite(m, 3.4), 73.8 + d, 0.11, 0, 0.8)
for m, d in ((15, 0), (12, 0.6), (10, 1.2)): rein(saite(m, 2.2), 75.0 + d * 0.6, 0.06, 0.2, 0.8)
# Stimmen
with wave.open(sys.argv[1]) as f: assert f.getframerate() == R and f.getnchannels() == 1; y = np.frombuffer(f.readframes(f.getnframes()), '<i2') / 32768
h = np.convolve(np.abs(y), np.ones(4800) / 4800, 'same'); leise = np.ones(N); i = int(0.5 * R); k = min(len(y), N - i); leise[i:i + k] = 1 - 0.45 * np.clip(h[:k] / 0.05, 0, 1); aus *= leise[:, None]; rein(y / np.abs(y).max(), 0.5, 0.62, 0, 0.06)
n = int(1.6 * R); ir = np.stack([z.standard_normal(n), z.standard_normal(n)], 1) * (np.exp(-np.arange(n) / R * 4.6))[:, None]; M = 1 << int(np.ceil(np.log2(N + n)))
for c in (0, 1): aus[:, c] += np.fft.irfft(np.fft.rfft(hall[:, c], M) * np.fft.rfft(ir[:, c], M), M)[:N] * 0.013
aus *= (np.clip(T / 0.08, 0, 1) * np.clip((L - T) / 1.0, 0, 1))[:, None]; aus = aus / np.abs(aus).max() * 0.9
with wave.open(sys.argv[2], 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes((aus * 32767).astype('<i2').tobytes())
