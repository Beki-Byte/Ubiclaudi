# Ton zu „Trost“: nur Wind, sein Atem und der Atem vom Hund. python3 video/trost/ton.py drehbuch.json ziel.wav
import json, sys, wave
import numpy as np
R = 48000; D = json.load(open(sys.argv[1])); L = D['laenge']; N = int(L * R); T = np.arange(N) / R; z = np.random.default_rng(8)
aus = np.zeros((N, 2)); PH = (T / D['atem']) % 1
def band(n, lo, hi, weich=0.35):
    F = np.fft.rfft(z.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / R) + 1e-6
    x = np.fft.irfft(F * np.exp(-0.5 * (np.log2(f / np.sqrt(lo * hi)) / (np.log2(hi / lo) / 2 + weich)) ** 2), n); return x / np.abs(x).max()
def kurve(*p): return np.interp(T, *zip(*p))
wind = band(N, 160, 700) * (0.65 + 0.35 * np.sin(2 * np.pi * T / 7.3)); aus += np.stack([wind, np.roll(wind, 1300)], 1) * 0.07
for c in (0, 1): aus[:, c] += band(N, 2400, 7000) * 0.012 * (0.6 + 0.4 * np.sin(2 * np.pi * T / 5.1 + c))          # Gras
ein = np.clip(np.sin(np.pi * PH / 0.46), 0, 1) * (PH < 0.46); raus = np.sin(np.pi * np.clip((PH - 0.5) / 0.46, 0, 1)) ** 1.3   # im selben Takt wie das Bild
nah = kurve((0, 1), (4, 0.8), (8, 0.5), (11, 0.4), (L, 0.4))
aus += ((band(N, 260, 700) * ein * 0.10 + band(N, 130, 420) * raus * 0.2) * nah)[:, None]
hund = kurve((0, 0), (4, 0.1), (5.5, 1), (7.9, 1), (8.2, 0.7), (11, 0.7), (11.2, 0.1), (L, 0.1)); aus += ((band(N, 900, 2400) * ein * 0.03 + band(N, 700, 1900) * raus * 0.045) * hund)[:, None] * [1, 0.8]
for t, v in ((5.0, 0.05), (6.1, 0.035), (8.6, 0.04)):                                                                # er kuschelt sich zurecht
    n = int(0.7 * R); i = int(t * R); aus[i:i + n] += (band(n, 700, 3200) * np.sin(np.pi * np.arange(n) / n) ** 2 * v)[:, None]
for t0, f0, p in ((2.2, 3300, 0.7), (7.1, 2900, -0.7), (11.6, 3400, 0.5)):                                           # Vögel, weit weg
    for k in range(4): n = int(0.075 * R); q = np.arange(n) / R; i = int((t0 + k * 0.14) * R); x = np.sin(2 * np.pi * (f0 * q + 5200 * (1 if k % 2 else -0.6) * q * q)) * np.sin(np.pi * q * R / n) ** 2 * 0.011; aus[i:i + n] += np.stack([x * (1 - p), x * (1 + p)], 1)
aus *= (np.clip(T / 0.25, 0, 1) * np.clip((L - T) / 0.4, 0, 1))[:, None]; aus *= 0.34 / np.abs(aus).max()              # leise, damit der Song Platz hat
with wave.open(sys.argv[2], 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes((aus * 32767).astype('<i2').tobytes())
