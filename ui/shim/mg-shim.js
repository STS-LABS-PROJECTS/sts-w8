// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// Max's mgraphics on an HTML canvas (Cairo semantics: fill / stroke consume the path), so a v8ui face written for
// Max for Live draws unchanged in the plugin's WebView. Drawn at zoom × devicePixelRatio; the face's font names
// map to Manrope (OFL), slightly smaller so its widths match the device's. Mouse events become the v8ui calls.
// The plugin window is not a Live strip: STS_PANES recompose it — each pane draws a rectangle of the strip (src, in
// the face's own units) at dst with scale s; the mouse is mapped back to strip units, so the face's code is untouched.
/* global STS_FACE_W, STS_FACE_H, STS_PANES, STS_WIN_W, STS_WIN_H */
(function () {
  const FONT_SCALE = 0.976;   // Manrope runs ≈ 2.4 % wider than the device's font at the same size
  // face font name → [family, weight, size scale, word spacing (em)]: the device's names on Manrope (narrow space:
  // +0.08 em reads like the device), the plugin panel's condensed and mono faces (all OFL, in fonts/)
  const FONTS = {
    'Ableton Sans Bold': ['Manrope', 700, FONT_SCALE, 0.08], 'Ableton Sans Medium': ['Manrope', 500, FONT_SCALE, 0.08], 'Ableton Sans Light': ['Manrope', 300, FONT_SCALE, 0.08],
    'STS Label': ['Rajdhani', 700, 1, 0], 'STS Label Semi': ['Rajdhani', 600, 1, 0], 'STS Label Med': ['Rajdhani', 500, 1, 0],
    'STS Mono': ['STSMono', 500, 1, 0], 'STS Mono Semi': ['STSMono', 600, 1, 0],
  };
  // a product may bring its own type (STS_FONT_MAP, set by its web generator before this script): same entries
  if (typeof STS_FONT_MAP !== 'undefined') Object.keys(STS_FONT_MAP).forEach((k) => { FONTS[k] = STS_FONT_MAP[k]; });
  const canvas = document.createElement('canvas'); document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let zoom = 1, cx = 0, cy = 0, fontName = 'Ableton Sans Medium', fontSize = 10, minFont = Infinity, pending = false, painter = null, noisePat = null;
  const measured = new Map();   // text widths (font string + text → width)
  const css = (r, g, b, a) => `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;
  const pat = (grad) => ({ grad, add_color_stop_rgba(t, r, g, b, a) { grad.addColorStop(Math.max(0, Math.min(1, t)), css(r, g, b, a)); } });
  const MIN_PX = 7.5;           // no text smaller than this on screen, at any zoom (the device's smallest labels are 5.8)
  // the font for the name and size chosen, worked out once per zoom; the canvas's font and word spacing are set only when
  // they change (Chromium parses a font string on every assignment, the costliest step of a frame with much text)
  const FCACHE = new Map(); let curFont = null, curWS = null;
  const fontSpec = () => {
    const z = zoom * paneScale, key = fontName + '\u0001' + fontSize + '\u0001' + z; let q = FCACHE.get(key);
    if (!q) { const f = FONTS[fontName] || FONTS['Ableton Sans Medium'], px = Math.max(fontSize * f[2], MIN_PX / z); q = { str: `${f[1]} ${px}px ${f[0]}`, ws: `${(px * f[3]).toFixed(2)}px`, scr: px * z }; if (FCACHE.size > 2000) FCACHE.clear(); FCACHE.set(key, q); }
    minFont = Math.min(minFont, q.scr); return q;
  };
  const applyFont = () => { const q = fontSpec(); if (q.str !== curFont) { ctx.font = q.str; curFont = q.str; } if (q.ws !== curWS) { ctx.wordSpacing = q.ws; curWS = q.ws; } return q; };
  const font = () => fontSpec().str;

  const PANES = typeof STS_PANES !== 'undefined' ? STS_PANES : [{ src: [0, 0, STS_FACE_W, STS_FACE_H], dst: [0, 0], s: 1 }];
  const WIN_W = typeof STS_WIN_W !== 'undefined' ? STS_WIN_W : STS_FACE_W, WIN_H = typeof STS_WIN_H !== 'undefined' ? STS_WIN_H : STS_FACE_H;
  let paneScale = 1;   // the pane being painted (text floor)
  /** window units → [strip x, strip y, pane] (a drag keeps mapping through the pane it started in) */
  function toStrip(wx, wy, pane) {
    const p = pane || PANES.find((q) => wx >= q.dst[0] && wx < q.dst[0] + q.src[2] * q.s && wy >= q.dst[1] && wy < q.dst[1] + q.src[3] * q.s) || PANES[0];
    return [p.src[0] + (wx - p.dst[0]) / p.s, p.src[1] + (wy - p.dst[1]) / p.s, p];
  }
  /** strip units → window units (where a region of the face is shown) */
  function toWindow(x, y) {
    const p = PANES.find((q) => x >= q.src[0] && x < q.src[0] + q.src[2] && y >= q.src[1] && y < q.src[1] + q.src[3]) || PANES[0];
    return [p.dst[0] + (x - p.src[0]) * p.s, p.dst[1] + (y - p.src[1]) * p.s];
  }
  function layout() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(WIN_W * zoom * dpr); canvas.height = Math.round(WIN_H * zoom * dpr); curFont = curWS = null;
    canvas.style.width = `${WIN_W * zoom}px`; canvas.style.height = `${WIN_H * zoom}px`;
  }
  const PT = { last: 0, max: 0, sum: 0, n: 0, all: [] };   // the paint times (ms), for the line's check (STS_SHIM.paintStats)
  function paintNow() {
    pending = false; if (!painter) return;
    const t0 = performance.now(); curFont = curWS = null;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of PANES) {
      const k = zoom * dpr * p.s; paneScale = p.s;
      ctx.setTransform(k, 0, 0, k, (p.dst[0] - p.src[0] * p.s) * zoom * dpr, (p.dst[1] - p.src[1] * p.s) * zoom * dpr);
      ctx.save(); ctx.beginPath(); ctx.rect(p.src[0], p.src[1], p.src[2], p.src[3]); ctx.clip(); ctx.beginPath();
      painter();
      ctx.restore(); curFont = curWS = null;
    }
    paneScale = 1;
    const dt = performance.now() - t0; PT.last = dt; PT.max = Math.max(PT.max, dt); PT.sum += dt; PT.n++; if (PT.all.length < 4000) PT.all.push(dt);
  }

  window.mgraphics = {
    size: [STS_FACE_W, STS_FACE_H], relative_coords: 0, autofill: 0, init() {},
    redraw() { if (!pending) { pending = true; requestAnimationFrame(() => { if (pending) paintNow(); }); setTimeout(() => { if (pending) paintNow(); }, 50); } },   // rAF, or a timer where frames do not run (hidden window, headless)
    set_source_rgba(r, g, b, a) { ctx.fillStyle = ctx.strokeStyle = css(r, g, b, a ?? 1); },
    set_source(p) { ctx.fillStyle = ctx.strokeStyle = p.grad; },
    pattern_create_linear(x1, y1, x2, y2) { return pat(ctx.createLinearGradient(x1, y1, x2, y2)); },
    pattern_create_radial(x1, y1, r1, x2, y2, r2) { return pat(ctx.createRadialGradient(x1, y1, r1, x2, y2, r2)); },
    // a glow behind what is drawn next (canvas shadow, scaled with the zoom); glow(0) turns it off — plugin faces only
    glow(blur, r, g, b, a) { ctx.shadowBlur = blur * zoom * (window.devicePixelRatio || 1); ctx.shadowColor = blur ? css(r, g, b, a ?? 1) : 'transparent'; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; },
    // plugin faces only (the W8's v3 kit): a soft shadow under what is drawn next, dy down (shadow(0) turns it off);
    // canvas shadows are in device pixels, so blur and offset follow the zoom like the glow
    shadow(blur, dy, r, g, b, a) { const k = zoom * (window.devicePixelRatio || 1); ctx.shadowBlur = blur * k; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = blur ? (dy || 0) * k : 0; ctx.shadowColor = blur ? css(r, g, b, a ?? 1) : 'transparent'; },
    // a hole in the face: what lies under the canvas shows through it (the W8's WebGL screen)
    clear_rect(x, y, w, h) { ctx.clearRect(x, y, w, h); },
    // what is drawn next stays inside this rectangle, until restore() (call save() first)
    clip_rect(x, y, w, h) { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.beginPath(); },
    // what is drawn next at this opacity, until restore() (call save() first)
    set_alpha(a) { ctx.globalAlpha = Math.max(0, Math.min(1, a)); },
    // a display sunk into the panel: a shadow along the inside of a rounded rectangle
    inset(x, y, w, h, r, blur, a) {
      const k = zoom * (window.devicePixelRatio || 1);
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
      ctx.shadowBlur = blur * k; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = k; ctx.shadowColor = `rgba(0,0,0,${a ?? 0.9})`; ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.rect(x - 60, y - 60, w + 120, h + 120); ctx.roundRect(x, y, w, h, r); ctx.fill('evenodd');
      ctx.restore(); ctx.beginPath();
    },
    // a fine grain over a rectangle (a panel's surface), at opacity a
    noise(x, y, w, h, a) {
      if (!noisePat) { const n = document.createElement('canvas'); n.width = n.height = 160; const nc = n.getContext('2d'), im = nc.createImageData(160, 160);
        for (let i = 0; i < im.data.length; i += 4) { const v = Math.random(); im.data[i] = im.data[i + 1] = im.data[i + 2] = v * 255; im.data[i + 3] = v * 255; }
        nc.putImageData(im, 0, 0); noisePat = ctx.createPattern(n, 'repeat'); }
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = noisePat; ctx.fillRect(x, y, w, h); ctx.restore(); ctx.beginPath();
    },
    new_path() { ctx.beginPath(); }, move_to(x, y) { ctx.moveTo(x, y); cx = x; cy = y; }, line_to(x, y) { ctx.lineTo(x, y); cx = x; cy = y; },
    curve_to(a, b, c, d, x, y) { ctx.bezierCurveTo(a, b, c, d, x, y); cx = x; cy = y; },
    arc(x, y, r, a0, a1) { ctx.arc(x, y, r, a0, a1, false); }, arc_negative(x, y, r, a0, a1) { ctx.arc(x, y, r, a0, a1, true); },
    rectangle(x, y, w, h) { ctx.rect(x, y, w, h); }, close_path() { ctx.closePath(); },
    fill() { ctx.fill(); ctx.beginPath(); }, fill_preserve() { ctx.fill(); }, stroke() { ctx.stroke(); ctx.beginPath(); }, stroke_preserve() { ctx.stroke(); },
    set_line_width(w) { ctx.lineWidth = w; }, set_line_cap(c) { ctx.lineCap = c; }, set_line_join(j) { ctx.lineJoin = j; },
    select_font_face(f) { fontName = f; }, set_font_size(s) { fontSize = s; },
    show_text(t) { applyFont(); ctx.fillText(t, cx, cy); },
    // widths are remembered per font and text: letter-spaced labels measure each letter, every frame
    text_measure(t) { const q = fontSpec(), key = q.str + '\u0001' + q.ws + '\u0001' + t; let w = measured.get(key); if (w === undefined) { applyFont(); w = ctx.measureText(t).width; if (measured.size > 30000) measured.clear(); measured.set(key, w); } return [w, fontSize]; },
    save() { ctx.save(); }, restore() { ctx.restore(); curFont = curWS = null; }, translate(x, y) { ctx.translate(x, y); }, rotate(a) { ctx.rotate(a); }, scale(x, y) { ctx.scale(x, y); },
  };

  /** connects the face: paint function + v8ui mouse handlers */
  window.STS_SHIM = {
    canvas,
    attach(ui) {
      painter = ui.paint; layout();
      let down = false, last = -1e9, lastX = -99, lastY = -99, dragPane = null;
      const pos = (e, pane) => { const r = canvas.getBoundingClientRect(); return toStrip((e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom, pane); };
      const mods = (e) => [e.ctrlKey || e.metaKey ? 1 : 0, e.shiftKey ? 1 : 0];
      canvas.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return; down = true; const [x, y, pane] = pos(e), [c, s] = mods(e); dragPane = pane;
        const t = performance.now(), near = Math.abs(x - lastX) < 4 && Math.abs(y - lastY) < 4;
        // as Max: the second click of a double-click (same spot, within 350 ms) is ondblclick
        if (t - last < 350 && near && ui.ondblclick) { ui.ondblclick(x, y); last = -1e9; } else { last = t; lastX = x; lastY = y; ui.onclick(x, y, 1, c, s); }
        e.preventDefault();
      });
      window.addEventListener('mousemove', (e) => { const [x, y] = pos(e, down ? dragPane : null), [c, s] = mods(e); if (down) ui.ondrag(x, y, 1, c, s); else if (e.target === canvas && ui.onidle) ui.onidle(x, y); });
      window.addEventListener('mouseup', (e) => { if (!down) return; down = false; const [x, y] = pos(e, dragPane); ui.ondrag(x, y, 0, 0, 0); if (window.STS_BRIDGE) STS_BRIDGE.endGestures(); });
      canvas.addEventListener('mouseleave', () => { if (!down && ui.onidleout) ui.onidleout(); });
      canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); if (ui.onright) { const [x, y] = pos(e); ui.onright(x, y); window.mgraphics.redraw(); } });
      window.addEventListener('keydown', (e) => { if (ui.onkey && ui.onkey(e.key, e.ctrlKey || e.metaKey ? 1 : 0, e.shiftKey ? 1 : 0)) { e.preventDefault(); window.mgraphics.redraw(); } });
      canvas.addEventListener('wheel', (e) => { if (!ui.onwheel) return; const [x, y] = pos(e); ui.onwheel(x, y, e.deltaY < 0 ? 1 : -1, e.shiftKey ? 1 : 0); e.preventDefault(); }, { passive: false });
      window.addEventListener('resize', () => { layout(); window.mgraphics.redraw(); });
      window.mgraphics.redraw();
    },
    /** a text field over the face (x, y, w, h in face units) holding `value`; Enter → done(text), Esc / click away cancels */
    editText(x, y, w, h, value, done) {
      const old = document.getElementById('sts-edit'); if (old) old.remove();
      const [wx, wy] = toWindow(x, y), r = canvas.getBoundingClientRect(), inp = document.createElement('input');
      inp.id = 'sts-edit'; inp.value = value; inp.spellcheck = false;
      Object.assign(inp.style, { position: 'absolute', left: `${r.left + window.scrollX + wx * zoom}px`, top: `${r.top + window.scrollY + wy * zoom}px`, width: `${w * zoom}px`, height: `${h * zoom}px`,
        boxSizing: 'border-box', font: `500 ${Math.round(12 * zoom)}px STSMono`, textAlign: 'center', color: '#e2e8eb', background: '#181c1f', border: `1px solid ${typeof STS_EDIT_ACCENT !== 'undefined' ? STS_EDIT_ACCENT : '#baf451'}`, borderRadius: '3px', outline: 'none', padding: '0' });
      let closed = false; const close = (ok) => { if (closed) return; closed = true; const t = inp.value; inp.remove(); if (ok) done(t); window.mgraphics.redraw(); };
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') close(true); else if (e.key === 'Escape') close(false); });
      inp.addEventListener('blur', () => close(false));
      document.body.appendChild(inp); inp.focus(); inp.select();
    },
    redraw() { window.mgraphics.redraw(); },
    paintStats(reset) { const o = { last: PT.last, max: PT.max, avg: PT.n ? PT.sum / PT.n : 0, n: PT.n, all: PT.all.slice() }; if (reset) { PT.max = 0; PT.sum = 0; PT.n = 0; PT.all = []; } return o; },
    paintSync() { paintNow(); },
    setCursor(c) { if (canvas.style.cursor !== c) canvas.style.cursor = c; },
    setZoom(z) { zoom = z; minFont = Infinity; layout(); window.mgraphics.redraw(); },
    zoom: () => zoom,
    toWindow, toStrip, size: () => [WIN_W, WIN_H],
    minFontPx: () => minFont,
  };
})();
