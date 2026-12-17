(() => {
  "use strict";

  const host = document.querySelector(".bg");
  if (!host) return;

  const debug = new URLSearchParams(location.search).has("debug");
  const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");

  let panel = null;
  if (debug) {
    panel = document.createElement("pre");
    panel.style.cssText =
      "position:fixed;left:12px;bottom:12px;z-index:9;margin:0;padding:10px 12px;" +
      "background:#1a130b;color:#f2bd5c;border:1px solid #c97b18;" +
      "font:12px/1.55 ui-monospace,monospace;white-space:pre-wrap;max-width:calc(100vw - 48px)";
    panel.textContent = "bg debug\n";
    document.body.appendChild(panel);
  }

  const log = (line) => {
    console.log("[bg]", line);
    if (panel) panel.textContent += line + "\n";
  };

  addEventListener("error", (e) => log("error: " + (e.message || e.type)));

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;" +
    "pointer-events:none;z-index:-1;opacity:.72";
  host.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    log("canvas2d: missing");
    return;
  }

  const CELL = 11;
  const RAMP = " .:-=+*#";
  const LEVELS = [0.15, 0.33, 0.68, 1];
  let COLORS = [];

  function readAccent() {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue("--topo-rgb")
      .trim();
    const parts = raw.split(/[\s,]+/).map(Number);
    return parts.length === 3 && parts.every((n) => Number.isFinite(n))
      ? parts
      : [110, 255, 56];
  }

  function rebuildPalette() {
    const base = readAccent();
    COLORS = LEVELS.map((k) =>
      base.map((c) => Math.round(c * k))
    );
  }

  rebuildPalette();

  const FRAME_MS = 50;
  const SPEED = 0.4;

  let cols = 0;
  let rows = 0;
  let dpr = 1;
  let mask = new Float32Array(0);
  let field = new Float32Array(0);
  let atlas = [];
  let rects = [];
  let rectsDirty = true;
  let t = 0;
  let last = 0;
  let acc = 0;
  let raf = 0;
  let painted = false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const fract = (v) => v - Math.floor(v);
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (a, b, v) => {
    const x = clamp((v - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };

  function hash(x, y) {
    let n = fract(123.34 * x);
    let o = fract(456.21 * y);
    const a = n * (n + 45.32) + o * (o + 45.32);
    n += a;
    o += a;
    return fract(n * o);
  }

  function noise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = lerp(hash(ix, iy), hash(ix + 1, iy), sx);
    const b = lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), sx);
    return lerp(a, b, sy);
  }

  function fbm(x, y) {
    let v = 0;
    let amp = 0.5;
    for (let i = 0; i < 4; i++) {
      v += amp * noise(x, y);
      x = 2.03 * x + 1.7;
      y = 2.03 * y + 9.2;
      amp *= 0.5;
    }
    return v;
  }

  function colorAt(v) {
    const x = clamp(v, 0, 1) * (COLORS.length - 1);
    const i = Math.min(COLORS.length - 2, Math.floor(x));
    const f = x - i;
    const a = COLORS[i];
    const b = COLORS[i + 1];
    return `rgb(${Math.round(lerp(a[0], b[0], f))} ${Math.round(
      lerp(a[1], b[1], f)
    )} ${Math.round(lerp(a[2], b[2], f))})`;
  }

  function buildAtlas() {
    atlas = RAMP.split("").map((ch, i) => {
      const size = Math.max(1, Math.round(CELL * dpr));
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const g = c.getContext("2d");
      if (!g || i === 0) return c;
      g.font = `${Math.round(CELL * 0.86 * dpr)}px "JetBrains Mono", ui-monospace, monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = colorAt(i / (RAMP.length - 1));
      g.fillText(ch, size / 2, size / 2 + size * 0.04);
      return c;
    });
  }

  function measureRects() {
    rects = [];
    for (const el of document.querySelectorAll("[data-clear]")) {
      for (const r of el.getClientRects()) {
        rects.push({
          left: r.left,
          top: r.top,
          width: r.width,
          height: r.height,
        });
      }
    }
  }

  function buildMask() {
    mask = new Float32Array(cols * rows).fill(1);
    const PAD = 6;
    const SOFT = 34;
    const STRENGTH = 0.92;

    for (const r of rects) {
      const x0 = Math.max(0, Math.floor((r.left - PAD - SOFT) / CELL));
      const x1 = Math.min(cols - 1, Math.ceil((r.left + r.width + PAD + SOFT) / CELL));
      const y0 = Math.max(0, Math.floor((r.top - PAD - SOFT) / CELL));
      const y1 = Math.min(rows - 1, Math.ceil((r.top + r.height + PAD + SOFT) / CELL));

      for (let row = y0; row <= y1; row++) {
        const cy = (row + 0.5) * CELL;
        for (let col = x0; col <= x1; col++) {
          const cx = (col + 0.5) * CELL;
          const dx = Math.max(r.left - PAD - cx, 0, cx - (r.left + r.width + PAD));
          const dy = Math.max(r.top - PAD - cy, 0, cy - (r.top + r.height + PAD));
          const d = Math.sqrt(dx * dx + dy * dy);
          const k = 1 - smooth(0, SOFT, d);
          const m = 1 - STRENGTH * k;
          const i = row * cols + col;
          if (m < mask[i]) mask[i] = m;
        }
      }
    }
  }

  function render(time) {
    if (!cols || !rows || !atlas.length) return;

    if (rectsDirty) {
      measureRects();
      buildMask();
      rectsDirty = false;
    }

    const w = cols * CELL;
    const h = rows * CELL;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const t2 = 0.16 * time;
    const scale = 2.2;
    const steps = RAMP.length - 1;

    for (let row = 0; row < rows; row++) {
      const y = ((row + 0.5) / rows - 0.5) * scale * 1.22;
      for (let col = 0; col < cols; col++) {
        const x = ((col + 0.5) / cols - 0.5) * scale;
        const n1 = 0.88 * noise(0.78 * x + 0.45 * t2 + 11.7, 0.78 * y - 0.32 * t2 + 11.7);
        const n2 = 0.88 * noise(0.78 * x - 0.35 * t2 + 7.1, 0.78 * y + 0.42 * t2 + 11.7);
        field[row * cols + col] = clamp(1.24 * fbm(x + n1, y + n2) - 0.08, 0, 1);
      }
    }

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col;
        const s = field[i];
        const sx = col > 0 && col < cols - 1 ? field[i + 1] - field[i - 1] : 0;
        const sy = row > 0 && row < rows - 1 ? field[i + cols] - field[i - cols] : 0;
        const g = Math.max(Math.abs(sx) + Math.abs(sy), 1e-4);

        const u =
          1 -
          smooth(0.3, 1.35, Math.abs(fract(8.5 * s + 0.5) - 0.5) / (8.5 * g));
        const y2 =
          1 -
          smooth(0.35, 1.45, Math.abs(fract(2.125 * s + 0.5) - 0.5) / (2.125 * g));

        const v =
          clamp(0.22 * smooth(0.26, 0.92, s) + 0.54 * u + 0.42 * y2, 0, 1) *
          mask[i];
        const level = Math.round(v * steps);
        if (level <= 0) continue;
        ctx.drawImage(atlas[level], col * CELL, row * CELL, CELL, CELL);
      }
    }

    painted = true;
    canvas.dataset.painted = "1";
  }

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;

    dpr = Math.min(2, window.devicePixelRatio || 1);
    cols = Math.ceil(w / CELL);
    rows = Math.ceil(h / CELL);
    field = new Float32Array(cols * rows);
    canvas.width = Math.round(cols * CELL * dpr);
    canvas.height = Math.round(rows * CELL * dpr);
    buildAtlas();
    rectsDirty = true;
    render(t);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    if (!last) last = now;
    const dt = Math.min(200, now - last);
    last = now;
    acc += dt;
    if (acc < FRAME_MS) return;
    acc = 0;
    t += (dt / 1000) * SPEED;
    render(t);
  }

  function start() {
    last = 0;
    acc = 0;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  addEventListener("scroll", () => {
    rectsDirty = true;
  }, { passive: true });
  addEventListener("resize", resize);
  addEventListener("themechange", () => {
    rebuildPalette();
    buildAtlas();
    rectsDirty = true;
    render(t);
  });
  document.addEventListener("visibilitychange", () => {
    last = 0;
  });
  reduceQuery.addEventListener("change", () => {
    if (reduceQuery.matches) {
      stop();
      render(t);
    } else {
      start();
    }
  });

  resize();
  render(0);

  if (!reduceQuery.matches) start();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready
      .then(() => {
        buildAtlas();
        render(t);
      })
      .catch(() => {});
  }

  log("renderer: local canvas2d");
  log(`cells: ${cols}x${rows}`);

  if (debug) {
    const t0 = performance.now();
    render(t);
    log(`frame: ${Math.round(performance.now() - t0)}ms`);
    setTimeout(() => log("painted: " + (painted ? "yes" : "no")), 500);
  }
})();
