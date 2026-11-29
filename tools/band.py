"""Render a pep-band arrangement of a melody to WAV (everything synthesized; no samples or recordings).

usage: python3 band.py tune.json out.wav
tune.json: { notes: [{midi|null, dur(quarters)}], meter: [beats, unit], key: 'D', tempo: bpm, style: 'march'|'stately', passes: 1|2 }

March style: drumline intro, melody on trumpets with a tuba oom-pah, afterbeat horns and a marching snare;
the second time through adds harmony, glockenspiel and cymbals; a held final chord with a crash.
"""
import json, sys, wave
import numpy as np
from scipy.signal import fftconvolve, butter, lfilter

SR = 32000
tune = json.load(open(sys.argv[1])); out_path = sys.argv[2]
notes = tune['notes']; style = tune.get('style', 'march')
BPM = tune['tempo']; BEAT = 60 / BPM
beats_per_bar = tune['meter'][0] * 4 / tune['meter'][1]
if tune['meter'] == [6, 8]: beats_per_bar = 3.0
rng = np.random.default_rng(7)
NOTE_PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
k = tune.get('key', 'C'); tonic = NOTE_PC[k[0]] + (1 if '#' in k[1:2] else -1 if 'b' in k[1:2] else 0)

def midi_hz(m): return 440 * 2 ** ((m - 69) / 12)

def env(n, a, d, r, sus):
    e = np.ones(n) * sus
    a_n = min(int(a * SR), n); e[:a_n] = np.linspace(0, 1, a_n)
    d_end = min(n, a_n + int(d * SR)); e[a_n:d_end] = np.linspace(1, sus, d_end - a_n)
    r_n = int(r * SR)
    if r_n and n > r_n: e[-r_n:] *= np.linspace(1, 0, r_n)
    return e

def brass(hz, dur, bright=1.0, vol=1.0):
    n = max(1, int(dur * SR)); t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.25, 0, 1)
    phase = 2 * np.pi * hz * np.cumsum(vib) / SR
    b = np.clip(t / 0.05, 0.35, 1.0) * bright
    sig = np.zeros(n)
    for k in range(1, 14):
        if hz * k > 9000: break
        sig += (1 / k ** 1.1) * (b if k > 3 else 1) * np.sin(k * phase)
    return sig * env(n, 0.018, 0.08, 0.05, 0.78) * vol

def stab(hz, dur, vol):  # short afterbeat chord tone (horns / trombones)
    n = max(1, int(dur * SR)); t = np.arange(n) / SR; ph = 2 * np.pi * hz * t
    sig = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph) + 0.1 * np.sin(4 * ph)
    return sig * env(n, 0.012, 0.06, 0.04, 0.5) * vol

def tuba(hz, dur, vol=1.0):
    n = max(1, int(dur * SR)); t = np.arange(n) / SR; ph = 2 * np.pi * hz * t
    sig = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * np.sin(4 * ph)
    return sig * env(n, 0.02, 0.1, 0.06, 0.6) * vol

def glock(hz, dur, vol=1.0):
    n = int(max(dur, 0.6) * SR); t = np.arange(n) / SR
    sig = np.sin(2 * np.pi * hz * t) + 0.3 * np.sin(2 * np.pi * hz * 2.76 * t) * np.exp(-t * 12)
    return sig * np.exp(-t * 4.5) * vol

def bp(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], btype='band'); return lfilter(b, a, x)
def hp(x, f):
    b, a = butter(2, f / (SR / 2), btype='high'); return lfilter(b, a, x)

def snare(vol=1.0, length=0.16):
    n = int(length * SR); t = np.arange(n) / SR
    return (bp(rng.standard_normal(n), 1800, 7000) * np.exp(-t * 28) * 0.9 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40) * 0.5) * vol
