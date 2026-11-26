"""GROSS WEIGHT — the kid (Dev) and the cousin (Tariq, overrun), built in Blender with Part 1's helpers.

    blender -b --factory-startup --python gross-weight/tools/make_kids.py
    python gross-weight/tools/crunch_kids.py

kid:    same part names as the Grader and the cleaner, so the same walk rig drives it. About 1.45 m.
cousin: one static part, a boy sunk to the chest in the Shrink, nerve strands running from his head.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(os.path.dirname(HERE)), 'hanging-weight', 'tools', 'make_assets.py')
code = open(SRC, encoding='utf-8').read()
head = code[:code.index('# ------------------------------------------------------------------ THE GRADER')]
ns = {'__file__': os.path.join(HERE, 'make_assets.py'), '__name__': 'helpers'}
exec(compile(head, SRC, 'exec'), ns)
globals().update(ns)
random.seed(1404)


def face(z):
    return lambda nt: mix(nt, ramp(nt, math(nt, 'MAXIMUM', blob(nt, (-0.05, -0.18, z), 0.035), blob(nt, (0.05, -0.18, z), 0.035)), [(0.0, 0.0), (0.3, 1.0)]),
                          mix(nt, noise(nt, objco(nt), 9.0), rgb(nt, (0.36, 0.22, 0.15)), rgb(nt, (0.5, 0.32, 0.22))), rgb(nt, (0.02, 0.015, 0.015)))


def meat_mat(nt):
    co = objco(nt)
    meat = mix(nt, noise(nt, co, 7.0, 3.0), rgb(nt, (0.30, 0.012, 0.016)), rgb(nt, (0.62, 0.07, 0.06)))
    fat = ramp(nt, noise(nt, mapping(nt, co, loc=(4, 1, 2)), 16.0, 2.0), [(0.56, 0.0), (0.62, 1.0)])
    return mix(nt, math(nt, 'MULTIPLY', fat, 0.75), meat, rgb(nt, (0.78, 0.66, 0.5)))


MAT['hoodie'] = material('M_hoodie', lambda nt: grime(nt, rgb(nt, (0.75, 0.3, 0.04)), (0.3, 0.1, 0.02), 10.0, 0.5))
MAT['jeans'] = material('M_jeans', lambda nt: grime(nt, rgb(nt, (0.05, 0.08, 0.16)), (0.02, 0.03, 0.05), 12.0, 0.5))
MAT['kface'] = material('M_kface', face(1.3))
MAT['hair'] = material('M_hair', lambda nt: rgb(nt, (0.015, 0.012, 0.01)))
MAT['pack'] = material('M_pack', lambda nt: grime(nt, rgb(nt, (0.1, 0.3, 0.12)), (0.03, 0.08, 0.03), 10.0, 0.5))
MAT['trainer'] = material('M_trainer', lambda nt: grime(nt, rgb(nt, (0.7, 0.7, 0.68)), (0.2, 0.18, 0.15), 14.0, 0.6))

k = Asset('kid', ['hoodie', 'jeans', 'kface', 'hair', 'pack', 'trainer'])
hips = k.part('hips', (0, 0, 0.74))
k.loft(hips, 'jeans', [(0.64, 0.14, 0.1, 0, 0), (0.74, 0.15, 0.105, 0, 0), (0.8, 0.145, 0.1, 0, 0)], 8, pi / 8)
torso = k.part('torso', (0, 0, 0.77))
k.loft(torso, 'hoodie', [(0.76, 0.155, 0.11, 0, 0), (0.95, 0.16, 0.115, 0, 0), (1.1, 0.18, 0.12, 0, -0.01), (1.19, 0.185, 0.115, 0, -0.02), (1.24, 0.08, 0.07, 0, -0.03)], 8, pi / 8)
k.box(torso, 'pack', (0, 0.16, 1.02), (0.26, 0.13, 0.34))
k.loft(torso, 'hoodie', [(1.16, 0.12, 0.1, 0, 0.06), (1.26, 0.13, 0.11, 0, 0.07), (1.3, 0.07, 0.07, 0, 0.08)], 6, 0.2)        # hood, down
head = k.part('head', (0, -0.03, 1.24))
k.loft(head, 'kface', [(1.22, 0.055, 0.06, 0, -0.03), (1.28, 0.09, 0.1, 0, -0.035), (1.36, 0.1, 0.11, 0, -0.035), (1.42, 0.09, 0.1, 0, -0.03)], 8, pi / 8)
k.loft(head, 'hair', [(1.4, 0.102, 0.112, 0, -0.025), (1.46, 0.095, 0.105, 0, -0.02), (1.5, 0.05, 0.06, 0, -0.02)], 8, pi / 8, 0.15)
for sx, nm in ((-1, 'R'), (1, 'L')):
    x = sx * 0.22
    ua = k.part('uarm' + nm, (x, -0.02, 1.17))
    k.loft(ua, 'hoodie', [(0.93, 0.045, 0.045, x, -0.02), (1.06, 0.055, 0.052, x, -0.02), (1.18, 0.06, 0.056, x - sx * 0.012, -0.02)], 6)
    fa = k.part('farm' + nm, (x, -0.02, 0.94))
    k.loft(fa, 'hoodie', [(0.78, 0.04, 0.04, x, -0.02), (0.95, 0.048, 0.048, x, -0.02)], 6)
    k.loft(fa, 'kface', [(0.69, 0.03, 0.038, x, -0.03), (0.74, 0.036, 0.044, x, -0.03), (0.79, 0.04, 0.04, x, -0.02)], 6)
    lx = sx * 0.08
    th = k.part('thigh' + nm, (lx, 0, 0.74))
    k.loft(th, 'jeans', [(0.38, 0.055, 0.06, lx, 0), (0.56, 0.068, 0.072, lx, 0), (0.74, 0.075, 0.078, lx, 0)], 6)
    sh = k.part('shin' + nm, (lx, 0, 0.39))
    k.loft(sh, 'jeans', [(0.12, 0.048, 0.052, lx, 0.004), (0.4, 0.058, 0.062, lx, 0)], 6)
    k.box(sh, 'trainer', (lx, -0.05, 0.05), (0.11, 0.24, 0.1))
k.finish(); unwrap(k.ob, 0.025); bake(k.ob, 256, 'kid'); export(k)

MAT['meat'] = material('M_cmeat', meat_mat)
MAT['cface'] = material('M_cface', face(1.02))
MAT['nerve'] = material('M_nerve', lambda nt: mix(nt, noise(nt, objco(nt), 30.0), rgb(nt, (0.8, 0.74, 0.62)), rgb(nt, (0.6, 0.3, 0.3))))
MAT['tee'] = material('M_tee', lambda nt: with_blood(nt, grime(nt, rgb(nt, (0.5, 0.5, 0.52)), (0.2, 0.2, 0.2)), 0.2, 1.2, 0.9, 5.0))
c = Asset('cousin', ['meat', 'cface', 'nerve', 'tee', 'hair'])
b = c.part('body', (0, 0, 0))
c.loft(b, 'meat', [(0, 0.75, 0.65, 0, 0), (0.25, 0.8, 0.7, 0, 0), (0.5, 0.55, 0.5, 0, 0.02), (0.7, 0.3, 0.28, 0, 0.03)], 9, 0.2, 0.25)       # the mound
for a in range(7):
    ang = a * 0.9; d = 0.6 + random.random() * 0.15; r = 0.18 + random.random() * 0.1
    c.loft(b, 'meat', [(0, r * 0.8, r * 0.8, cos(ang) * d, sin(ang) * d), (r, r, r, cos(ang) * d, sin(ang) * d), (r * 2, r * 0.3, r * 0.3, cos(ang) * d * 0.9, sin(ang) * d * 0.9)], 6, 0.3, 0.3)
c.loft(b, 'tee', [(0.55, 0.17, 0.12, 0, -0.02), (0.75, 0.19, 0.125, 0, -0.04), (0.9, 0.2, 0.12, 0, -0.07), (0.95, 0.08, 0.07, 0, -0.09)], 8, pi / 8)   # chest, leaning forward
c.loft(b, 'cface', [(0.93, 0.055, 0.06, 0, -0.1), (0.99, 0.09, 0.1, 0, -0.12), (1.07, 0.1, 0.11, 0, -0.13), (1.12, 0.09, 0.1, 0, -0.12)], 8, pi / 8)
c.loft(b, 'hair', [(1.1, 0.1, 0.11, 0, -0.11), (1.16, 0.09, 0.1, 0, -0.1)], 8, pi / 8, 0.1, (True, False))
c.loft(b, 'meat', [(1.12, 0.11, 0.12, 0, -0.08), (1.22, 0.14, 0.14, 0.02, -0.04), (1.32, 0.06, 0.06, 0.03, 0)], 7, 0.1, 0.3)     # what has opened the top of his head
c.loft(b, 'tee', [(0.3, 0.045, 0.045, 0.36, -0.25), (0.6, 0.055, 0.055, 0.28, -0.12), (0.88, 0.06, 0.06, 0.22, -0.06)], 6)   # one arm still out
c.loft(b, 'cface', [(0.2, 0.03, 0.04, 0.4, -0.32), (0.31, 0.04, 0.045, 0.36, -0.25)], 6)
for a in range(8):                                                                                                    # nerve strands up and out
    ang = a * 0.785 + 0.2; rings = []
    for i in range(7):
        t = i / 6; rings.append((1.25 + t * 1.5, 0.018 * (1 - t * 0.6), 0.018 * (1 - t * 0.6), cos(ang) * (0.05 + t * t * 1.3), -0.03 + sin(ang) * (0.05 + t * t * 1.3)))
    c.loft(b, 'nerve', rings, 4)
c.finish(); unwrap(c.ob, 0.02); bake(c.ob, 256, 'cousin'); export(c)
print('KIDS DONE')
