# Ton fürs Silvester-Reel: python3 video/silvester/ton.py ziel.wav   Laute Party bis 4,0 s, dann ist es plötzlich ruhig.
import os, sys, json, tempfile
import numpy as np
hier = os.path.dirname(os.path.abspath(__file__)); quelle = open(os.path.join(hier, '../januar/ton.py')).read(); ziel = sys.argv[1]
kopf = quelle.split('# Draußen Wind')[0]; plan = tempfile.NamedTemporaryFile('w', suffix='.json', delete=False); json.dump({'12-31': {'lang': 13.2}}, plan); plan.close(); sys.argv = ['ton', plan.name, '12-31', ziel]; exec(kopf)
SCHNITT = 4.0; B = 60 / 124
def neu(): return np.zeros((N, 2)), np.zeros((N, 2))
def raum(h, lang, ab, v):
    n = int(lang * R); ir = np.stack([z.standard_normal(n), z.standard_normal(n)], 1) * np.exp(-np.arange(n) / R * ab)[:, None]; M = 1 << int(np.ceil(np.log2(N + n))); return np.stack([np.fft.irfft(np.fft.rfft(h[:, c], M) * np.fft.rfft(ir[:, c], M), M)[:N] for c in (0, 1)], 1) * v
# --- Party
aus, hall = neu(); t = 0.0; i = 0
def kick(): n = int(.3 * R); q = np.arange(n) / R; return np.sin(2 * np.pi * (48 * q + 95 * (1 - np.exp(-q * 32)) / 32)) * np.exp(-q * 11) + .25 * band(n, 1500, 5000) * np.exp(-q * 300)
def klatsch(): n = int(.2 * R); q = np.arange(n) / R; return band(n, 900, 4200) * (np.exp(-q * 32) + .6 * np.exp(-((q - .014) * 420) ** 2))
def saege(f, l, ab): q = np.arange(int(l * R)) / R; return sum(np.sin(2 * np.pi * f * d * j * q) / j for d in (.996, 1.004) for j in range(1, 9)) * np.exp(-q * ab) * np.clip(q / .005, 0, 1) * np.clip((l - q) / .03, 0, 1) * .5
AKK = [[0, 4, 7, 12], [-3, 0, 4, 9], [5, 9, 12, 17], [7, 11, 14, 19]]; MEL = [12, None, 16, 19, None, 16, 12, 16, 21, None, 19, 16, None, 12, 14, 16, 17, 21, None, 24, 21, None, 17, 21, 23, None, 26, 23, 19, None, 23, 26]
while t < SCHNITT + .4:
    s = i % 4; takt8 = i // 2
    if s == 0: rein(kick(), t, .62, 0, .04)
    if i % 8 == 4: rein(klatsch(), t, .3, 0, .3)
    n = int(.05 * R); rein(band(n, 6000, 12000) * np.exp(-np.arange(n) / R * (110 if s != 2 else 45)), t, .07 if s != 2 else .12, .25, .1)
    a = AKK[(i // 8) % 4]
    if s != 0: rein(saege(m2f(a[0] - 24), .13, 9), t, .2, 0, .03)
    if s == 2:
        for j, m in enumerate(a[1:]): rein(saege(m2f(m), .2, 9), t, .06, -.4 + j * .4, .35)
    if i % 2 == 0 and MEL[takt8 % 32] is not None: rein(ton(m2f(MEL[takt8 % 32]), .3, 9, (1, .4, .3, .12)), t, .17, .1, .4)
    t += B / 4; i += 1
stim = band(N, 350, 1500) * (.7 + .3 * np.sin(2 * np.pi * T / 1.9)); aus += np.stack([stim, np.roll(stim, 5000)], 1) * .035
for t0, p in ((.25, -.6), (1.5, .6), (3.3, -.3)):   # juchzen
    n = int(.5 * R); q = np.arange(n) / R; f = 620 + 480 * np.sin(np.pi * np.clip(q / .5, 0, 1)); x = sum(np.sin(2 * np.pi * np.cumsum(f * k) / R) / k for k in (1, 2, 3)) * huell(n, .8); rein(x, t0, .035, p, .7)
n = int(1.0 * R); q = np.arange(n) / R; f = 255 + 45 * np.clip(q / .12, 0, 1) + 7 * np.sin(2 * np.pi * 23 * q); ph = 2 * np.pi * np.cumsum(f) / R; x = sum(np.sin(ph * k) / k ** .6 for k in range(1, 13)) * np.clip(q / .02, 0, 1) * np.clip((1.0 - q) / .1, 0, 1); rein(x / np.abs(x).max(), 2.1, .19, .15, .25)   # Tröte
party = aus + raum(hall, .9, 7, .012); zu = np.clip((SCHNITT - T) / .012, 0, 1); drin = party * zu[:, None]
# --- Balkon: die Party ist weg. Schnee, Feuerwerk weit weg, dann leise Saiten
aus, hall = neu(); ab = np.clip((T - SCHNITT) / .25, 0, 1); wind = band(N, 140, 480) * (.7 + .3 * np.sin(2 * np.pi * T / 7)); aus += np.stack([wind, np.roll(wind, 1300)], 1) * .02 * ab[:, None]
FW = [(4.35, -.2), (5.25, .5), (6.05, -.5), (6.6, .1), (7.5, .6), (8.2, -.3), (8.95, .2), (9.7, -.2), (10.35, .4), (11.1, -.4), (11.8, .2), (12.4, 0)]
for a, p in FW:
    t0 = a + .16; n = int(1.1 * R); q = np.arange(n) / R; x = band(n, 45, 170) * np.exp(-q * 5.5) * np.clip(q / .008, 0, 1) + .22 * band(n, 200, 900) * np.exp(-q * 13); rein(x, t0, .2 if a < 8.6 else .13, p, 1.4)
    for k in range(26 if a not in (6.6, 10.35) else 60): m = int(.012 * R); rein(band(m, 1800, 6500) * np.exp(-np.arange(m) / R * 420), t0 + .35 + z.uniform(0, 1.2 if a not in (6.6, 10.35) else 2.0), z.uniform(.006, .022) * (1 if a < 8.6 else .6), p + z.uniform(-.3, .3), .8)
LIED = [(5.0, 0, 3), (5.0, 12, 3), (5.52, 7, 3), (6.04, 16, 3), (6.56, 14, 3), (7.08, -3, 3), (7.08, 12, 3), (7.6, 4, 3), (8.12, 9, 3), (8.64, 12, 3), (9.16, 5, 3), (9.16, 21, 3), (9.68, 9, 3), (10.2, 19, 3), (10.72, 16, 3), (11.24, 7, 3), (11.24, 17, 3), (11.76, 11, 3), (12.28, 0, 3), (12.28, 12, 3), (12.34, 16, 3), (12.4, 19, 3), (12.46, 24, 3)]
for t0, m, l in LIED: rein(saite(m, min(l, L - t0)), t0, .085 if m < 6 else .075, (m % 5 - 2) * .12, .9)
n = int(.42 * R); q = np.arange(n) / R; rein(band(n, 700, 2600) * huell(n, 1.2) * (.6 + .4 * np.sin(2 * np.pi * 19 * q)), 10.95, .035, 0, .1)   # ein Schluck
rein(summ(.7, [165, 178, 160], 420, 200, 1100), 12.1, .07, 0, .2)   # zufrieden
ruhig = aus + raum(hall, 2.4, 2.6, .010)
drin = drin / np.sqrt((drin[:int(SCHNITT * R)] ** 2).mean()) * .15; i0 = int(4.3 * R); ruhig = ruhig / np.sqrt((ruhig[i0:] ** 2).mean()) * .078
mix = np.tanh((drin + ruhig) * 1.05); mix *= (np.clip(T / .01, 0, 1) * np.clip((L - T) / .5, 0, 1))[:, None]; mix = mix / max(1, np.abs(mix).max() / .92)
with wave.open(ziel, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes((mix * 32767).astype('<i2').tobytes())
