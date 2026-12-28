# Berechnet den Ton zum Drehbuch: python3 video/ton.py drehbuch.json ziel.wav
import json, sys, wave
import numpy as np
R = 48000; D = json.load(open(sys.argv[1])); N = int(D['laenge'] * R); T = np.arange(N) / R; z = np.random.default_rng(7)
aus = np.zeros((N, 2)); hall = np.zeros((N, 2))
def band(n, lo, hi, weich=0.35):
    F = np.fft.rfft(z.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / R) + 1e-6
    x = np.fft.irfft(F * np.exp(-0.5 * (np.log2(f / np.sqrt(lo * hi)) / (np.log2(hi / lo) / 2 + weich)) ** 2), n); return x / np.abs(x).max()
def rein(x, t, v=1.0, pan=0.0, h=0.25):
    i = int(t * R); x = x[:max(0, N - i)]; s = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * v * 1.41; aus[i:i + len(x)] += s; hall[i:i + len(x)] += s * h
def kurve(p): return np.interp(T, *zip(*p))
def hm(lang=0.85, von=104, bis=82, v=0.5):
    n = int(lang * R); t = np.arange(n) / R; f = von + (bis - von) * (t / lang) ** 1.3 + 1.6 * np.sin(2 * np.pi * 5.2 * t); ph = 2 * np.pi * np.cumsum(f) / R; x = np.zeros(n)
    for k in range(1, 15):   # geschlossener Mund: Nase bei 260 Hz, etwas Brust, wenig darüber
        fk = f * k; a = np.exp(-((fk - 260) / 170) ** 2) + 0.55 * np.exp(-((fk - 110) / 90) ** 2) + 0.16 * np.exp(-((fk - 950) / 300) ** 2); x += a * np.sin(ph * k + k * 0.6)
    huell = np.clip(t / 0.09, 0, 1) * np.clip((lang - t) / 0.35, 0, 1) ** 1.4; return (x * huell + band(n, 200, 700) * 0.05 * huell) / 1.6 * v
def silbe(f0, form, lang=0.085):
    n = int(lang * R); t = np.arange(n) / R; f = f0 * (1 + 0.05 * np.sin(np.pi * t / lang)); ph = 2 * np.pi * np.cumsum(f) / R
    x = sum(np.exp(-((f0 * k - form) / 330) ** 2) * np.sin(ph * k) + 0.25 / k ** 2 * np.sin(ph * k) for k in range(1, 9)); return x * np.sin(np.pi * np.clip(t / lang, 0, 1)) ** 0.7
def saite(m, lang=2.6):
    n = int(lang * R); t = np.arange(n) / R; f = 146.83 * 2 ** (m / 12); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.9) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3.4) + 0.12 * np.sin(6.01 * np.pi * f * t) * np.exp(-t * 7)) * np.clip(t / 0.006, 0, 1)
# Umgebung
wind = band(N, 180, 700) * (0.6 + 0.4 * np.sin(2 * np.pi * T / 11)); aus += np.stack([wind, np.roll(wind, 900)], 1) * 0.045
atem = band(N, 220, 620) * np.clip(np.sin(2 * np.pi * T / 6.2), 0, 1) ** 1.6; aus += atem[:, None] * 0.05
nacht = kurve([(0, 0), (20.7, 0), (20.9, 0.55), (33.8, 0.55), (34.0, 1), (D['laenge'], 1)])
for a, p in ((4100, -0.5), (4550, 0.55)): g = np.clip(np.sin(2 * np.pi * T * (1.35 if p < 0 else 1.1)), 0, 1) ** 2 * np.clip(np.sin(2 * np.pi * T * 24), 0, 1); x = np.sin(2 * np.pi * a * T) * g * nacht * 0.011; aus += np.stack([x * (1 - p), x * (1 + p)], 1)
glut = band(N, 90, 400); aus += (glut * nacht * 0.04)[:, None]
for t in np.sort(z.uniform(20.9, D['laenge'] - 0.2, 150)): n = int(z.uniform(0.004, 0.02) * R); rein(band(n, 900, 4200) * np.linspace(1, 0, n) ** 2, t, z.uniform(0.03, 0.14), 0.35, 0.1)
# Ein paar Saiten, mit einer Pause vor dem großen Hm
M = [0, 7, 12, 16, 14, 9, 7, 4, 0, 9, 12, 19, 16, 12, 7, 9]; t = 0.4; i = 0
while t < D['laenge'] - 2.4:
    if not 15.6 < t < 20.9: rein(saite(M[i % 16] + (0 if t < 33.9 else -5 if i % 5 == 0 else 0)), t, 0.1, -0.2 + 0.4 * (i % 2), 0.7)
    if i % 4 == 0 and not 15.6 < t < 20.9: rein(saite([0, -3, -5, 0][i // 4 % 4] - 0, 3.4), t, 0.07, 0, 0.6)
    t += [0.62, 0.62, 0.93, 1.24][i % 4]; i += 1
for m, d in ((0, 0), (7, 0.16), (12, 0.32), (16, 0.48)): rein(saite(m, 4), D['ende'] + d, 0.12, 0, 0.8)
# Stimmen
for s in D['text']:
    if s['wer'] == 'er': rein(hm(1.1, 92, 138, 0.3) if '!' in s['en'] else hm(1.0 if s['von'] > 40 else 0.85, v=0.19 if s['von'] > 40 else 0.23), s['von'], 1, -0.1, 0.35); continue
    w = s['en'].split()
    for k, x in enumerate(w):
        frage = s['en'].endswith('?') and k == len(w) - 1
        for j in range(max(1, min(2, len(x) // 3))): rein(silbe(z.uniform(300, 345) * (1.18 if frage else 1), z.choice([520, 720, 900, 1150])), s['von'] + 0.05 + k * 0.19 + j * 0.095, 0.17, 0.12, 0.2)
# Hall und Ausgabe
n = int(1.8 * R); ir = np.stack([z.standard_normal(n), z.standard_normal(n)], 1) * (np.exp(-np.arange(n) / R * 4.2))[:, None]; L = 1 << int(np.ceil(np.log2(N + n)))
for c in (0, 1): aus[:, c] += np.fft.irfft(np.fft.rfft(hall[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:N] * 0.018
aus *= (np.clip(T / 0.15, 0, 1) * np.clip((D['laenge'] - T) / 1.2, 0, 1))[:, None]; aus = np.tanh(aus * 0.92 / np.abs(aus).max() * 1.5) / np.tanh(1.38) * 0.88
with wave.open(sys.argv[2], 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes((aus * 32767).astype('<i2').tobytes())
