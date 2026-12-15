/*
 * Shared helpers: page header + activity switcher, random numbers, sample
 * (scene) generation and drawing, click-to-mark "pens", and simple charts.
 * Plain browser JavaScript – no build step, works from file:// or GitHub Pages.
 */
(function () {
  const ROOT = document.body.dataset.root || "";
  const SVGNS = "http://www.w3.org/2000/svg";

  /* ---------------- small utilities ---------------- */
  const U = {
    root: ROOT,
    $: (sel, el = document) => el.querySelector(sel),
    $$: (sel, el = document) => Array.from(el.querySelectorAll(sel)),
    el(tag, attrs = {}, html = "") {
      const e = document.createElement(tag);
      for (const k in attrs) {
        if (k === "class") e.className = attrs[k];
        else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]);
        else e.setAttribute(k, attrs[k]);
      }
      if (html) e.innerHTML = html;
      return e;
    },
    rng(seed) { return PlanktonArt.rng(typeof seed === "number" ? seed : PlanktonArt.hash(String(seed))); },
    newSeed() { return Math.floor(Math.random() * 1e9); },
    shuffle(arr, rng = Math.random) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    pick: (arr, rng = Math.random) => arr[Math.floor(rng() * arr.length)],
    name: (type) => (PLANKTON_TYPES[type] || {}).name || type,
    /** The name mid-sentence: "bristle worm larva (Platynereis)". */
    lname: (type) => { const n = U.name(type); return n.charAt(0).toLowerCase() + n.slice(1); },
    /** More than one: "boat diatoms", but "horned plankton". */
    lnames: (type) => { const n = U.lname(type); return /plankton$/.test(n) ? n : n + "s"; },
    /** A small "Full name: …" note, or "" if the type has no other name. */
    fullName: (type) => { const f = U.info(type).fullName; return f ? `<span class="full-name">Full name: ${f.toLowerCase()}</span>` : ""; },
    /** Types from `preferred` that are in `pool`, topped up from the rest of `pool`, at most n. */
    prefer(preferred, pool, n = Infinity) {
      return preferred.filter((t) => pool.includes(t)).concat(pool.filter((t) => !preferred.includes(t))).slice(0, n);
    },
    /** Whether an activity can run with the given lists (default: the included types). */
    activityReady(act, lists = PLANKTON_LISTS) {
      return !act || !act.needs || !!act.needs(lists);
    },
    /** An activity's home-page icon: its own if that type is included, otherwise an included one. */
    activityIcon(act) {
      const all = PLANKTON_ALL_LISTS.plankton.concat(PLANKTON_ALL_LISTS.notPlankton);
      const mine = PLANKTON_LISTS.plankton.concat(PLANKTON_LISTS.notPlankton);
      if (!all.includes(act.icon) || mine.includes(act.icon) || !PLANKTON_LISTS.plankton.length) return act.icon;
      const pool = PLANKTON_LISTS.plankton;
      return pool[PlanktonArt.hash(act.id) % pool.length];
    },
    /**
     * Call first in an activity's script. If the included types can't support
     * this activity, shows a note instead and returns false.
     */
    ready() {
      const act = ACTIVITIES.find((a) => a.id === document.body.dataset.activity);
      if (U.activityReady(act)) return true;
      U.$("main").innerHTML = `<div class="panel"><h2>This activity is switched off</h2>
        <p>It needs ${act.needsText}, and the plankton chosen for this site don't include enough.</p>
        <p class="hint">Staff: change <code>PLANKTON_INCLUDED</code> in <code>data/plankton-types.js</code> to switch it back on.</p>
        <p><a class="btn" href="${ROOT}index.html">See all activities</a></p></div>`;
      return false;
    },
    info: (type) => PLANKTON_TYPES[type] || {},
    store: {
      get(k, d) { try { const v = localStorage.getItem("plankton:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem("plankton:" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
    },
    /** Friendly feedback banner. kind: good | try | info */
    say(target, msg, kind = "info") {
      const box = typeof target === "string" ? U.$(target) : target;
      if (!box) return;
      box.className = "feedback " + kind;
      box.innerHTML = msg;
    },
    svgPoint(svg, evt) {
      const pt = svg.createSVGPoint();
      pt.x = evt.clientX; pt.y = evt.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
  };
  window.U = U;

  /* ---------------- header & activity switcher ---------------- */
  function buildHeader() {
    const current = document.body.dataset.activity;
    if (!current) return;
    const act = ACTIVITIES.find((a) => a.id === current) || { title: document.title };
    const bar = U.el("header", { class: "topbar" });
    bar.appendChild(U.el("a", { class: "home", href: ROOT + "index.html" }, "&#8962; All activities"));
    const sel = U.el("select", { "aria-label": "Switch activity" });
    ACTIVITIES.filter((a) => a.id === current || U.activityReady(a)).forEach((a) => {
      const o = U.el("option", { value: a.id }, a.title);
      if (a.id === current) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", () => { location.href = ROOT + "activities/" + sel.value + ".html"; });
    bar.appendChild(U.el("h1", {}, act.title));
    bar.appendChild(sel);
    document.body.prepend(bar);
    document.title = act.title + " – Plankton lab";
  }

  /* Shared hidden <defs> holding every drawing once */
  function buildDefs() {
    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute"; svg.style.overflow = "hidden";
    const types = Object.keys(PLANKTON_TYPES).filter((t) => PlanktonArt.has(t));
    svg.innerHTML = "<defs>" + PlanktonArt.defs(types) + "</defs>";
    document.body.appendChild(svg);
  }

  /* ---------------- samples ("scenes") ---------------- */
  const Scene = {
    /**
     * mix: [{type, count}]  – how many of each type
     * opts: {seed, width, height, size (px for a scale-1 organism), patchy, spread}
     */
    generate(mix, opts = {}) {
      const W = opts.width || 1000, H = opts.height || 700;
      const rng = U.rng(opts.seed || U.newSeed());
      const size = opts.size || 60;
      const items = [];
      const list = [];
      mix.forEach((m) => { for (let i = 0; i < m.count; i++) list.push(m.type); });
      const order = U.shuffle(list, rng);
      // patches for clumpy samples
      const patches = [];
      if (opts.patchy) {
        const n = 3 + Math.floor(rng() * 2);
        for (let i = 0; i < n; i++) patches.push([W * (0.15 + 0.7 * rng()), H * (0.15 + 0.7 * rng())]);
      }
      const gauss = () => { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
      order.forEach((type, idx) => {
        const info = PLANKTON_TYPES[type] || {};
        const scale = (size / 100) * (info.scene || 1) * (0.85 + rng() * 0.3);
        const r = 48 * scale;
        let best = null, bestScore = -Infinity;
        const tries = opts.tries || 40;
        for (let t = 0; t < tries; t++) {
          let x, y;
          if (patches.length && rng() < 0.8) {
            const p = patches[Math.floor(rng() * patches.length)];
            x = p[0] + gauss() * W * (opts.spread || 0.1);
            y = p[1] + gauss() * H * (opts.spread || 0.1);
          } else { x = rng() * W; y = rng() * H; }
          x = Math.min(W - r * 0.4, Math.max(r * 0.4, x));
          y = Math.min(H - r * 0.4, Math.max(r * 0.4, y));
          // score = clearance to nearest neighbour
          let clear = Infinity;
          for (const it of items) {
            const d = Math.hypot(it.x - x, it.y - y) - (it.r + r) * 0.75;
            if (d < clear) clear = d;
          }
          if (clear > 0) { best = [x, y]; break; }
          if (clear > bestScore) { bestScore = clear; best = [x, y]; }
        }
        items.push({ id: idx, type, variant: Math.floor(rng() * PlanktonArt.VARIANTS), x: best[0], y: best[1], rot: rng() * 360, scale, r });
      });
      return { width: W, height: H, items };
    },

    /** Draw a scene into an <svg>. opts: {fluor, background, filter(item)} */
    render(svg, scene, opts = {}) {
      svg.setAttribute("viewBox", `0 0 ${scene.width} ${scene.height}`);
      svg.classList.add("scene");
      const bgId = "bg" + Math.floor(Math.random() * 1e6);
      let s = "";
      if (scene.image) {
        // a real photo: draw the picture; items are invisible click targets
        s += `<image href="${scene.image}" width="${scene.width}" height="${scene.height}" preserveAspectRatio="none"/>`;
        s += `<g class="items"></g><g class="overlay"></g><g class="marks"></g>`;
        svg.innerHTML = s;
        return svg;
      }
      if (opts.fluor) {
        s += `<rect width="${scene.width}" height="${scene.height}" fill="#05060a"/>`;
      } else {
        s += `<defs><radialGradient id="${bgId}" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#f3f8f7"/><stop offset="0.75" stop-color="#dcebea"/><stop offset="1" stop-color="#c3d6d6"/></radialGradient></defs>`;
        s += `<rect width="${scene.width}" height="${scene.height}" fill="url(#${bgId})"/>`;
        const rng = U.rng(scene.width * 7 + scene.items.length);
        for (let i = 0; i < 160; i++) s += `<circle cx="${(rng() * scene.width).toFixed(0)}" cy="${(rng() * scene.height).toFixed(0)}" r="${(rng() * 1.6 + 0.4).toFixed(1)}" fill="#7d8f8c" opacity="${(rng() * 0.35).toFixed(2)}"/>`;
      }
      s += `<g class="items">`;
      scene.items.forEach((it) => {
        if (opts.filter && !opts.filter(it)) return;
        if (opts.fluor && (PLANKTON_TYPES[it.type] || {}).group !== "phyto") return;
        const filt = opts.fluor ? ` filter="url(#pk-fluor)"` : "";
        s += `<use href="#pk-${it.type}-${it.variant}" data-id="${it.id}"${filt} transform="translate(${it.x.toFixed(1)},${it.y.toFixed(1)}) rotate(${it.rot.toFixed(0)}) scale(${it.scale.toFixed(3)})"/>`;
      });
      s += `</g><g class="overlay"></g><g class="marks"></g>`;
      svg.innerHTML = s;
      return svg;
    },

    /** Turn an entry from data/scenes.js into a scene */
    fromPhoto(entry) {
      return {
        width: entry.width, height: entry.height, image: ROOT + entry.image, name: entry.name,
        items: entry.items.map((p, i) => ({ id: i, type: p.type || "plankton", x: p.x, y: p.y, r: p.r || 20, rot: 0, scale: 1, variant: 0 }))
      };
    },

    /** The item under a point (scene coordinates), or null */
    hit(scene, x, y, filter) {
      let best = null, bestD = Infinity;
      scene.items.forEach((it) => {
        if (filter && !filter(it)) return;
        const d = Math.hypot(it.x - x, it.y - y) / it.r;
        if (d < 1.05 && d < bestD) { bestD = d; best = it; }
      });
      return best;
    },

    /** Draw a cols x rows grid into the overlay layer */
    grid(svg, scene, cols, rows, opts = {}) {
      const g = svg.querySelector(".overlay");
      const w = scene.width / cols, h = scene.height / rows;
      let s = "";
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        s += `<rect class="cell" data-c="${c}" data-r="${r}" x="${c * w}" y="${r * h}" width="${w}" height="${h}"/>`;
        if (opts.labels) s += `<text class="cell-label" x="${c * w + 8}" y="${r * h + 24}">${String.fromCharCode(65 + r)}${c + 1}</text>`;
      }
      g.innerHTML = s;
      return { w, h };
    },

    cellOf(scene, cols, rows, it) {
      return [Math.min(cols - 1, Math.floor(it.x / (scene.width / cols))), Math.min(rows - 1, Math.floor(it.y / (scene.height / rows)))];
    }
  };
  window.Scene = Scene;

  /* ---------------- click-to-mark pens ---------------- */
  /**
   * pens: [{id, label, color, icon?, match(item) -> bool}]
   * Clicking a drawn thing marks it with the chosen pen (click again to remove).
   */
  class Tagger {
    constructor(svg, scene, pens, opts = {}) {
      this.svg = svg; this.scene = scene; this.pens = pens; this.opts = opts;
      this.pen = pens[0].id; this.marks = new Map(); this.locked = false;
      svg.addEventListener("pointerdown", (e) => this.click(e));
      this.draw();
    }
    setPen(id) { this.pen = id; }
    click(e) {
      if (this.locked) return;
      const p = U.svgPoint(this.svg, e);
      const it = Scene.hit(this.scene, p.x, p.y, this.opts.clickable);
      if (!it) { this.opts.onMiss && this.opts.onMiss(p); return; }
      if (this.marks.get(it.id) === this.pen) this.marks.delete(it.id);
      else this.marks.set(it.id, this.pen);
      this.draw();
      this.opts.onChange && this.opts.onChange(this.counts());
    }
    counts() {
      const c = {}; this.pens.forEach((p) => (c[p.id] = 0));
      this.marks.forEach((pen) => c[pen]++);
      return c;
    }
    truth() {
      const c = {}; this.pens.forEach((p) => (c[p.id] = this.scene.items.filter((it) => p.match(it)).length));
      return c;
    }
    draw(check) {
      const g = this.svg.querySelector(".marks");
      const penById = Object.fromEntries(this.pens.map((p) => [p.id, p]));
      let s = "";
      const k = this.opts.markScale || 1;
      this.marks.forEach((pen, id) => {
        const it = this.scene.items[id], p = penById[pen];
        const ok = p.match(it);
        s += `<circle class="mark" cx="${it.x}" cy="${it.y}" r="${it.r * 0.8}" stroke="${p.color}" stroke-width="${5 * k}"/>`;
        s += `<circle cx="${it.x}" cy="${it.y}" r="${7 * k}" fill="${p.color}" stroke="#fff" stroke-width="${2 * k}"/>`;
        if (check && !ok) s += `<text class="cross" x="${it.x}" y="${it.y - it.r * 0.8}" font-size="${36 * k}">✗</text>`;
      });
      if (check) {
        this.scene.items.forEach((it) => {
          const want = this.pens.find((p) => p.match(it));
          if (want && this.marks.get(it.id) !== want.id) {
            s += `<circle class="missed" cx="${it.x}" cy="${it.y}" r="${it.r * 0.85}" stroke="${want.color}" stroke-width="${4 * k}"/>`;
          }
        });
      }
      g.innerHTML = s;
    }
    /** Returns per-pen {marked, correct, wrong, missed, truth} and shows the answers */
    check() {
      const res = {};
      this.pens.forEach((p) => (res[p.id] = { marked: 0, correct: 0, wrong: 0, missed: 0, truth: 0 }));
      this.scene.items.forEach((it) => {
        const want = this.pens.find((p) => p.match(it));
        const got = this.marks.get(it.id);
        if (want) res[want.id].truth++;
        if (got) { res[got].marked++; if (want && want.id === got) res[got].correct++; else res[got].wrong++; }
        if (want && got !== want.id) res[want.id].missed++;
      });
      this.draw(true);
      return res;
    }
    reset() { this.marks.clear(); this.locked = false; this.draw(); }
  }
  window.Tagger = Tagger;

  /* ---------------- simple, child-friendly charts ---------------- */
  const Charts = {
    /** rows: [{label, value, color, icon, compare?}] ; opts {pictogram, max, unit} */
    bars(container, rows, opts = {}) {
      const max = Math.max(opts.max || 0, ...rows.map((r) => Math.max(r.value, r.compare || 0)), 1);
      let h = `<div class="chart ${opts.pictogram ? "pictogram" : ""}">`;
      rows.forEach((r) => {
        h += `<div class="chart-row"><div class="chart-label">${r.icon ? PlanktonArt.icon(r.icon, { cls: "chart-icon", root: ROOT }) : ""}<span>${r.label}</span></div><div class="chart-track">`;
        if (opts.pictogram) {
          for (let i = 0; i < r.value; i++) h += `<span class="picto" style="background:${r.color}"></span>`;
        } else {
          h += `<div class="chart-bar" style="width:${(100 * r.value) / max}%;background:${r.color}"></div>`;
          if (r.compare !== undefined) h += `<div class="chart-compare" style="left:${(100 * r.compare) / max}%" title="Answer: ${r.compare}"></div>`;
        }
        h += `</div><div class="chart-value">${r.value}${r.compare !== undefined ? ` <small>(answer ${r.compare})</small>` : ""}</div></div>`;
      });
      container.innerHTML = h + "</div>";
    },
    /** groups: [{label, values:{seriesId:value}}], series: [{id,label,color}] */
    grouped(container, groups, series) {
      const max = Math.max(1, ...groups.flatMap((g) => series.map((s) => g.values[s.id] || 0)));
      let h = `<div class="gchart"><div class="gchart-legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${s.label}</span>`).join("")}</div><div class="gchart-body">`;
      groups.forEach((g) => {
        h += `<div class="gchart-group"><div class="gchart-bars">`;
        series.forEach((s) => {
          const v = g.values[s.id];
          h += `<div class="gchart-col"><span class="gchart-num">${v === undefined ? "?" : v}</span><div class="gchart-bar" style="height:${v ? (160 * v) / max : 0}px;background:${s.color}"></div></div>`;
        });
        h += `</div><div class="gchart-label">${g.label}</div></div>`;
      });
      container.innerHTML = h + "</div></div>";
    }
  };
  window.Charts = Charts;

  /* Cards used by sorting / matching activities */
  window.Card = function (type, opts = {}) {
    const c = U.el("div", { class: "card " + (opts.cls || ""), "data-type": type, tabindex: "0" });
    c.innerHTML = PlanktonArt.icon(type, { root: ROOT, variant: opts.variant || 0 }) + (opts.noLabel ? "" : `<div class="card-label">${opts.label || U.name(type)}</div>`);
    return c;
  };

  /* While we choose what goes in. Delete this (and .dev-banner in style.css) for the final version. */
  function buildDevBanner() {
    document.body.prepend(U.el("div", { class: "dev-banner", role: "note" },
      "<b>In development</b> – deciding on selection of plankton and activities, the final page will be a subset of this"));
  }

  buildDefs();
  buildHeader();
  buildDevBanner();
})();
