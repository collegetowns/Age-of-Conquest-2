import re, json, sys
from fractions import Fraction
KEYS = {'C':[], 'G':['F'], 'D':['F','C'], 'A':['F','C','G'], 'F':['B'], 'Bb':['B','E'], 'Eb':['B','E','A']}
PC = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def parse(abc, key, L):
    sharps = KEYS[key]; acc_key = {n: (1 if key in ('G','D','A') else -1) for n in sharps}
    notes = []; i = 0; s = abc; tie = False; bar_acc = {}
    while i < len(s):
        c = s[i]
        if c == '|': bar_acc = {}; i += 1; continue
        if c in ' \n': i += 1; continue
        if c == '-': tie = True; i += 1; continue
        acc = None
        while c in '^_=': acc = (acc or 0) + (1 if c == '^' else -1 if c == '_' else 0) if c != '=' else 0; i += 1; c = s[i]
        if c == 'z': midi = None; i += 1
        else:
            up = c.isupper(); n = c.upper(); oct = 4 if up else 5; i += 1
            while i < len(s) and s[i] in ",'": oct += (-1 if s[i] == ',' else 1); i += 1
            if acc is not None: bar_acc[(n, oct)] = acc
            a = bar_acc.get((n, oct), acc_key.get(n, 0))
            midi = 12 * (oct + 1) + PC[n] + a
        m = re.match(r'(\d*)(/(\d*))?', s[i:]); num = int(m.group(1)) if m.group(1) else 1
        den = (int(m.group(3)) if m.group(3) else 2) if m.group(2) else 1; i += m.end()
        dur = float(Fraction(num, den) * L * 4)
        if tie and notes and notes[-1]['midi'] == midi: notes[-1]['dur'] += dur
        else: notes.append({'midi': midi, 'dur': dur})
        tie = False
    return notes
spec = json.load(open(sys.argv[1]))
notes = parse(spec['abc'], spec['key'], Fraction(spec['L']))
out = {k: v for k, v in spec.items() if k not in ('abc', 'L')}; out['notes'] = notes
json.dump(out, open(sys.argv[2], 'w'))
print(len(notes), 'notes', sum(n['dur'] for n in notes), 'quarters')