def bass_drum(vol=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 55 + 60 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * vol
def crash(vol=1.0, length=1.8):
    n = int(length * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 4000) * np.exp(-t * 2.2) * vol
def chick(vol=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 6000) * np.exp(-t * 35) * vol

# ---------- harmony: one chord per bar (or half bar in 4/4), chosen from the melody ----------
REL = {'I': [0, 4, 7], 'IV': [5, 9, 0], 'V7': [7, 11, 2, 5], 'ii': [2, 5, 9], 'vi': [9, 0, 4], 'II7': [2, 6, 9, 0], 'VI7': [9, 1, 4, 7], 'iii': [4, 7, 11]}
PREF = {'I': 0.35, 'V7': 0.3, 'IV': 0.25, 'ii': 0.05, 'vi': 0.05, 'II7': 0, 'VI7': 0, 'iii': 0}
total_beats = sum(n['dur'] for n in notes)
pickup = tune.get('pickup', total_beats % beats_per_bar)
compound = tune['meter'] == [6, 8]
span = beats_per_bar / 2 if beats_per_bar >= 4 else (1.5 if compound else beats_per_bar)  # chord changes per half bar in 4/4

def chord_at_windows():
    windows = {}
    pos = 0.0
    for n in notes:
        if n['midi'] is not None:
            # spread a long note over every window it covers
            p, left = pos, n['dur']
            while left > 1e-6:
                w = int((p - pickup) // span) if p >= pickup else -1
                w_end = pickup + (w + 1) * span if w >= 0 else pickup
                take = min(left, w_end - p) if w_end > p else left
                windows.setdefault(w, []).append((n['midi'] % 12, take, p == pos))
                p += take; left -= take
        pos += n['dur']
    nwin = int(np.ceil((total_beats - pickup) / span))
    out, prev = {}, 'I'
    for w in range(-1, nwin):
        ns = windows.get(w, [])
        best, score = prev, -1e9
        for name, rel in REL.items():
            pcs = {(tonic + r) % 12 for r in rel}
            s = sum(d * (1.4 if onset else 1) for pc, d, onset in ns if pc in pcs) - 0.8 * sum(d for pc, d, _ in ns if pc not in pcs)
            s += PREF[name] + (0.25 if name == prev else 0)
            if s > score: best, score = name, s
        out[w] = best; prev = best
    if nwin > 0: out[nwin - 1] = 'I'
    if nwin > 1 and out[nwin - 2] not in ('V7', 'IV', 'ii'): out[nwin - 2] = 'V7'
    return out, nwin

chords, nwin = chord_at_windows()
# a tune can fix its harmony bar by bar ("chords": ["I", "I", "V7", ...]); other bars keep the automatic choice
if tune.get('chords'):
    per = int(round(beats_per_bar / span))
    for b, name in enumerate(tune['chords']):
        if name and name in REL:
            for k in range(per): chords[b * per + k] = name
def chord_of(beat):  # beat from tune start
    if beat < pickup: return chords.get(-1, 'I')
    return chords.get(min(nwin - 1, int((beat - pickup) // span)), 'I')
def pcs(name): return [(tonic + r) % 12 for r in REL[name]]
def bass_notes(name):
    root = 36 + pcs(name)[0]; root = root if root <= 45 else root - 12
    fifth = 36 + pcs(name)[2 if len(pcs(name)) > 2 else 1]; fifth = fifth if fifth >= root else fifth + 12
    if fifth - root > 9: fifth -= 12
    return root, fifth
def harmony_note(m, name):
    cands = [p + 12 * o for p in pcs(name) for o in range(2, 9) if 2 < m - (p + 12 * o) <= 9]
    return max(cands) if cands else m - 4
def chord_tones(name, center):
    return sorted({min((p + 12 * o for o in range(3, 8)), key=lambda x: abs(x - center)) for p in pcs(name)[:3]})

# ---------- render ----------
march = style == 'march'
passes = tune.get('passes', 2)
intro_beats = (2 * beats_per_bar if beats_per_bar <= 2 else beats_per_bar) if march else 0
length = (intro_beats + total_beats * passes + 4) * BEAT + 4
mix = np.zeros(int(length * SR) + SR)
def put(sig, at_beat, gain=1.0):
    i = int(at_beat * BEAT * SR); j = min(len(mix), i + len(sig))
    if j > i: mix[i:j] += sig[:j - i] * gain

lift = 12 if max(n['midi'] or 0 for n in notes) <= 79 else 0  # trumpets an octave up unless the tune is already high
if march:
    for k in range(int(intro_beats * 2)): put(snare(0.9 if k % 2 == 0 else 0.55), k * 0.5)
    for k in range(int(intro_beats)): put(bass_drum(0.9), k)
    put(crash(0.35), intro_beats)
for p in range(passes):
    start = intro_beats + p * total_beats
    full = tune.get('full') or ((p == passes - 1) and (passes > 1 or not march))
    pos = 0.0
    for n in notes:
        if n['midi'] is not None:
            m = n['midi'] + lift; d = n['dur'] * BEAT * (0.92 if march else 0.97)
            put(brass(midi_hz(m), d, 1.0 if march else 0.75, 0.36), start + pos)
            if full or not march:
                put(brass(midi_hz(harmony_note(m, chord_of(pos))), d, 0.7, 0.22), start + pos)
                if march: put(glock(midi_hz(m + 12), d, 0.09), start + pos)
        pos += n['dur']
    # accompaniment, bar by bar from the first full bar (the pickup gets a drum fill)
    if pickup and march:
        for k in range(int(pickup * 2)): put(snare(0.35 + 0.1 * k, 0.09), start + k * 0.5)
    nbars = int(np.ceil((total_beats - pickup) / beats_per_bar))
    for b in range(nbars):
        bar0 = pickup + b * beats_per_bar; at = start + bar0
        if compound:  # 6/8: two big beats, oom on each and pah on the third eighth
            for k, bt in enumerate((0, 1.5)):
                here = bar0 + bt
                if here >= total_beats: break
                name = chord_of(here); root, fifth = bass_notes(name)
                put(tuba(midi_hz(root if k == 0 else fifth), BEAT * 0.9, 0.55), at + bt)
                for t_ in chord_tones(name, 64): put(stab(midi_hz(t_), BEAT * 0.3, 0.07), at + bt + 1.0)
                put(bass_drum(0.7 if k == 0 else 0.45), at + bt)
                put(snare(0.5), at + bt + 1.0)
                if full: put(chick(0.2), at + bt + 1.0)
            if b % 8 == 7 or b == nbars - 1:
                for k in range(6): put(snare(0.3 + 0.08 * k, 0.09), at + k * 0.5)
            if full and b % 8 == 0: put(crash(0.25), at)
            continue
        for beat in range(int(beats_per_bar)):
            here = bar0 + beat
            if here >= total_beats: break
            name = chord_of(here); root, fifth = bass_notes(name)
            if beats_per_bar == 3:
                if beat == 0: put(tuba(midi_hz(root), BEAT * 0.85, 0.55), at + beat)
                else:
                    for t_ in chord_tones(name, 64): put(stab(midi_hz(t_), BEAT * 0.4, 0.07 if march else 0.05), at + beat)
            else:
                put(tuba(midi_hz(root if beat % 2 == 0 else fifth), BEAT * 0.8, 0.55 if beat % 2 == 0 else 0.45), at + beat)
                if march:
                    for t_ in chord_tones(name, 64): put(stab(midi_hz(t_), BEAT * 0.22, 0.07), at + beat + 0.5)
                elif beat % 2 == 1:
                    for t_ in chord_tones(name, 62): put(stab(midi_hz(t_), BEAT * 0.8, 0.05), at + beat)
            if march:
                put(bass_drum(0.7 if beat == 0 else 0.45), at + beat)
                if full: put(chick(0.22 if beat % 2 else 0.15), at + beat + 0.5)
            elif beat == 0:
                put(bass_drum(0.35), at)
        if march:
            phrase_end = (b % 8 == 7) or (b == nbars - 1)
            if phrase_end:
                for k in range(int(beats_per_bar * 4)): put(snare(0.3 + 0.5 * k / (beats_per_bar * 4), 0.09), at + k * 0.25)
            else:
                for beat in range(int(beats_per_bar)):
                    put(snare(0.6), at + beat + 0.5)
                    if beat % 2 == 1: put(snare(0.35), at + beat)
            if full and b % 8 == 0: put(crash(0.25), at)
        elif b % 8 == 0: put(crash(0.12, 2.5), at)
end = intro_beats + total_beats * passes
hold = 3 if march else 4
for t_ in chord_tones('I', 74 if lift else 70) + [tonic + 72 + (12 if lift else 0)]:
    put(brass(midi_hz(t_), BEAT * hold, 1.0, 0.2), end)
put(tuba(midi_hz(36 + tonic if tonic < 10 else 24 + tonic), BEAT * hold, 0.6), end)
put(crash(0.5 if march else 0.25, 2.5), end); put(bass_drum(1.0 if march else 0.5), end)
if march:
    for k in range(6): put(snare(0.25 + 0.08 * k, 0.09), end - 1.5 + k * 0.25)
# stadium reverb
ir_n = int(1.4 * SR); t = np.arange(ir_n) / SR
ir = rng.standard_normal(ir_n) * np.exp(-t * (4.5 if march else 3.0)); ir[0] = 0
wet = fftconvolve(mix, ir)[:len(mix)]
mix = mix + wet * ((0.18 if march else 0.28) / np.max(np.abs(wet)) * np.max(np.abs(mix)))
nz = np.nonzero(np.abs(mix) > 1e-4)[0]
mix = mix[: nz[-1] + int(0.3 * SR)]
mix = mix / np.max(np.abs(mix)) * 0.89
with wave.open(out_path, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print(out_path, round(len(mix) / SR, 1), 's |', ' '.join(chords[k] for k in sorted(chords)))
