"""Four painted drawings for the Model guide. Sizes and heights come from the data, not by eye."""
import math

from watercolor import Art, cloud, cr, flower, grass, leaf, meadow, note, post


def snail(s, x, y, k=1.0, flip=1):
    """the recurring garden snail, standing on (x, y)"""
    p = lambda a, b: (x + a * k * flip, y + b * k)
    pen, s.pen = s.pen, "nv"
    body = [p(-26, 0), p(-20, -7), p(0, -9), p(15, -10), p(20, -24), p(29, -26), p(33, -17), p(27, -5), p(20, 1), p(-6, 2)]
    s.shadow(x, y + 2, 32 * k, 4 * k)
    s.paper(body), s.wash(body, "rose", .9, .6, loose=.2), s.outline(body, 1.5)
    sh = s.ring(*p(-4, -19), 17 * k, 16 * k, 12, .03)
    s.paper(sh), s.wash(sh, "gold", .85, .55, loose=.2, kin="red"), s.outline(sh, 1.7)
    s.ink([p(-4 + (14 - t * 1.0) * math.cos(t * .62) , -19 + (13 - t * .95) * math.sin(t * .62)) for t in range(13)], 1.4, second=False)
    for a, b in ((24, -38), (33, -36)):
        s.ink([p(26 if a < 30 else 30, -25), p(a, b)], 1.3, second=False)
        s.oval(*p(a, b), 1.8 * k, 1.8 * k, "navy", .9, lw=1, loose=.1)
    s.ink([p(26, -14), p(29, -12.5), p(32, -14)], 1.1, second=False)
    s.pen = pen


def sunflower(s, x, y0, y1, r, score, seed_tilt=0):
    """stem from the ground y0 up to a head centred at y1"""
    b = 5 * (1 if seed_tilt >= 0 else -1)
    stem = [(x, y0), (x + b, (y0 * 2 + y1) / 3), (x - b * .4, (y0 + y1 * 2) / 3), (x, y1)]
    q = cr(stem, 8)
    poly = [(a - 3, c) for a, c in q] + [(a + 3, c) for a, c in q[::-1]]
    s.lift(poly, 1, False), s.wash(poly, "green", .85, .6, smoothed=False, loose=.25)
    s.ink([(a - 3, c) for a, c in q[::4]] + [(x - 3, y1)], 1.3), s.ink([(a + 3, c) for a, c in q[::4]] + [(x + 3, y1)], 1.1)
    L = y0 - y1
    for t, side in ((.28, 1), (.46, -1), (.63, 1)):
        if L * t > 26:
            yy = y0 - L * t
            leaf(s, x + side * 3, yy, 27 if L > 120 else 17, -28 if side > 0 else 208)
    pen, s.pen = s.pen, "nv"
    n = 15
    for ring_r, d in ((1.0, .95), (.9, .8)):
        for k in range(n):
            a = (k + (.5 if ring_r < 1 else 0)) * 6.2832 / n + s.j(.05)
            R, w = r * ring_r * s.r.uniform(.94, 1.07), .19
            pt = lambda rr, t: (x + rr * math.cos(a + t), y1 + rr * math.sin(a + t))
            pq = [pt(r * .45, -w * .8), pt(R * .78, -w), pt(R, 0), pt(R * .78, w), pt(r * .45, w * .8)]
            s.paper(pq), s.wash(pq, "yel", d, .7, loose=.15, kin="gold", mix=.6), s.ink([*pq, pq[0]], .95, second=False, n=3)
    c = s.ring(x, y1, r * .57, r * .56, 13, .03)
    s.paper(c), s.wash(c, "rose", .45, .3, loose=.15, kin="gold"), s.outline(c, 1.5)
    s.stipple(x, y1, r * .5, r * .5, 26, 1)
    s.pen = pen
    s.paper_text(x, y1 + 8, score, 23, cls="b")


