/*
 * Hand-coded SVG drawings of plankton (and things that are not plankton).
 * Every drawing is centred on (0,0) and fits roughly inside -55..55.
 * They are stylised "microscope" drawings made for this project, so they are
 * free to use with no licence worries. Real photos can replace them on cards
 * by setting `photo` in data/plankton-types.js.
 */
(function () {
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const range = (rng, a, b) => a + rng() * (b - a);

  // Shared colours
  const GOLD = { fill: "rgba(212,176,82,0.42)", stroke: "#7d5f16", plastid: "rgba(150,110,20,0.85)", green: "rgba(110,140,40,0.8)" };
  const ZOO = { fill: "rgba(214,182,150,0.35)", stroke: "#6a5240" };
  const CLEAR = { fill: "rgba(225,235,240,0.35)", stroke: "#5d6d78" };

  function blob(rng, n, r0, jitter, smooth) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + range(rng, -0.2, 0.2);
      const r = r0 * (1 + range(rng, -jitter, jitter));
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    if (!smooth) return "M" + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" L") + " Z";
    // smooth closed curve via midpoints
    let d = "";
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (i === 0) {
        const last = pts[n - 1];
        d += "M" + f((last[0] + p[0]) / 2) + "," + f((last[1] + p[1]) / 2);
      }
      d += " Q" + f(p[0]) + "," + f(p[1]) + " " + f(m[0]) + "," + f(m[1]);
    }
    return d + " Z";
  }

  const draw = {
    diatomCentric(rng) {
      const r = range(rng, 27, 32);
      let s = `<circle r="${f(r)}" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="2"/>`;
      s += `<circle r="${f(r - 4)}" fill="none" stroke="${GOLD.stroke}" stroke-width="0.8" opacity="0.7"/>`;
      const spokes = 28;
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2;
        s += `<line x1="${f(Math.cos(a) * 7)}" y1="${f(Math.sin(a) * 7)}" x2="${f(Math.cos(a) * (r - 5))}" y2="${f(Math.sin(a) * (r - 5))}" stroke="${GOLD.stroke}" stroke-width="0.5" opacity="0.55"/>`;
      }
      const n = 5 + Math.floor(rng() * 4);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rng();
        const d = range(rng, 10, r - 9);
        s += `<ellipse cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" rx="4.5" ry="3" transform="rotate(${f((a * 180) / Math.PI)} ${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)})" fill="${GOLD.plastid}"/>`;
      }
      s += `<circle r="3" fill="none" stroke="${GOLD.stroke}" stroke-width="0.8"/>`;
      return s;
    },

    diatomPennate(rng) {
      const L = range(rng, 40, 48), W = range(rng, 10, 13);
      let s = `<path d="M${-L},0 Q${-L * 0.6},${-W} 0,${-W} Q${L * 0.6},${-W} ${L},0 Q${L * 0.6},${W} 0,${W} Q${-L * 0.6},${W} ${-L},0 Z" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.8"/>`;
      for (let x = -L + 8; x < L - 6; x += 3.5) {
        const h = W * Math.sqrt(Math.max(0, 1 - (x / L) * (x / L))) - 2;
        s += `<line x1="${f(x)}" y1="${f(-h)}" x2="${f(x)}" y2="${f(-2.5)}" stroke="${GOLD.stroke}" stroke-width="0.5" opacity="0.6"/>`;
        s += `<line x1="${f(x)}" y1="${f(h)}" x2="${f(x)}" y2="2.5" stroke="${GOLD.stroke}" stroke-width="0.5" opacity="0.6"/>`;
      }
      s += `<ellipse cx="${f(-L * 0.35)}" cy="-5" rx="${f(L * 0.4)}" ry="2.5" fill="${GOLD.plastid}"/>`;
      s += `<ellipse cx="${f(L * 0.35)}" cy="5" rx="${f(L * 0.4)}" ry="2.5" fill="${GOLD.plastid}"/>`;
      s += `<line x1="${f(-L + 5)}" y1="0" x2="${f(L - 5)}" y2="0" stroke="${GOLD.stroke}" stroke-width="1"/>`;
      s += `<circle r="2.5" fill="${GOLD.stroke}"/>`;
      return s;
    },

    diatomChain(rng) {
      const n = 3 + Math.floor(rng() * 3), w = 15, h = 20, gap = 3;
      const total = n * w + (n - 1) * gap;
      let s = "";
      for (let i = 0; i < n; i++) {
        const x = -total / 2 + i * (w + gap);
        // bristles (setae) from the corners
        const len1 = range(rng, 25, 38), len2 = range(rng, 25, 38);
        s += `<path d="M${f(x)},${-h / 2} q${f(-6)},${f(-len1 * 0.5)} ${f(range(rng, -12, 4))},${f(-len1)}" fill="none" stroke="${GOLD.stroke}" stroke-width="0.8"/>`;
        s += `<path d="M${f(x + w)},${h / 2} q${f(6)},${f(len2 * 0.5)} ${f(range(rng, -4, 12))},${f(len2)}" fill="none" stroke="${GOLD.stroke}" stroke-width="0.8"/>`;
        s += `<rect x="${f(x)}" y="${-h / 2}" width="${w}" height="${h}" rx="3" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.5"/>`;
        s += `<ellipse cx="${f(x + w / 2)}" cy="${f(range(rng, -3, 3))}" rx="4" ry="5" fill="${GOLD.plastid}"/>`;
      }
      return s;
    },

    dinoflagellate(rng) {
      const t = range(rng, -6, 6);
      let s = `<path d="M-3,-55 L3,-55 L6,-14 Q16,-11 16,1 Q16,10 13,16 L${f(15 + t)},46 L${f(10 + t)},46 L6,21 Q0,23 -6,21 L${f(-13 - t / 2)},38 L${f(-17 - t / 2)},36 L-13,14 Q-16,5 -16,0 Q-14,-12 -6,-14 Z" fill="${GOLD.fill}" stroke="${GOLD.stroke}" stroke-width="1.8" stroke-linejoin="round"/>`;
      s += `<path d="M-15,2 Q0,7 15,0" fill="none" stroke="${GOLD.stroke}" stroke-width="1.6"/>`;
      for (let i = 0; i < 9; i++) {
        s += `<circle cx="${f(range(rng, -10, 10))}" cy="${f(range(rng, -10, 16))}" r="${f(range(rng, 1.5, 2.8))}" fill="${GOLD.plastid}"/>`;
      }
      return s;
    },

    coccolithophore(rng) {
      let s = `<circle r="15" fill="rgba(200,210,190,0.55)" stroke="#6f7a6a" stroke-width="1"/>`;
      const n = 11;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rng() * 0.2;
        const cx = Math.cos(a) * 15, cy = Math.sin(a) * 15;
        s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="7" ry="4" transform="rotate(${f((a * 180) / Math.PI + 90)} ${f(cx)} ${f(cy)})" fill="rgba(250,250,245,0.9)" stroke="#808a80" stroke-width="1"/>`;
      }
      for (let i = 0; i < 4; i++) {
        const cx = range(rng, -6, 6), cy = range(rng, -6, 6);
        s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="6" ry="3.6" fill="rgba(250,250,245,0.9)" stroke="#808a80" stroke-width="1"/>`;
      }
      return s;
    },

    copepod(rng, opts = {}) {
      const eggs = opts.eggs !== undefined ? opts.eggs : rng() < 0.3;
      const ant = range(rng, 38, 48);
      let s = "";
      // antennae
      s += `<path d="M-28,-5 Q-22,${f(-ant)} ${f(18 + rng() * 6)},${f(-ant - 4)}" fill="none" stroke="${ZOO.stroke}" stroke-width="1.6"/>`;
      s += `<path d="M-28,5 Q-22,${f(ant)} ${f(18 + rng() * 6)},${f(ant + 4)}" fill="none" stroke="${ZOO.stroke}" stroke-width="1.6"/>`;
      for (let i = 0; i < 5; i++) {
        const t = 0.35 + i * 0.13;
        const x = -28 * (1 - t) * (1 - t) + 2 * (1 - t) * t * -22 + t * t * 20;
        const y = -5 * (1 - t) * (1 - t) + 2 * (1 - t) * t * -ant + t * t * (-ant - 4);
        s += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + 4)}" y2="${f(y - 4)}" stroke="${ZOO.stroke}" stroke-width="0.6"/>`;
        s += `<line x1="${f(x)}" y1="${f(-y)}" x2="${f(x + 4)}" y2="${f(-y + 4)}" stroke="${ZOO.stroke}" stroke-width="0.6"/>`;
      }
      // swimming legs
      for (let i = 0; i < 4; i++) {
        const x = -8 + i * 5;
        s += `<line x1="${x}" y1="-9" x2="${x + 5}" y2="-17" stroke="${ZOO.stroke}" stroke-width="1"/>`;
        s += `<line x1="${x}" y1="9" x2="${x + 5}" y2="17" stroke="${ZOO.stroke}" stroke-width="1"/>`;
      }
      // tail + furca
      s += `<path d="M14,-5 L40,-3 L40,3 L14,5 Z" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.4"/>`;
      s += `<path d="M40,-2 L50,-7 M40,2 L50,7 M48,-6 L56,-9 M48,6 L56,9" stroke="${ZOO.stroke}" stroke-width="1" fill="none"/>`;
      if (eggs) {
        for (let k = 0; k < 2; k++) {
          const sy = k ? 1 : -1;
          for (let i = 0; i < 6; i++) {
            s += `<circle cx="${f(22 + (i % 3) * 5)}" cy="${f(sy * (8 + Math.floor(i / 3) * 5))}" r="2.8" fill="rgba(90,110,140,0.65)" stroke="#40506a" stroke-width="0.5"/>`;
          }
        }
      }
      // body
      s += `<path d="M-32,0 C-32,-13 -10,-14 15,-8 L17,8 C-10,14 -32,13 -32,0 Z" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.8"/>`;
      s += `<path d="M-14,-12 Q-12,0 -14,12 M-3,-12 Q-1,0 -3,12 M7,-10 Q9,0 7,10" fill="none" stroke="${ZOO.stroke}" stroke-width="0.8" opacity="0.7"/>`;
      s += `<path d="M-22,0 L14,0" stroke="rgba(120,80,40,0.55)" stroke-width="3.5" stroke-linecap="round"/>`;
      s += `<circle cx="-28" cy="0" r="2.6" fill="#c0392b"/>`;
      return s;
    },

    crabLarva(rng) {
      let s = "";
      // dorsal spine and rostrum
      s += `<path d="M-3,-14 L${f(2 + rng() * 4)},-56 L5,-13 Z" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.3"/>`;
      s += `<path d="M-12,8 L-22,46 L-6,12 Z" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.3"/>`;
      // abdomen
      let x = 12, y = 10;
      for (let i = 0; i < 5; i++) {
        s += `<rect x="${f(x)}" y="${f(y)}" width="8" height="6" rx="2" transform="rotate(${30 + i * 8} ${f(x)} ${f(y)})" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.1"/>`;
        x += 6.5 - i * 0.6; y += 4 + i * 1.2;
      }
      s += `<path d="M${f(x)},${f(y + 2)} l6,8 M${f(x)},${f(y + 2)} l-2,10" stroke="${ZOO.stroke}" stroke-width="1.4"/>`;
      // limbs with bristles
      s += `<path d="M-4,13 Q-10,22 -24,28 M-2,14 Q-4,26 -14,36" fill="none" stroke="${ZOO.stroke}" stroke-width="1.2"/>`;
      s += `<path d="M-24,28 l-6,-2 M-24,28 l-5,3 M-14,36 l-5,1 M-14,36 l-3,5" stroke="${ZOO.stroke}" stroke-width="0.7"/>`;
      // carapace
      s += `<circle r="16" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.8"/>`;
      s += `<circle cx="-3" cy="2" r="6" fill="rgba(140,90,60,0.5)"/>`;
      s += `<circle cx="-12" cy="-4" r="6.5" fill="#262033"/><circle cx="-14" cy="-6" r="1.6" fill="#fff" opacity="0.6"/>`;
      return s;
    },

    fishLarva(rng) {
      let s = "";
      s += `<path d="M-18,-8 Q20,-15 52,0 Q20,15 -18,8 Z" fill="rgba(225,235,240,0.3)" stroke="#8a9aa5" stroke-width="0.8"/>`;
      s += `<path d="M-46,0 C-46,-9 -32,-10 -22,-8 L40,-3 Q48,0 40,3 L-22,8 C-32,10 -46,9 -46,0 Z" fill="${CLEAR.fill}" stroke="${CLEAR.stroke}" stroke-width="1.6"/>`;
      s += `<line x1="-30" y1="0" x2="46" y2="0" stroke="#7b8a95" stroke-width="1"/>`;
      for (let x = -18; x < 40; x += 5) s += `<path d="M${x},-5 l2,5 l-2,5" fill="none" stroke="#9aa8b2" stroke-width="0.5"/>`;
      if (rng() < 0.7) s += `<ellipse cx="-24" cy="7" rx="11" ry="6.5" fill="rgba(240,198,80,0.7)" stroke="#a8862a" stroke-width="0.8"/>`;
      for (let i = 0; i < 7; i++) s += `<circle cx="${f(-14 + i * 8 + rng() * 3)}" cy="${f(4 + rng() * 2)}" r="${f(range(rng, 0.8, 1.6))}" fill="#2b2b2b"/>`;
      s += `<circle cx="-37" cy="-1" r="5.2" fill="#1d1d2b"/><circle cx="-38.5" cy="-2.5" r="1.4" fill="#fff" opacity="0.6"/>`;
      return s;
    },

    starfishLarva(rng) {
      const n = 40;
      let d = "", d2 = "";
      const ph = rng() * 6;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = 30 + 7 * Math.sin(4 * a + ph) + 4 * Math.sin(2 * a);
        const r2 = r - 5;
        d += (i ? " L" : "M") + f(Math.cos(a) * r) + "," + f(Math.sin(a) * r * 1.2);
        d2 += (i ? " L" : "M") + f(Math.cos(a) * r2) + "," + f(Math.sin(a) * r2 * 1.2);
      }
      let s = `<path d="${d} Z" fill="rgba(230,215,200,0.35)" stroke="#857565" stroke-width="1.3"/>`;
      s += `<path d="${d2} Z" fill="none" stroke="#a08060" stroke-width="1.6" stroke-dasharray="2 1.5" opacity="0.8"/>`;
      s += `<circle cx="2" cy="8" r="11" fill="rgba(190,150,100,0.45)" stroke="#8a6a4a" stroke-width="1"/>`;
      s += `<path d="M2,-3 Q-4,-14 -8,-22" fill="none" stroke="#8a6a4a" stroke-width="2.5" opacity="0.6"/>`;
      return s;
    },

    urchinLarva(rng) {
      let s = "";
      const arms = [[-6, 8, -32, -48], [6, 8, 32, -48], [-4, 4, -15, -36], [4, 4, 15, -36]];
      arms.forEach((a) => {
        const jx = range(rng, -3, 3);
        s += `<line x1="${a[0]}" y1="${a[1]}" x2="${f(a[2] + jx)}" y2="${a[3]}" stroke="rgba(230,200,190,0.55)" stroke-width="7" stroke-linecap="round"/>`;
        s += `<line x1="${a[0]}" y1="${a[1]}" x2="${f(a[2] + jx)}" y2="${a[3]}" stroke="#6d5a55" stroke-width="1.2"/>`;
      });
      s += `<path d="M-14,4 L14,4 L2,32 L-2,32 Z" fill="rgba(230,200,190,0.5)" stroke="#7a625c" stroke-width="1.5" stroke-linejoin="round"/>`;
      s += `<circle cx="0" cy="14" r="6" fill="rgba(200,140,110,0.6)"/>`;
      s += `<circle cx="${f(range(rng, -8, 8))}" cy="24" r="1.5" fill="#b03030"/>`;
      return s;
    },

    nauplius(rng) {
      let s = "";
      const legs = [[-8, 6, 30], [-2, 8, 36], [5, 9, 32]];
      legs.forEach((l) => {
        [1, -1].forEach((sx) => {
          const ex = sx * l[2], ey = l[0] - 8 + range(rng, -4, 4);
          s += `<path d="M${sx * 8},${l[0]} Q${sx * 18},${l[0] - 4} ${f(ex)},${f(ey)}" fill="none" stroke="${ZOO.stroke}" stroke-width="1.4"/>`;
          s += `<path d="M${f(ex)},${f(ey)} l${sx * 6},-3 M${f(ex)},${f(ey)} l${sx * 6},3 M${f(ex - sx * 5)},${f(ey + 1)} l${sx * 3},6" stroke="${ZOO.stroke}" stroke-width="0.6"/>`;
        });
      });
      s += `<path d="M0,-18 C14,-18 15,0 11,10 Q6,22 0,24 Q-6,22 -11,10 C-15,0 -14,-18 0,-18 Z" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.6"/>`;
      s += `<circle cx="0" cy="-12" r="2.6" fill="#c0392b"/>`;
      s += `<ellipse cx="0" cy="4" rx="5" ry="8" fill="rgba(120,80,40,0.4)"/>`;
      return s;
    },

    bristleWormLarva(rng) {
      // A 3-day Platynereis larva: a ring of cilia, eyes, four yolk droplets and three bristled segments.
      let s = "";
      [[7, 0], [19, 1], [30, 2]].forEach(([y, k]) => {
        const w = 10 - k * 1.5;
        [1, -1].forEach((sx) => {
          for (let i = 0; i < 4; i++) {
            const a = range(rng, -0.15, 0.55) + i * 0.12;
            const len = range(rng, 14, 20) - k * 2;
            s += `<line x1="${f(sx * w)}" y1="${y}" x2="${f(sx * (w + Math.cos(a) * len))}" y2="${f(y + Math.sin(a) * len)}" stroke="${ZOO.stroke}" stroke-width="0.7"/>`;
          }
        });
      });
      s += `<path d="M-15,-2 L-10,36 Q0,46 10,36 L15,-2 Z" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.4"/>`;
      s += `<path d="M-13,13 L13,13 M-11.5,25 L11.5,25" stroke="${ZOO.stroke}" stroke-width="0.8" opacity="0.7"/>`;
      [[-5, 4], [5, 4], [-5, 13], [5, 13]].forEach(([x, y]) => {
        s += `<circle cx="${x + range(rng, -1, 1)}" cy="${y}" r="4.5" fill="rgba(200,160,90,0.55)" stroke="#8a6a4a" stroke-width="0.6"/>`;
      });
      s += `<ellipse cx="0" cy="-17" rx="24" ry="19" fill="${ZOO.fill}" stroke="${ZOO.stroke}" stroke-width="1.6"/>`;
      s += `<path d="M-24,-15 Q0,-9 24,-15" fill="none" stroke="${ZOO.stroke}" stroke-width="1.6" stroke-dasharray="2 1.5"/>`;
      [1, -1].forEach((sx) => {
        for (let i = 0; i < 5; i++) {
          const a = -0.5 + i * 0.25 + range(rng, -0.08, 0.08);
          s += `<line x1="${sx * 24}" y1="-15" x2="${f(sx * (24 + Math.cos(a) * 10))}" y2="${f(-15 + Math.sin(a) * 10)}" stroke="${ZOO.stroke}" stroke-width="0.6"/>`;
        }
      });
      for (let i = -2; i <= 2; i++) s += `<line x1="${i}" y1="-36" x2="${f(i * 2.5 + range(rng, -1, 1))}" y2="-47" stroke="${ZOO.stroke}" stroke-width="0.6"/>`;
      [[-8, -24, 2.4], [8, -24, 2.4], [-5, -28, 1.6], [5, -28, 1.6]].forEach(([x, y, r]) => {
        s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#7a2e1c"/>`;
      });
      return s;
    },
    arrowWorm(rng) {
      const bend = range(rng, -6, 6);
      let s = "";
      s += `<path d="M10,-3 L22,-10 L26,-3 Z M10,3 L22,10 L26,3 Z M36,-2 L44,-7 L46,-2 Z M36,2 L44,7 L46,2 Z" fill="rgba(225,235,240,0.35)" stroke="#7d8d98" stroke-width="0.8"/>`;
      s += `<path d="M48,0 L58,-8 L58,8 Z" fill="rgba(225,235,240,0.35)" stroke="#7d8d98" stroke-width="0.8"/>`;
      s += `<path d="M-50,0 C-50,-6 -44,-6 -40,-4 Q0,${f(-4 + bend)} 50,-1.5 L50,1.5 Q0,${f(4 + bend)} -40,4 C-44,6 -50,6 -50,0 Z" fill="${CLEAR.fill}" stroke="${CLEAR.stroke}" stroke-width="1.5"/>`;
      s += `<path d="M-40,0 Q0,${f(bend * 0.6)} 44,0" fill="none" stroke="rgba(150,120,90,0.5)" stroke-width="1.8"/>`;
      for (let i = 0; i < 4; i++) {
        s += `<path d="M-49,${-3 + i * 2} q-6,${-4 + i * 2.5} -4,${-8 + i * 5}" fill="none" stroke="#4a4a4a" stroke-width="0.9"/>`;
      }
      return s;
    },

    jellyfish(rng) {
      let s = "";
      const n = 8;
      for (let i = 0; i < n; i++) {
        const x0 = -25 + (i * 50) / (n - 1);
        const len = range(rng, 28, 42);
        let d = `M${f(x0)},2`;
        for (let k = 1; k <= 4; k++) d += ` Q${f(x0 + (k % 2 ? 4 : -4))},${f(2 + (len * (k - 0.5)) / 4)} ${f(x0)},${f(2 + (len * k) / 4)}`;
        s += `<path d="${d}" fill="none" stroke="#b07890" stroke-width="0.9" opacity="0.85"/>`;
      }
      s += `<path d="M-28,2 Q-30,-32 0,-32 Q30,-32 28,2 Q0,-6 -28,2 Z" fill="rgba(240,190,210,0.4)" stroke="#9a5f78" stroke-width="1.8"/>`;
      s += `<path d="M0,-28 L0,0 M-14,-24 Q-8,-10 -10,-2 M14,-24 Q8,-10 10,-2" fill="none" stroke="#b97a95" stroke-width="1" opacity="0.8"/>`;
      s += `<path d="M-4,-8 L4,-8 L3,10 L-3,10 Z" fill="rgba(200,120,150,0.6)" stroke="#9a5f78" stroke-width="0.8"/>`;
      return s;
    },

    radiolarian(rng) {
      let s = "";
      const n = 18 + Math.floor(rng() * 8);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rng() * 0.15;
        const L = range(rng, 38, 52);
        s += `<line x1="${f(Math.cos(a) * 14)}" y1="${f(Math.sin(a) * 14)}" x2="${f(Math.cos(a) * L)}" y2="${f(Math.sin(a) * L)}" stroke="#8a7f60" stroke-width="1"/>`;
      }
      s += `<circle r="24" fill="rgba(240,230,200,0.25)" stroke="#a89a70" stroke-width="0.8" stroke-dasharray="2 2"/>`;
      s += `<circle r="15" fill="rgba(230,215,170,0.55)" stroke="#7d7050" stroke-width="1.5"/>`;
      for (let i = 0; i < 10; i++) {
        const a = rng() * Math.PI * 2, d = rng() * 10;
        s += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="2" fill="none" stroke="#7d7050" stroke-width="0.7"/>`;
      }
      s += `<circle r="5" fill="rgba(190,140,80,0.7)"/>`;
      return s;
    },

    foraminifera(rng) {
      let s = "";
      const chambers = [];
      for (let i = 0; i < 8; i++) {
        const a = i * 0.95 + rng() * 0.1, d = 3 + i * 2.6, r = 4 + i * 1.6;
        chambers.push([Math.cos(a) * d, Math.sin(a) * d, r]);
      }
      for (let i = 0; i < 14; i++) {
        const a = rng() * Math.PI * 2;
        s += `<line x1="0" y1="0" x2="${f(Math.cos(a) * 44)}" y2="${f(Math.sin(a) * 44)}" stroke="#b8a47a" stroke-width="0.5" opacity="0.7"/>`;
      }
      chambers.reverse().forEach((c) => {
        s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(c[2])}" fill="rgba(238,220,180,0.9)" stroke="#9c8455" stroke-width="1.3"/>`;
        s += `<circle cx="${f(c[0] - c[2] * 0.3)}" cy="${f(c[1] - c[2] * 0.3)}" r="${f(c[2] * 0.3)}" fill="rgba(255,255,255,0.45)"/>`;
      });
      return s;
    },

    plasticFragment(rng) {
      const col = pick(rng, ["#1e6fd9", "#e63946", "#ffb703", "#7b2cbf", "#06d6a0", "#fb5607"]);
      let s = `<path d="${blob(rng, 5 + Math.floor(rng() * 3), 20, 0.35, false)}" fill="${col}" stroke="rgba(0,0,0,0.55)" stroke-width="1.5" stroke-linejoin="round"/>`;
      s += `<path d="M-8,-8 L-2,-10 L-5,-4 Z" fill="#fff" opacity="0.55"/>`;
      return s;
    },

    plasticFibre(rng) {
      const col = pick(rng, ["#1e6fd9", "#e63946", "#222", "#7b2cbf", "#06a77d"]);
      let d = "M-50," + f(range(rng, -6, 6));
      for (let x = -35; x <= 50; x += 15) d += ` Q${f(x - 7)},${f(range(rng, -18, 18))} ${f(x)},${f(range(rng, -8, 8))}`;
      return `<path d="${d}" fill="none" stroke="rgba(0,0,0,0.5)" stroke-width="4.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
    },

    sandGrain(rng) {
      let s = `<path d="${blob(rng, 8, 19, 0.25, true)}" fill="#b59f78" stroke="#6b5a3e" stroke-width="2"/>`;
      for (let i = 0; i < 12; i++) s += `<circle cx="${f(range(rng, -11, 11))}" cy="${f(range(rng, -11, 11))}" r="${f(range(rng, 0.6, 1.6))}" fill="#7a6648" opacity="0.7"/>`;
      s += `<ellipse cx="-6" cy="-7" rx="5" ry="3" fill="#fff" opacity="0.25"/>`;
      return s;
    },

    bubble(rng) {
      const r = range(rng, 15, 20);
      return `<circle r="${f(r)}" fill="rgba(255,255,255,0.45)" stroke="#2a2f33" stroke-width="4.5"/><circle r="${f(r - 4)}" fill="none" stroke="#88959c" stroke-width="1"/><circle cx="${f(-r * 0.3)}" cy="${f(-r * 0.3)}" r="${f(r * 0.25)}" fill="#fff"/>`;
    },

    detritus(rng) {
      let s = "";
      for (let i = 0; i < 7; i++) {
        s += `<path transform="translate(${f(range(rng, -12, 12))},${f(range(rng, -10, 10))})" d="${blob(rng, 7, range(rng, 7, 13), 0.4, true)}" fill="rgba(130,105,70,0.28)" stroke="rgba(100,80,50,0.4)" stroke-width="0.8"/>`;
      }
      for (let i = 0; i < 14; i++) s += `<circle cx="${f(range(rng, -18, 18))}" cy="${f(range(rng, -14, 14))}" r="${f(range(rng, 0.7, 2))}" fill="#4d3d28" opacity="0.7"/>`;
      return s;
    },

    /* ---------- grown-ups and food-chain cards ---------- */
    crab() {
      let s = "";
      for (let i = 0; i < 4; i++) {
        const y = -6 + i * 6;
        s += `<path d="M-22,${y} q-14,-6 -22,${8 + i * 2} M22,${y} q14,-6 22,${8 + i * 2}" fill="none" stroke="#b5402a" stroke-width="3.5" stroke-linecap="round"/>`;
      }
      s += `<path d="M-18,-12 Q-30,-30 -36,-30 M18,-12 Q30,-30 36,-30" fill="none" stroke="#b5402a" stroke-width="4"/>`;
      s += `<ellipse cx="-38" cy="-34" rx="9" ry="7" fill="#d9573b" stroke="#8c2d1b" stroke-width="1.5"/><ellipse cx="38" cy="-34" rx="9" ry="7" fill="#d9573b" stroke="#8c2d1b" stroke-width="1.5"/>`;
      s += `<ellipse cx="0" cy="0" rx="26" ry="19" fill="#d9573b" stroke="#8c2d1b" stroke-width="2"/>`;
      s += `<line x1="-7" y1="-18" x2="-9" y2="-25" stroke="#8c2d1b" stroke-width="2"/><line x1="7" y1="-18" x2="9" y2="-25" stroke="#8c2d1b" stroke-width="2"/>`;
      s += `<circle cx="-9" cy="-26" r="3" fill="#222"/><circle cx="9" cy="-26" r="3" fill="#222"/>`;
      return s;
    },
    fish() {
      return `<path d="M30,0 L50,-16 L46,0 L50,16 Z" fill="#5b7f99" stroke="#2f4a5e" stroke-width="1.5"/>` +
        `<path d="M-48,0 Q-30,-22 10,-14 Q28,-8 32,0 Q28,8 10,14 Q-30,22 -48,0 Z" fill="#a9c4d6" stroke="#2f4a5e" stroke-width="2"/>` +
        `<path d="M-46,-2 Q-30,-20 10,-13 Q28,-8 32,0 L-46,0 Z" fill="#3f6680" opacity="0.8"/>` +
        `<path d="M-6,-14 L4,-24 L12,-13 Z" fill="#5b7f99"/>` +
        `<circle cx="-34" cy="-3" r="4" fill="#fff"/><circle cx="-34" cy="-3" r="2.2" fill="#111"/>` +
        `<path d="M-24,-8 Q-20,0 -24,8" fill="none" stroke="#2f4a5e" stroke-width="1.5"/>`;
    },
    starfish() {
      let d = "";
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 17 : 48;
        d += (i ? " L" : "M") + f(Math.cos(a) * r) + "," + f(Math.sin(a) * r);
      }
      let s = `<path d="${d} Z" fill="#f08a3c" stroke="#a24d14" stroke-width="2.5" stroke-linejoin="round"/>`;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        for (let k = 1; k <= 3; k++) s += `<circle cx="${f(Math.cos(a) * k * 11)}" cy="${f(Math.sin(a) * k * 11)}" r="2.2" fill="#ffd3a8"/>`;
      }
      return s;
    },
    urchin() {
      let s = "";
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        s += `<line x1="0" y1="0" x2="${f(Math.cos(a) * 50)}" y2="${f(Math.sin(a) * 50)}" stroke="#5a2a6e" stroke-width="2"/>`;
      }
      return s + `<circle r="27" fill="#7d3c98" stroke="#4a1f5c" stroke-width="2"/><circle cx="-8" cy="-8" r="7" fill="#fff" opacity="0.2"/>`;
    },
    bristleWorm(rng) {
      const n = 22, ph = rng() * 6;
      const pts = [];
      for (let i = 0; i < n; i++) pts.push([-46 + i * 4.4, 7 * Math.sin(i * 0.45 + ph) * (i / n)]);
      let s = "";
      pts.forEach(([x, y], i) => {
        if (i < 2) return;
        [1, -1].forEach((sy) => {
          s += `<path d="M${f(x)},${f(y + sy * 3)} l${f(range(rng, -1, 1))},${sy * 6} m0,0 l-2,${sy * 3} m2,${-sy * 3} l2,${sy * 3}" fill="none" stroke="${ZOO.stroke}" stroke-width="0.7"/>`;
        });
      });
      const d = "M" + pts.map((p) => f(p[0]) + "," + f(p[1])).join(" L");
      s += `<path d="${d}" fill="none" stroke="${ZOO.stroke}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="${d}" fill="none" stroke="#e3c79c" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      pts.forEach(([x, y], i) => { if (i > 1 && i < n - 1) s += `<line x1="${f(x - 2.2)}" y1="${f(y - 3)}" x2="${f(x - 2.2)}" y2="${f(y + 3)}" stroke="${ZOO.stroke}" stroke-width="0.5" opacity="0.6"/>`; });
      const [hx, hy] = pts[0];
      s += `<path d="M${f(hx - 2)},${f(hy - 2)} l-8,-4 M${f(hx - 2)},${f(hy + 2)} l-8,4 M${f(hx - 3)},${f(hy)} l-7,0" stroke="${ZOO.stroke}" stroke-width="0.8"/>`;
      s += `<circle cx="${f(hx + 1)}" cy="${f(hy - 1.8)}" r="0.9" fill="#3a2416"/><circle cx="${f(hx + 1)}" cy="${f(hy + 1.8)}" r="0.9" fill="#3a2416"/>`;
      return s;
    },
    copepodAdult(rng) { return draw.copepod(rng, { eggs: true }); },
    puffin() {
      return `<ellipse cx="2" cy="12" rx="24" ry="30" fill="#1f1f24"/>` +
        `<ellipse cx="8" cy="20" rx="14" ry="22" fill="#f4f4f0"/>` +
        `<circle cx="-2" cy="-24" r="18" fill="#1f1f24"/>` +
        `<ellipse cx="-4" cy="-24" rx="12" ry="11" fill="#e8e8e2"/>` +
        `<path d="M-18,-28 L-44,-20 L-18,-12 Z" fill="#f26b21" stroke="#8a3a0c" stroke-width="1.2"/>` +
        `<path d="M-24,-27 L-24,-13 M-31,-24 L-31,-17" stroke="#ffd166" stroke-width="2"/>` +
        `<circle cx="-8" cy="-27" r="3" fill="#111"/>` +
        `<path d="M-6,40 l-6,10 l12,0 Z M10,40 l-2,10 l12,0 Z" fill="#f26b21"/>`;
    },
    seal() {
      return `<path d="M-50,10 Q-30,-22 10,-14 Q34,-10 46,4 Q36,18 6,18 Q-30,22 -50,10 Z" fill="#8a929a" stroke="#4b5258" stroke-width="2"/>` +
        `<path d="M-50,10 L-58,0 L-60,18 Z" fill="#6e767d"/>` +
        `<path d="M8,16 Q2,30 -10,30 Q0,22 0,16 Z" fill="#6e767d"/>` +
        `<circle cx="34" cy="-2" r="3" fill="#111"/><circle cx="46" cy="4" r="2" fill="#222"/>` +
        `<path d="M44,8 l8,2 M44,8 l7,6" stroke="#333" stroke-width="0.8"/>` +
        `<circle cx="-12" cy="0" r="3" fill="#6e767d"/><circle cx="-24" cy="6" r="2.5" fill="#6e767d"/><circle cx="4" cy="-6" r="2.5" fill="#6e767d"/>`;
    },
    sun() {
      let s = "";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        s += `<line x1="${f(Math.cos(a) * 30)}" y1="${f(Math.sin(a) * 30)}" x2="${f(Math.cos(a) * 48)}" y2="${f(Math.sin(a) * 48)}" stroke="#f4a300" stroke-width="5" stroke-linecap="round"/>`;
      }
      return s + `<circle r="26" fill="#ffd23f" stroke="#e09400" stroke-width="2.5"/>`;
    }
  };

  // Deterministic random numbers so drawings are repeatable
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  const VARIANTS = 4;
  const FLUOR_FILTER = `<filter id="pk-fluor" x="-50%" y="-50%" width="200%" height="200%">
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1  0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 2.2 0" result="red"/>
      <feGaussianBlur in="red" stdDeviation="2.5" result="glow"/>
      <feMerge><feMergeNode in="glow"/><feMergeNode in="glow"/><feMergeNode in="red"/></feMerge>
    </filter>`;

  window.PlanktonArt = {
    VARIANTS,
    has: (type) => !!draw[type],
    /** Raw SVG markup for one drawing (no <svg> wrapper). */
    markup(type, variant = 0) {
      if (!draw[type]) return `<circle r="20" fill="#ccc"/><text y="5" text-anchor="middle" font-size="12">?</text>`;
      return draw[type](mulberry32(hash(type + ":" + variant)));
    },
    /** <defs> content with one <g> per type/variant, for <use href="#pk-type-v">. */
    defs(types) {
      let s = FLUOR_FILTER;
      types.forEach((t) => {
        for (let v = 0; v < VARIANTS; v++) s += `<g id="pk-${t}-${v}">${this.markup(t, v)}</g>`;
      });
      return s;
    },
    /** A standalone <svg> (or <img> if a photo is configured) for cards. */
    icon(type, opts = {}) {
      const info = (window.PLANKTON_TYPES || {})[type] || {};
      const cls = opts.cls || "pk-icon";
      if (info.photo && !opts.drawingOnly) {
        return `<img class="${cls} pk-photo" src="${opts.root || ""}${info.photo}" alt="${info.name || type}">`;
      }
      const v = opts.variant || 0;
      return `<svg class="${cls}" viewBox="-60 -60 120 120" role="img" aria-label="${info.name || type}">${this.markup(type, v)}</svg>`;
    },
    rng: mulberry32,
    hash
  };
})();