def garden(rows):
    """rows: (short name, score, cost per task). Height is the score, from zero at the soil."""
    G, U = 372, 4.35
    s = Art("garden", 420, 470, "Sunflower bed. Each flower's height is a model's Intelligence Index score and its tag is the cost per task: "
            + ", ".join(f"{a} {b} at ${c:.2f}" for a, b, c in rows) + ".", 21, 2.4, 22)
    s.wash([(8, 26), (120, 12), (260, 22), (410, 14), (412, 250), (300, 300), (150, 292), (8, 306)], "sky", .5, .08, loose=1.4, spl=6)
    s.glow(372, 48, 60, 50, "yel", .6)
    cloud(s, 24, 86, 78), cloud(s, 186, 42, 54)
    for t in (25, 50):
        y = G - t * U
        s.dash([(44, y), (210, y + 1), (412, y)], 9, 1.2, "blue"), s.text(6, y + 7, t, None, "start")
    s.wash([(4, G - 26), (90, G - 40), (190, G - 28), (300, G - 42), (416, G - 30), (416, G + 6), (4, G + 8)], "green", .35, .5, loose=1)
    bed = [(4, G + 2), (110, G - 6), (220, G + 1), (330, G - 6), (416, G + 1), (414, 462), (210, 466), (5, 462)]
    s.wash(bed, "soil", .75, .55, loose=.8, spl=4), s.ink(bed[:5], 1.7), s.stipple(210, 418, 200, 34, 60)
    grass(s, 6, 410, G - 1, 26, 11)
    xs = [82 + 74 * k for k in range(len(rows))]
    for k, (x, (name, score, cost)) in enumerate(zip(xs, rows)):
        sunflower(s, x, G + 14, G - score * U, 27 if score < 30 else 31, score, 1 if k % 2 else -1)
    for k, (x, (name, score, cost)) in enumerate(zip(xs, rows)):
        s.pen = "nv"
        w = 72
        q = s.quad(x - w / 2, G + 18, w, 54, (-2.2, 1.4, -1.2, 2, -1.6)[k % 5])
        stake = [(x - 3, G + 66), (x + 3, G + 66), (x + 2, G + 86), (x - 1, G + 87)]
        s.paper(stake, False), s.wash(stake, "soil", .8, smoothed=False, loose=.2), s.outline(stake, 1.1, False)
        s.paper(q, False), s.wash(q, "rose" if cost > 20 else "yel", .5, .25, smoothed=False, loose=.25), s.outline(q, 1.6, False)
        s.pen = None
        s.paper_text(x, G + 39, name, cls="b"), s.paper_text(x, G + 62, f"${cost:.2f}", 21.6)
    s.text(6, 24, "height = score", None, "start", "b"), s.text(6, 48, "tag = cost per task", None, "start")
    snail(s, 21, 446, .56)
    return s


def lines(name):
    """a name too wide for its pumpkin, split at the space that keeps both lines short"""
    w = name.split()
    cuts = [(" ".join(w[:k]), " ".join(w[k:])) for k in range(1, len(w))]
    return min(cuts, key=lambda c: max(map(len, c))) if len(name) > 10 and cuts else (name,)


def fair(rows, skill):
    """rows: (name, first places). Pumpkin area is the count."""
    names = [lines(name) for name, _ in rows]
    low = 20 * (max(map(len, names)) - 1)  # a second line of names moves the caption down
    s = Art("fair", 360, 262 + low, f"County fair table. Pumpkins sized by how many of {skill} skill boards each model leads: " + ", ".join(f"{a} {b}" for a, b in rows) + ".", 9, 2.4, 19)
    s.wash([(6, 20), (120, 8), (250, 18), (354, 10), (354, 150), (180, 166), (6, 152)], "sky", .42, .1, loose=1.3, spl=4)
    line = [(4, 18), (90, 40), (180, 46), (270, 40), (356, 18)]
    s.ink(line, 1.3)
    q = cr(line, 12)
    for k in range(3, len(q) - 4, 6):
        x, y = q[k]
        f = [(x - 9, y), (x + 9, y + 1), (x + s.j(1.5), y + 21)]
        s.pen = "nv"
        s.paper(f, False), s.wash(f, ("red", "yel", "green", "vio")[k // 6 % 4], .8, .5, smoothed=False, loose=.2), s.outline(f, 1.1, False)
        s.pen = None
    table = [(8, 188), (120, 184), (240, 188), (352, 184), (352, 204), (240, 207), (120, 204), (8, 208)]
    s.shadow(180, 214, 170, 10)
    xs = [104, 214, 304]
    for x, (name, n) in zip(xs, rows):
        r = 21.5 * math.sqrt(n)
        y = 190 - r * .74
        s.pen = "nv"
        for off in (-.56, .56, -.3, .3, 0):
            lobe = s.ring(x + off * r, y, r * .5, r * .78, 11, .03)
            s.paper(lobe), s.wash(lobe, "gold", .9, .75, loose=.25, kin="red", mix=.55), s.outline(lobe, 1.4)
        st = [(x - 5, y - r * .72), (x + 1, y - r * 1.02), (x + 9, y - r * 1.05), (x + 6, y - r * .72)]
        s.paper(st), s.wash(st, "green", .9, loose=.2), s.outline(st, 1.3)
        for tx in (-8, 3):
            t = [(x + tx, y + 10), (x + tx + 8, y + 10), (x + tx + 9 + tx * .3, y + 40), (x + tx + 4, y + 35), (x + tx - 1 + tx * .3, y + 41)]
            s.paper(t, False), s.wash(t, "blue", .8, .6, smoothed=False, loose=.15), s.outline(t, 1, False)
        ros = [(x + (19 if k % 2 else 15.5) * math.cos(k * .349), y + (19 if k % 2 else 15.5) * math.sin(k * .349)) for k in range(18)]
        s.paper(ros), s.wash(ros, "blue", .75, .6, loose=.15), s.ink([*ros, ros[0]], 1.1, second=False)
        c = s.ring(x, y, 12.5, 12.5, 11, .02)
        s.paper(c), s.outline(c, 1.1)
        s.pen = None
        s.paper_text(x, y + 7.5, n, 21, cls="b")
    s.pen = "nv"
    s.paper(table, False), s.wash(table, "soil", .8, .6, ang=0, smoothed=False, loose=.3, kin="gold"), s.outline(table, 1.7, False)
    s.pen = None
    for x in (16, 345):
        post(s, x, 207, 234, 10)
    for x, name in zip(xs, names):
        for k, part in enumerate(name):
            s.text(x, 230 + 20 * k, part, cls="b")
    s.text(184, 254 + low, f"first places on {skill} skill boards")
    snail(s, 34, 186, .72)
    return s


def bed(fit, total=96):
    """fit: (name, GB). Bed width is the memory the GPU can use."""
    s = Art("bed", 360, 262, f"Raised garden bed standing for {total} gigabytes of graphics memory: " + ", ".join(f"{a} takes {b}" for a, b in fit)
            + f", leaving {total - sum(b for _, b in fit)} free.", 15, 2.4, 19)
    s.wash([(6, 22), (130, 8), (260, 20), (354, 12), (354, 150), (180, 160), (6, 150)], "sky", .4, .1, loose=1.3, spl=4)
    cloud(s, 262, 52, 60)
    X0, X1, Y = 18, 342, 166
    u = (X1 - X0) / total
    meadow(s, 212, 26, .5, tall=7, n=20)
    s.shadow(180, 222, 176, 9)
    soil = [(X0 + 4, Y), (100, Y - 6), (180, Y - 2), (270, Y - 7), (X1 - 4, Y - 1), (X1 - 4, Y + 18), (X0 + 4, Y + 18)]
    s.wash(soil, "soil", .9, .8, loose=.4), s.ink(soil[:5], 1.5), s.stipple(180, Y + 4, 150, 7, 40)
    x = X0
    marks = []
    for k, (name, gb) in enumerate(fit):
        w = gb * u
        cx = x + w / 2
        n = max(2, round(w / 26))
        for i in range(n):  # leafy crowns filling exactly the width the model takes
            lx = x + w * (i + .5) / n
            h = 54 if gb > 40 else 34
            for a in (-150, -30, -120, -60, -90):
                leaf(s, lx, Y - 2, h * s.r.uniform(.8, 1.0) * (1 if abs(a + 90) < 40 else .72), a + s.j(7), "green", .85)
        marks.append((x, x + w))
        s.text(cx, 72, name, cls="b"), s.text(cx, 93, f"{gb} GB")
        x += w
    s.pen = "nv"
    front = [(X0 - 6, Y + 14), (120, Y + 12), (240, Y + 15), (X1 + 6, Y + 12), (X1 + 6, Y + 52), (240, Y + 54), (120, Y + 52), (X0 - 6, Y + 54)]
    s.paper(front, False), s.wash(front, "gold", .6, .45, ang=0, smoothed=False, loose=.3, kin="soil"), s.outline(front, 1.9, False)
    s.ink([(X0 - 4, Y + 33), (120, Y + 32), (240, Y + 35), (X1 + 4, Y + 32)], 1.2)
    for a, b in marks:
        s.ink([(b, Y + 14), (b + 1, Y + 30)], 2, False)
    s.pen = None
    free = total - sum(b for _, b in fit)
    s.text((x + X1) / 2 - 3, 126, f"{free} free")
    s.text(180, 254, f"the GPU can use {total} GB of 128")
    snail(s, (x + X1) / 2, Y - 2, .62)
    return s


def seeds(rows):
    """rows: (count, line 1, line 2, how much of the label is filled in, 0 to 3)"""
    s = Art("seeds", 366, 262, "Seed packets. How much the makers publish about training data: " + "; ".join(f"{n} {a} {b}" for n, a, b, _ in rows) + ".", 6, 2.4, 19)
    s.wash([(6, 24), (130, 10), (260, 22), (360, 12), (360, 172), (180, 184), (6, 172)], "yel", .27, .12, loose=1.2, spl=4)
    shelf = [(4, 190), (120, 187), (250, 191), (362, 187), (362, 200), (250, 204), (120, 200), (4, 203)]
    s.shadow(183, 206, 176, 7)
    for k, (n, a, b, fill) in enumerate(rows):
        x = 183 + (k - (len(rows) - 1) / 2) * (90.5 if len(rows) > 3 else 112)
        s.pen = "nv"
        q = s.quad(x - 35, 62, 70, 127, (-1.6, 1.2, -1, 2)[k])
        s.paper(q, False), s.wash(q, ("green", "sky", "gold", "rose")[k], .55, .35, smoothed=False, loose=.25), s.outline(q, 1.8, False)
        s.ink([(x - 33, 75), (x, 77), (x + 33, 75)], 1.1), s.hatch(x - 32, 64, 60, 9, 6, .5, .7)
        win = s.quad(x - 25, 122, 50, 54, 0)
        s.paper(win, False), s.outline(win, 1.2, False)
        if fill >= 3:
            for i in range(5 if fill == 3 else 3):
                s.ink([(x - 20, 131 + i * 9), (x - 2, 130 + i * 9), (x + 19 - s.r.random() * 6, 131 + i * 9)], 1.5, second=False)
        elif fill == 2:
            for i, p in enumerate(("red", "green", "blue", "gold")):
                s.oval(x - 13 + (i % 2) * 26, 137 + (i // 2) * 24, 7, 6, p, .8, lw=1.1, loose=.15)
        elif fill == 1:
            s.ink([(x - 18, 140), (x, 139), (x + 8, 140)], 1.5, second=False)
        else:
            s.hatch(x - 23, 124, 40, 48, 7, .5, .8)
        s.pen = None
        s.paper_text(x, 112, n, 34, cls="b")
        s.text(x, 226, a, cls="b"), s.text(x, 246, b)
    s.pen = "nv"
    s.paper(shelf, False), s.wash(shelf, "soil", .8, .6, ang=0, smoothed=False, loose=.3, kin="gold"), s.outline(shelf, 1.7, False)
    s.pen = None
    s.text(183, 38, "what is on the label?", 24, cls="h")
    snail(s, x + 14, 60, .6, -1)
    return s
