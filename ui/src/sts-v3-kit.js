// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The STS line's v3 kit (first made for STS-W8): a dark case on top — header, a
// phosphor screen whose overlays follow the touch, page keys, Quick Controls — over a light silkscreened deck. Knobs,
// keys with LEDs, sunk displays, silkscreened titles, steppers, fields, faders, the OUT meter, motion (GSAP) and the page
// skeleton v3Page(screen, deck). A product's face sets V3P (its name and colours) before this file and supplies its own
// data and hooks (V3PAGES, QC / QC_NAMES / V3QCLAB, v3ProductTouchKind, its pages). Names start with v3 / V3: the closure
// is shared with the device's code.
var V3P = typeof V3P !== 'undefined' ? V3P : { name: 'W8', screen: '#ffb600', deep: '#d98a00', light: '#ffe7b3' };
// ---- tokens: the light panel --------------------------------------------------------------------------------------------
var V3C = {
  caseTop: hx('#15191c'), caseBot: hx('#0d1013'), caseInk: hx('#f2f5f3'), caseDim: hx('#7f888e'), hbtn: hx('#1d2226'), hbtnHot: hx('#2a3035'), hbtnEdge: hx('#2c3237'), hbtnInk: hx('#c8ced2'),
  qcCap: hx('#121518'), qcTrack: hx('#2a3035'), qcPtr: hx('#f2f5f3'), qcLab: hx('#8b949b'), qcVal: hx('#f2f5f3'), pageBtn: hx('#1d2226'), pageInk: hx('#c8ced2'), ledDark: hx('#33393e'),
  deckTop: hx('#dcd8d0'), deckBot: hx('#cbc6bd'), ink: hx('#1f2226'), inkHot: hx('#000000'), dim: hx('#696c70'), label: hx('#2a2d31'), value: hx('#121417'),
  tick: hx('#3a3d41'), track: hx('#bab5ac'), arc: hx(V3P.deep), cap: hx('#1b1d20'), ptr: hx('#f4f2ee'), btn: hx('#e8e4dd'), btnSel: hx('#d4cfc6'), btnEdge: hx('#a9a49b'),
  btnInk: hx('#2a2d31'), btnInkOn: hx('#141618'), ledOff: hx('#a29d93'), ledOn: hx(V3P.led || '#ffa400'), lip: hx('#f4f1eb'), screw: hx('#b8b3aa'), lcd: hx('#080706'),
  amber: hx(V3P.screen), amberText: hx(V3P.dim || '#b8892a'), cyan: hx(V3P.now || '#4dd3df'), cream: hx(V3P.light), white: hx('#f2f5f3'), green: hx('#73d4a1'), red: hx('#f37679'), meterOff: hx('#2a2f34'),
};
// the type (ui/build.mjs maps these names): Barlow Semi Condensed for names, its tabular figures (STS Numerals) for values
var F3B = 'V3 Bold', F3S = 'V3 Semi', F3M = 'V3 Med', F3N = 'V3 Num', F3NM = 'V3 Num Med';
// the geometry (face units, 1100 × 864): the screen, the control strip, the deck's two rows
var V3X = 24, V3Y = 62, V3W = 1052, V3H = 248, V3GH = 200, V3CY = 322, V3TOP = 424, V3EY = 676, V3EW = (1052 - 48) / 3, V3DECK = 404;
// ---- motion: small state objects that GSAP tweens; each tween repaints while it runs -----------------------------------
var V3MQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
function v3dur(x) { return V3MQ.matches ? 0 : x; }
function v3redraw() { dirty = true; mgraphics.redraw(); }
function v3to(target, vars) {
  if (typeof gsap === 'undefined') { Object.keys(vars).forEach(function (k) { if (typeof vars[k] === 'number' && k !== 'duration' && k !== 'delay') target[k] = vars[k]; }); v3redraw(); return null; }
  vars.onUpdate = v3redraw; if (vars.overwrite === undefined) vars.overwrite = 'auto'; return gsap.to(target, vars);
}
// the screen's state: the touch overlay, what it dims, the header's words, the tabs' underline, the page ring, the LCD
var V3A = { touchA: 0, touchY: 0, dim: 0, subVis: 0, rangeVis: 0, headA: 1, tabsA: 1, tabX: -1, ringX: -1, lcdX: 0, lcdA: 1 };
var V3T = { touch: null, timer: 0 };   // what the screen is following: { kind, key }
var V3HOV = {}, v3hoverWas = null, v3press = null, v3mouse = [-99, -99], v3lastPreset = null, v3glTried = false, v3lastView = -1, v3inScr = false;
function v3hov(id) { return V3HOV[id] || 0; }
/** the pointer moved over another region: its light comes in (140 ms), the old one goes (180 ms) */
function v3Hover(was, now0) {
  if (was === now0) return;
  if (was) { var a = { duration: v3dur(0.18), ease: 'power2.out' }; a[was] = 0; v3to(V3HOV, a); }
  if (now0) { if (V3HOV[now0] === undefined) V3HOV[now0] = 0; var b = { duration: v3dur(0.14), ease: 'power2.out' }; b[now0] = 1; v3to(V3HOV, b); }
}
/** which overlay a parameter brings to the screen */
/** which overlay a parameter brings to the screen: the product says (v3ProductTouchKind), else its value big */
function v3touchKind(k) { var r = typeof v3ProductTouchKind === 'function' ? v3ProductTouchKind(k) : null; return r || 'readout'; }
function v3ShowTouch(k) {
  clearTimeout(V3T.timer); var kind = v3touchKind(k), was = V3T.touch; V3T.touch = { kind: kind, key: k }; overlay.a = 0;
  if (!was || was.kind !== kind) { V3A.touchY = kind === 'wave' ? 0 : 6; v3to(V3A, { touchA: kind === 'wave' ? 0 : 1, touchY: 0, duration: v3dur(0.15), ease: 'power2.out' }); }
  var chip = kind === 'sub' || kind === 'range' || kind === 'route', big = !chip && kind !== 'wave';
  v3to(V3A, { dim: kind === 'wave' || kind === 'range' || kind === 'route' ? 0.12 : kind === 'sub' ? 0.34 : 0.72, headA: big ? 0 : 1, tabsA: kind === 'wave' ? 1 : 0, subVis: kind === 'sub' ? 1 : 0, rangeVis: kind === 'range' ? 1 : 0, duration: v3dur(0.18), ease: 'power2.out' });
}
/** the hand left: the overlay stays a moment, then goes */
function v3EndTouch() {
  clearTimeout(V3T.timer); overlay.a = 0;
  V3T.timer = setTimeout(function () {
    v3to(V3A, { touchA: 0, dim: 0, subVis: 0, rangeVis: 0, headA: 1, tabsA: 1, duration: v3dur(0.35), ease: 'power2.inOut', onComplete: function () { V3T.touch = null; } });
  }, 1100);
}

// ---- the kit --------------------------------------------------------------------------------------------------------------
function v3shadow(blur, dy, a) { if (g.shadow) g.shadow(blur, dy, 0, 0, 0, a); }
function v3noShadow() { if (g.shadow) g.shadow(0); }
function v3circle(cx, cy, r) { g.new_path(); g.arc(cx, cy, r, 0, 2 * Math.PI); }
function v3arc(cx, cy, r, a0, a1) { g.new_path(); if (a1 >= a0) g.arc(cx, cy, r, a0, a1); else g.arc(cx, cy, r, a1, a0); }
/** a knob: a flat black cap with a white pointer, the set value as an amber arc on a quiet track, what the engine plays
 *  now as a cyan arc beside it, a tick scale on the deck; its name and value under it (capY null = none). The region
 *  ids and kinds are v2's (k: drags, kv: types a value), so the shared handlers, undo and the tests reach it. */
function v3knob(k, cx, cy, r, label, capY, o) {
  o = o || {}; var qc = !!o.qc, id = o.id || 'k:' + k, p = spec[k]; if (!p) return;
  var t = clamp01((shown[k] - p.min) / (p.max - p.min)), bip = p.min < 0, a = A0 + t * SWEEP, from = bip ? 1.5 * Math.PI : A0;
  var dragging = drag && drag.id === id, hv = Math.max(v3hov(id), dragging ? 1 : 0), dm = o.dim ? 0.45 : 1, sw = r >= 28 ? 3 : 2.5, rt = r + 3.5;
  var reg = { id: id, kind: 'knob', k: k, x: cx - r - 12, y: cy - r - 12, w: 2 * r + 24, h: 2 * r + 24 }; if (o.src) { reg.src = o.src; reg.dst = o.dst; } R.push(reg);
  g.set_line_cap('round');
  if (!qc && !o.noTicks) for (var i = 0; i <= 10; i++) {
    var ta = (135 + 27 * i) * Math.PI / 180, r1 = r + 7, r2 = r + (i % 5 === 0 ? 12 : 10);
    g.new_path(); g.move_to(cx + r1 * Math.cos(ta), cy + r1 * Math.sin(ta)); g.line_to(cx + r2 * Math.cos(ta), cy + r2 * Math.sin(ta)); rgba(V3C.tick, dm); g.set_line_width(i % 5 === 0 ? 1.6 : 1.1); g.stroke();
  }
  if (hv > 0.01) { v3circle(cx, cy, r + 5.5); rgba(qc ? V3C.amber : V3C.arc, 0.28 * hv); g.set_line_width(7); g.stroke(); }
  g.new_path(); g.arc(cx, cy, rt, A0, A0 + SWEEP); rgba(qc ? V3C.qcTrack : V3C.track, dm); g.set_line_width(sw); g.stroke();
  if (Math.abs(a - from) > 0.01) { v3arc(cx, cy, rt, from, a); rgba(qc ? V3C.amber : V3C.arc, dm); g.set_line_width(sw); g.stroke(); }
  var mv = typeof modNow === 'function' ? modNow(k) : null;
  if (mv !== null && isFinite(mv)) {   // what the engine plays now
    var am = A0 + clamp01((mv - p.min) / (p.max - p.min)) * SWEEP;
    if (Math.abs(am - a) > 0.014) { v3arc(cx, cy, rt, a, am); glowOn(V3C.cyan, 3, 0.9); rgba(V3C.cyan, 1); g.set_line_width(2.4); g.stroke(); glowOff(); }
    v3circle(cx + rt * Math.cos(am), cy + rt * Math.sin(am), 2.6); glowOn(V3C.cyan, 3, 0.9); rgba(V3C.cyan, 1); g.fill(); glowOff(); dirty = true;
  }
  var cr = dragging ? r * 1.04 : r;
  v3shadow(5.2, 2.6, qc ? 0.6 : 0.4); v3circle(cx, cy, cr); rgba(qc ? V3C.qcCap : V3C.cap, 1); g.fill(); v3noShadow();
  v3circle(cx, cy, cr - 0.6); var rg = g.pattern_create_linear(0, cy - cr, 0, cy); rg.add_color_stop_rgba(0, 0.36, 0.38, 0.41, 1); rg.add_color_stop_rgba(1, 0.36, 0.38, 0.41, 0); g.set_source(rg); g.set_line_width(1.2); g.stroke();
  var ca = Math.cos(a), sa = Math.sin(a);
  g.new_path(); g.move_to(cx + ca * cr * 0.22, cy + sa * cr * 0.22); g.line_to(cx + ca * cr * 0.78, cy + sa * cr * 0.78); rgba(qc ? V3C.qcPtr : V3C.ptr, 1); g.set_line_width(r > 24 ? 3 : 2.4); g.stroke();
  if (capY === null || capY === undefined) return;
  text(label, cx, capY, F3S, 11, hv > 0.5 ? V3C.inkHot : V3C.label, dm, 0.5, 0.9);
  text(v3val(k), cx, capY + 18, F3N, 14, V3C.value, dm, 0.5, 0);
  R.push({ id: 'kv:' + k, kind: 'kval', k: k, x: cx - 40, y: capY + 4, w: 80, h: 19 });
}
/** a deck key: raised, with its LED (lit amber when on); without an LED a chosen key sits pressed in, the accent under
 *  its name. o.region false = the caller registers one region for a row of keys (a 'seg'). */
function v3btn(id, x, y, w, h, label, on, o) {
  o = o || {}; var led = !o.noLed, sel = on && !led, inside = v3mouse[0] >= x && v3mouse[0] < x + w && v3mouse[1] >= y && v3mouse[1] < y + h;
  var hv = o.region === false ? (inside && hover === o.group ? 1 : 0) : v3hov(id), dy = (v3press === id || (o.region === false && v3press === o.group && inside)) ? 1 : 0;
  if (o.region !== false) R.push({ id: id, kind: o.kind || 'button', x: x, y: y, w: w, h: h, extra: o.extra });
  if (!sel) v3shadow(2, 1, 0.22);
  fillBox(x, y + dy, w, h, 3, sel ? V3C.btnSel : mix(V3C.btn, WHITE, 0.3 * hv), 1); v3noShadow();
  rr(x + 0.5, y + dy + 0.5, w - 1, h - 1, 3); rgba(V3C.btnEdge, 1); g.set_line_width(1); g.stroke();
  if (sel) { hline(x + 2, x + w - 2, y + dy + 1.5, BLACK, 0.12); fillBox(x + w / 2 - 9, y + dy + h - 5, 18, 2, 1, V3C.arc, 1); }
  else hline(x + 3, x + w - 3, y + dy + 1.7, WHITE, 0.5);
  var lc = o.ledCol || V3C.ledOn, lx = o.ledMid ? x + w / 2 : x + 12;
  if (led) { v3circle(lx, y + dy + h / 2, 3.2); if (on) glowOn(lc, 7, 0.9 * (o.ledA === undefined ? 1 : o.ledA)); rgba(on ? lc : V3C.ledOff, on && o.ledA !== undefined ? 0.35 + 0.65 * o.ledA : 1); g.fill(); glowOff(); }
  if (o.icon) { rgba(V3C.btnInk, 1); g.set_line_width(1.6); g.set_line_cap('round'); g.set_line_join('round'); o.icon(x + w / 2 + (led && !o.ledMid ? 6 : 0), y + dy + h / 2); }
  else if (label) text(label, led && !o.ledMid ? x + w / 2 + 6 : x + w / 2, y + dy + h / 2 + 4.2, F3S, 11, on ? V3C.btnInkOn : V3C.btnInk, 1, 0.5, 0.8);
}
/** a row of keys that is one parameter (CHARACTER, SUB, SLOPE, the amp law): one 'seg' region over the row, so the
 *  device's handler maps the click to the choice */
function v3seg(id, k, x, y, w, h, labels, gap, o) {
  o = o || {}; var n = labels.length, bw = (w - gap * (n - 1)) / n, sel = Math.round(vals[k]);
  R.push({ id: id, kind: 'seg', k: k, x: x, y: y, w: w, h: h, n: n });
  labels.forEach(function (l, i) { v3btn(id + ':' + i, x + i * (bw + gap), y, bw, h, l, i === sel, { region: false, group: id, noLed: o.noLed }); });
}
/** a sunk display */
function v3lcd(x, y, w, h) {
  fillBox(x, y, w, h, 3, V3C.lcd, 1); if (g.inset) g.inset(x, y, w, h, 3, 6, 0.9);
  rr(x + 0.5, y + 0.5, w - 1, h - 1, 3); rgba(BLACK, 1); g.set_line_width(1); g.stroke();
}
/** a module's name, silkscreened, with its rule to the right */
function v3title(x, x2, y, label, sub) {
  var lx = x + text(label, x, y, F3B, 12, V3C.ink, 1, 0, 1.4) + 8;
  if (sub) lx += text(sub, lx, y, F3M, 11, V3C.dim, 1, 0, 0.6) + 10;
  if (x2 > lx) hline(lx, x2, y - 3.5, V3C.ink, 0.32);
}
/** a parameter's value as the face shows it (the product may show some its own way) */
function v3val(k) { var s0 = typeof v3ProductVal === 'function' ? v3ProductVal(k) : null; return s0 === null || s0 === undefined ? fmt(k, vals[k]) : s0; }
function v3path(pts) { g.new_path(); pts.forEach(function (p, i) { if (i) g.line_to(p[0], p[1]); else g.move_to(p[0], p[1]); }); }
// ---- the header (every page): the brand · the preset · UNDO REDO · LOAD EXPORT · OUT · ? ----------------------------------
function v3hb(id, x, w, draw, on) {
  var hv = on === false ? 0 : v3hov(id), dy = v3press === id ? 1 : 0; R.push({ id: id, kind: 'button', x: x, y: 12, w: w, h: 32 });
  fillBox(x, 12 + dy, w, 32, 3, mix(V3C.hbtn, V3C.hbtnHot, hv), 1); rr(x + 0.5, 12.5 + dy, w - 1, 31, 3); rgba(V3C.hbtnEdge, 1); g.set_line_width(1); g.stroke();
  rgba(on === false ? V3C.caseDim : (hv > 0.5 ? V3C.caseInk : V3C.hbtnInk), on === false ? 0.45 : 1); g.set_line_width(1.8); g.set_line_cap('round'); g.set_line_join('round');
  draw(x + w / 2, 28 + dy);
}
var V3REEL = { a: 0, t: 0 };
/** is the instrument playing (a voice sounding, or the sequencer running)? the product may say (v3ProductPlaying) */
function v3Playing() {
  if (typeof v3ProductPlaying === 'function') return !!v3ProductPlaying();
  if (typeof eng !== 'undefined' && eng && eng.active > 0) return true;
  return typeof seqCur !== 'undefined' && seqCur >= 0 && typeof V3MK !== 'undefined' && vals[V3MK] > 0.5;
}
function v3Header(full) {
  if (!full) { g.rectangle(0, 0, PW, 62); vgrad(0, 404, [[0, V3C.caseTop, 1], [1, V3C.caseBot, 1]]); g.fill(); hline(0, PW, 61.5, BLACK, 0.6); }
  // the brand (a click: About)
  R.push({ id: 'logo', kind: 'button', x: 14, y: 8, w: 210, h: 44 });
  // the mark in the product's colour; while the instrument plays it turns like a tape reel (half a turn a second; still
  // with "reduce motion")
  var tn = now(), dtr = V3REEL.t ? Math.min(0.1, (tn - V3REEL.t) / 1000) : 0; V3REEL.t = tn;
  if (v3Playing() && !V3MQ.matches) { V3REEL.a = (V3REEL.a + dtr * Math.PI) % (2 * Math.PI); dirty = true; }
  if (noteFlash > 0.02) { stsMark(30, 28, 24 * (1.06 + 0.12 * (1 - noteFlash)), V3REEL.a); rgba(V3C.amber, 0.3 * noteFlash); g.fill(); }
  stsMark(30, 28, 24, V3REEL.a); rgba(V3C.amber, 1); g.fill();
  var w1 = text('STS-', 52, 34, F3B, 23, V3C.caseInk, 1, 0, 0.3); text(V3P.name, 52 + w1, 34, F3B, 23, V3C.amber, 1, 0, 0.3);
  text('STEREOTAPE SYNDICATE', 53, 49, F3S, 11, V3C.caseDim, 1, 0, 1.2);
  // the preset: an amber LCD (a click opens the browser), ‹ › walk the banks, the disk saves
  v3hb('p:prev', 258, 32, function (cx, cy) { chev(cx, cy, -1); });
  var bk = banks[curBank], pr = bk.presets[curPreset], mod = snapshot && stateKey() !== snapshot, lx = 298, lw = 330;
  var key = curBank + ':' + curPreset + ':' + presetName;
  if (v3lastPreset !== null && key !== v3lastPreset) { V3A.lcdX = 14; V3A.lcdA = 0; v3to(V3A, { lcdX: 0, lcdA: 1, duration: v3dur(0.26), ease: 'power3.out' }); }
  v3lastPreset = key;
  R.push({ id: 'p:name', kind: 'button', x: lx, y: 12, w: lw, h: 32 });
  v3lcd(lx, 12, lw, 32); if (v3hov('p:name') > 0.01 || browse) { rr(lx + 0.5, 12.5, lw - 1, 31, 3); rgba(V3C.amber, 0.45 * Math.max(v3hov('p:name'), browse ? 1 : 0)); g.set_line_width(1); g.stroke(); }
  g.save(); if (g.clip_rect) g.clip_rect(lx + 2, 13, lw - 4, 30); if (g.set_alpha) g.set_alpha(V3A.lcdA); g.translate(V3A.lcdX, 0);
  var cat = pr ? presetCat(bk, pr) : bk.name, cx0 = lx + 10;
  if (cat && cat !== presetName) { cat = fit(cat.toUpperCase(), 110, F3B, 11, 1); font(F3B, 11); var cw = g.text_measure(cat)[0] + cat.length + 16; fillBox(cx0, 19, cw, 18, 2, V3C.amber, 0.15); text(cat, cx0 + cw / 2, 32, F3B, 11, V3C.amber, 1, 0.5, 1); cx0 += cw + 12; }
  var bt = bankTag(curBank).toUpperCase() + '  ' + (curPreset + 1) + '/' + bk.presets.length; font(F3NM, 12); var bw = g.text_measure(bt)[0];
  var nm = fit(presetName.toUpperCase(), lx + lw - 22 - bw - cx0 - (mod ? 14 : 0), F3S, 16, 1.4);
  glowOn(V3C.amber, 2.8, 0.85); var nw = text(nm, cx0, 33.5, F3S, 16, V3C.amber, 1, 0, 1.4); glowOff();
  if (mod) { v3circle(cx0 + nw + 9, 27.5, 3.2); rgba(V3C.amber, 1); g.fill(); }
  text(bt, lx + lw - 12, 32.5, F3NM, 12, V3C.amber, 0.7, 1, 0);
  g.restore();
  R.push({ id: 'p:count', kind: 'info', x: lx + lw - 20 - bw, y: 12, w: bw + 16, h: 32 });
  v3hb('p:next', 636, 32, function (cx, cy) { chev(cx, cy, 1); });
  v3hb('p:save', 676, 34, function (cx, cy) { rr(cx - 6, cy - 6, 12, 12, 2); g.set_line_width(1.5); g.stroke(); g.new_path(); g.rectangle(cx - 3, cy - 6, 6, 4); g.fill(); g.new_path(); g.rectangle(cx - 3, cy + 1.5, 6, 3); g.fill(); });
  // one history for the sound and the pattern
  v3hb('h:undo', 722, 34, function (cx, cy) { g.new_path(); g.arc(cx + 1, cy + 1, 6, Math.PI * 1.05, Math.PI * 2.2); g.stroke(); g.new_path(); g.move_to(cx - 7.5, cy - 2.5); g.line_to(cx - 5, cy + 1.5); g.line_to(cx - 1.5, cy - 2); g.stroke(); }, U8.length > 0);
  v3hb('h:redo', 760, 34, function (cx, cy) { g.new_path(); g.arc_negative(cx - 1, cy + 1, 6, -Math.PI * 0.05, -Math.PI * 1.2); g.stroke(); g.new_path(); g.move_to(cx + 7.5, cy - 2.5); g.line_to(cx + 5, cy + 1.5); g.line_to(cx + 1.5, cy - 2); g.stroke(); }, REDO8.length > 0);
  v3hb('br:load', 806, 56, function (cx, cy) { text('LOAD', cx, cy + 4.5, F3S, 12, v3hov('br:load') > 0.5 ? V3C.caseInk : V3C.hbtnInk, 1, 0.5, 0.8); });
  v3hb('br:export', 866, 66, function (cx, cy) { text('EXPORT', cx, cy + 4.5, F3S, 12, v3hov('br:export') > 0.5 ? V3C.caseInk : V3C.hbtnInk, 1, 0.5, 0.8); });
  // ? : About (shortcuts, the interface scale) — a square key like the others
  v3hb('logo', 938, 34, function (cx, cy) { text('?', cx, cy + 5, F3B, 15, v3hov('logo') > 0.5 ? V3C.caseInk : V3C.hbtnInk, 1, 0.5, 0); });
  v3Meter(982, 12, 94, 32);
}

// ---- OUT: a fine meter in a sunk display — a continuous bar in 1 px slices (amber, cream near the top, red past −3 dB),
// the peak held for 1.5 s as a bright tick, a dB scale under it, a clip LED that stays lit for 2 s ------------------------------
var V3M = { lvl: 0, hold: 0, holdAt: 0, last: 0 };
function v3Meter(x, y, w, h) {
  R.push({ id: 'h:out', kind: 'meter', x: x, y: y, w: w, h: h });
  var t0 = now(), dt = Math.min(0.1, (t0 - (V3M.last || t0)) / 1000); V3M.last = t0;
  var db = outLvl > 1e-5 ? 20 * Math.log(outLvl) / Math.LN10 : -99, tgt = clamp01((db + 54) / 54);
  V3M.lvl = tgt > V3M.lvl ? tgt : Math.max(tgt, V3M.lvl - dt * 0.9);   // instant up, ~20 dB/s down
  if (tgt >= V3M.hold || t0 - V3M.holdAt > 1500) { V3M.hold = tgt; V3M.holdAt = t0; }
  var clip = t0 - clipAt < 2000; if (V3M.lvl > 0.001 || V3M.hold > 0.001) dirty = true;
  fillBox(x, y, w, h, 3, V3C.lcd, 1); if (g.inset) g.inset(x, y, w, h, 3, 5, 0.9);
  var pdb = V3M.hold > 0.001 ? V3M.hold * 54 - 54 : null;
  text('OUT', x + 7, y + 13, F3B, 11, V3C.amber, 0.55, 0, 1);
  text(clip ? 'CLIP' : pdb === null ? '−∞' : (pdb > -0.05 ? '0.0' : '−' + Math.abs(pdb).toFixed(1)), x + w - 7, y + 13, F3NM, 11, clip ? V3C.red : V3C.amber, clip ? 1 : 0.8, 1, 0);
  var bx = x + 7, bw = w - 14, by = y + 19, bh = 7;
  fillBox(bx, by, bw, bh, 1, hx('#171a1d'), 1);
  for (var px = 0; px < bw; px += 1.5) {   // 1.5 px slices: lit to the level, the unlit ones a faint ghost of their colour
    var f = px / bw, col = f > 0.944 ? V3C.red : f > 0.78 ? V3C.cream : V3C.amber, on = px < bw * V3M.lvl;
    rgba(col, on ? 0.45 + 0.55 * f : 0.07); g.new_path(); g.rectangle(bx + px, by, 0.9, bh); g.fill();
  }
  if (V3M.hold > 0.01) { glowOn(V3C.cream, 3, 0.8); fillBox(bx + bw * V3M.hold - 0.75, by - 1, 1.5, bh + 2, 0, clip ? V3C.red : V3C.cream, 1); glowOff(); }
}

// ---- the screen: the picture (WebGL under the canvas), its words, the rail, the voice tag, the overlays ---------------------
/** the screen's body: a bezel and the black glass (every page) */
function v3ScreenFrame() { fillBox(V3X - 3, V3Y - 3, V3W + 6, V3H + 6, 4, BLACK, 0.55); fillBox(V3X, V3Y, V3W, V3H, 3, BLACK, 1); }
/** the glass over whatever a page drew: scanlines, a sheen at the top, the bezel's edge */
function v3ScreenGlass() {
  var x = V3X, y = V3Y, w = V3W, h = V3H;
  g.new_path(); for (var sy = y; sy < y + h; sy += 3) g.rectangle(x, sy, w, 1); rgba(BLACK, 0.1); g.fill();
  g.rectangle(x, y, w, h * 0.32); vgrad(y, y + h * 0.32, [[0, WHITE, 0.05], [1, WHITE, 0]]); g.fill();
  rr(x + 0.5, y + 0.5, w - 1, h - 1, 3); rgba(BLACK, 1); g.set_line_width(1); g.stroke();
}
/** a page's screen heading: its name (amber, lit) and a quieter second line; they make way for a big overlay */
function v3ScreenHead(name, sub) {
  if (V3A.headA < 0.01) return 0;
  g.save(); if (g.set_alpha) g.set_alpha(V3A.headA);
  glowOn(V3C.amber, 8, 0.9); var nw = text(name, V3X + 22, V3Y + 34, F3B, 24, V3C.amber, 1, 0, 2); glowOff();
  if (sub) text(sub, V3X + 22 + nw + 14, V3Y + 33, F3S, 11, V3C.amber, 0.55, 0, 1.2);
  g.restore(); return nw;
}
/** the overlay that follows the touch: the filter's response, an envelope, a chip for the sub or ENV 1's reach, or the
 *  parameter in big numbers */
function v3Touch() {
  var tc = V3T.touch; if (!tc || V3A.touchA < 0.01 || tc.kind === 'wave') return;
  var x0 = V3X, y0 = V3Y, w0 = V3W, k = tc.key, kind = tc.kind, nm = QC_NAMES[k] || (spec[k] ? spec[k].n : ''), val = v3val(k);
  g.save(); if (g.set_alpha) g.set_alpha(V3A.touchA); g.translate(0, V3A.touchY);
  if (kind === 'sub' || kind === 'range' || kind === 'route') {
    var col = kind === 'sub' ? V3C.cream : V3C.cyan;
    var s = kind === 'route' ? v3RouteText(k) : (typeof v3ProductChip === 'function' ? v3ProductChip(kind, k) : '');
    font(F3S, 13); var cwid = Math.max(380, g.text_measure(s)[0] + 0.6 * s.length + 40), cy0 = kind === 'route' ? y0 + 200 : y0 + 13;   // a route's chip at the screen's foot (the header stays)
    fillBox(x0 + w0 / 2 - cwid / 2, cy0, cwid, 30, 3, BLACK, 0.85); rr(x0 + w0 / 2 - cwid / 2 + 0.5, cy0 + 0.5, cwid - 1, 29, 3); rgba(col, kind === 'sub' ? 0.5 : 0.6); g.set_line_width(1); g.stroke();
    text(s, x0 + w0 / 2, cy0 + 20, F3S, 13, col, 1, 0.5, 0.6); g.restore(); return;
  }
  fillBox(x0, y0, w0, V3GH, 3, BLACK, 0.66);
  var head = function (cat) { var cx = x0 + 22 + text(cat, x0 + 22, y0 + 34, F3B, 11, V3C.amber, 0.7, 0, 1.6) + 12; cx += text(nm, cx, y0 + 36, F3S, 20, V3C.white, 1, 0, 0.3) + 12; glowOn(V3C.amber, 2.8, 0.9); text(val, cx, y0 + 36, F3N, 20, V3C.amber, 1, 0, 0); glowOff(); };
  var legend = function (items) {   // every value of the group, right-aligned, the touched one lit
    var xr = x0 + w0 - 22; for (var i = items.length - 1; i >= 0; i--) { var it = items[i], hot = it[0] === k;
      font(F3N, 13); var vw = g.text_measure(it[2])[0]; text(it[2], xr, y0 + 35, F3N, 13, hot ? V3C.cream : V3C.amberText, hot ? 1 : 0.85, 1, 0); xr -= vw + 6;
      font(F3S, 13); var lw = g.text_measure(it[1])[0] + 1.2 * (it[1].length - 1); text(it[1], xr, y0 + 35, F3S, 13, hot ? V3C.amber : V3C.amberText, hot ? 1 : 0.7, 1, 1.2); xr -= lw + 18; }
  };
  var hotLab = function (px, py, s0, al) { glowOn(V3C.cream, 2.8, 0.8); text(s0, px, py, F3N, 14, V3C.cream, 1, al, 0); glowOff(); };
  var H = { x0: x0, y0: y0, w0: w0, nm: nm, val: val, head: head, legend: legend, hotLab: hotLab };
  if (typeof v3ProductTouch === 'function' && v3ProductTouch(tc, H)) { g.restore(); return; }
  {   // a readout: the name, the value big
    text(nm.toUpperCase(), x0 + w0 / 2, y0 + 82, F3B, 13, V3C.amber, 0.75, 0.5, 2);
    glowOn(V3C.amber, 8, 0.9); text(val, x0 + w0 / 2, y0 + 142, F3N, 56, V3C.amber, 1, 0.5, 0); glowOff();
  }
  g.restore();
}

// ---- the control strip: the page keys, the Quick Controls ---------------------------------------------------------------------
/** a Quick Control's parameter: the slot holds a name the product may resolve (STS-J8: the layer shown, u_… or l_…) */
function v3qk(k) { return typeof v3QcKey === 'function' ? v3QcKey(k) : k; }
function v3qbase(k) { return typeof v3QcBase === 'function' ? v3QcBase(k) : k; }
function v3Strip() {
  var cy = V3CY, sel = -1, st = V3PAGES.length > 4 ? Math.floor(338 / V3PAGES.length) : 80, bw = st - 8;   // four keys of 72; more share the same width
  V3PAGES.forEach(function (pp, i) {
    var x = 24 + i * st, id = 'bt:' + pp[1], on = page === pp[1], hv = v3hov(id), dy = v3press === id ? 1 : 0; if (on) sel = i;
    R.push({ id: id, kind: 'btab2', n: pp[1], x: x, y: cy, w: bw, h: 66 });
    fillBox(x, cy + dy, bw, 66, 3, mix(V3C.pageBtn, V3C.hbtnHot, hv), 1); rr(x + 0.5, cy + dy + 0.5, bw - 1, 65, 3); rgba(V3C.hbtnEdge, 1); g.set_line_width(1); g.stroke();
    hline(x + 3, x + bw - 3, cy + dy + 1.7, WHITE, 0.06);
    var seqOn = STS_SEQ && pp[1] === 4 && vals[V3MK] > 0.5, ledc = on ? V3C.amber : seqOn ? V3C.green : V3C.ledDark;
    v3circle(x + bw / 2, cy + dy + 18, 3.4); if (on || seqOn) glowOn(ledc, 6, 0.8); rgba(ledc, 1); g.fill(); glowOff();
    text(pp[0], x + bw / 2, cy + dy + 48, F3B, 13, on ? V3C.caseInk : V3C.pageInk, on ? 1 : 0.8 + 0.2 * hv, 0.5, 1.4);
  });
  var rx0 = 24 + Math.max(0, sel) * st; if (V3A.ringX < 0) V3A.ringX = rx0; else if (Math.abs(V3A.ringX - rx0) > 0.5 && !V3A.ringTw) { V3A.ringTw = true; v3to(V3A, { ringX: rx0, duration: v3dur(0.32), ease: 'power3.out', onComplete: function () { V3A.ringTw = false; } }); }
  rr(V3A.ringX + 0.5, cy + 0.5, bw - 1, 65, 3); glowOn(V3C.amber, 4, 0.5); rgba(V3C.amber, 1); g.set_line_width(1.2); g.stroke(); glowOff();
  vline(362.5, cy + 4, cy + 62, WHITE, 0.08);
  // the Quick Controls: the parameters themselves (right-click a name to choose another)
  for (var i = 0; i < 5; i++) {
    var k = v3qk(QC[i]), x = 378 + i * 140, kx = x + 26, ky = cy + 33, idq = 'qc:' + i;
    R.push({ id: idq, kind: 'qc', i: i, x: x + 52, y: cy + 8, w: 84, h: 50 });
    v3knob(k, kx, ky, 18, null, null, { qc: true, id: 'kq:' + k });
    text(fit(V3QCLAB[QC[i]] || spec[k].n.toUpperCase(), 80, F3B, 11, 1), x + 58, ky - 4, F3B, 11, v3hov(idq) > 0.5 ? V3C.caseInk : V3C.qcLab, 1, 0, 1);
    text(fit(v3val(k), 80, F3N, 17, 0), x + 58, ky + 15, F3N, 17, V3C.qcVal, 1, 0, 0);
    R.push({ id: 'kvq:' + k, kind: 'kval', k: k, x: x + 56, y: ky + 1, w: 80, h: 19 });
  }
}

/** the deck's surface: light, a fine grain, the lip under the case, four screws (every page) */
function v3DeckBase() {
  g.rectangle(0, V3DECK, PW, PH - V3DECK); vgrad(V3DECK, PH, [[0, V3C.deckTop, 1], [1, V3C.deckBot, 1]]); g.fill();
  if (g.noise) g.noise(0, V3DECK, PW, PH - V3DECK, 0.07);
  hline(0, PW, V3DECK + 0.5, V3C.lip, 1); hline(0, PW, V3DECK - 0.5, BLACK, 0.5);
  [[12, 416], [1088, 416], [12, 852], [1088, 852]].forEach(function (s) { v3circle(s[0], s[1], 4.2); rgba(V3C.screw, 1); g.fill_preserve(); rgba(BLACK, 0.35); g.set_line_width(0.6); g.stroke(); g.new_path(); g.move_to(s[0] - 2.6, s[1] + 1.4); g.line_to(s[0] + 2.6, s[1] - 1.4); rgba(BLACK, 0.35); g.set_line_width(1.2); g.stroke(); });
}
/** every page: the case (header, screen, strip) over the deck; the page draws its screen and its modules */
function v3Page(screen, deck) {
  g.rectangle(0, 0, PW, V3DECK); vgrad(0, V3DECK, [[0, V3C.caseTop, 1], [1, V3C.caseBot, 1]]); g.fill();
  v3Header(true);
  v3ScreenFrame(); screen(); v3Touch(); v3ScreenGlass();
  v3Strip(); v3DeckBase(); deck();
}
/** a ‹ value › display that steps a choice (a click on the value lists them) — the v2 'stp' regions */
function v3stepper(id, k, x, y, w, h, shortLabels, labels) {
  var v = Math.round(vals[k]), lbl = (shortLabels || labels)[v] || '';
  R.push({ id: id + ':prev', kind: 'stp', k: k, d: -1, x: x, y: y, w: 18, h: h }, { id: id + ':next', kind: 'stp', k: k, d: 1, x: x + w - 18, y: y, w: 18, h: h }, { id: id, kind: 'stp', k: k, d: 0, labels: labels, x: x + 18, y: y, w: w - 36, h: h });
  v3lcd(x, y, w, h); glowOn(V3C.amber, 2.8, 0.85); text(fit(String(lbl).toUpperCase(), w - 32, F3B, 12, 0.8), x + w / 2, y + h / 2 + 4.5, F3B, 12, V3C.amber, 1, 0.5, 0.8); glowOff();
  rgba(V3C.amber, v3hov(id + ':prev') > 0.5 ? 1 : 0.6); chev(x + 9, y + h / 2, -1); rgba(V3C.amber, v3hov(id + ':next') > 0.5 ? 1 : 0.6); chev(x + w - 9, y + h / 2, 1);
}
/** the messages (Undo, a loaded preset…) on SOUND sit at the foot of the screen */
function v3Toast() {
  if (overlay.a < 0.01 || (drag && drag.k)) return;
  var lbl = overlay.label || '', tx = overlay.text || ''; font(F3B, 12); var lw = g.text_measure(lbl)[0] + lbl.length; font(F3NM, 13); var tw = g.text_measure(tx)[0];
  var w = Math.min(520, lw + tw + 44), x = V3X + V3W / 2 - w / 2, y = V3Y + V3H - 46;
  g.save(); if (g.set_alpha) g.set_alpha(overlay.a);
  fillBox(x, y, w, 30, 3, hx('#0b0f12'), 0.97); rr(x + 0.5, y + 0.5, w - 1, 29, 3); rgba(hx('#2a333a'), 1); g.set_line_width(1); g.stroke();
  text(lbl, x + 18, y + 19.5, F3B, 12, V3C.caseDim, 1, 0, 1); text(fit(tx, w - lw - 40, F3NM, 13, 0), x + 28 + lw, y + 20, F3NM, 13, V3C.amber, 1, 0, 0);
  g.restore();
}

// ---- more controls: a value field, ‹ › choices of the generator, how much MUTATE changes, a short fader, an arrow ----
/** a value in a small display you drag up or down, or click to type (v2 'field') */
function v3field(id, k, x, y, w, h, value, unit) {
  var hv = Math.max(v3hov(id), drag && drag.id === id ? 1 : 0); R.push({ id: id, kind: 'field', k: k, x: x, y: y, w: w, h: h });
  v3lcd(x, y, w, h); if (hv > 0.01) { rr(x + 0.5, y + 0.5, w - 1, h - 1, 3); rgba(V3C.amber, 0.5 * hv); g.set_line_width(1); g.stroke(); }
  glowOn(V3C.amber, 2.8, 0.85); text(value, x + 10, y + h / 2 + 5.5, F3N, 15, V3C.amber, 1, 0, 0); glowOff();
  text(unit, x + w - 8, y + h / 2 + 4.5, F3B, 11, V3C.amber, 0.5, 1, 1);
}
/** the generator's choices: ‹ value › (a click on the value lists them) — v2 'gsel' regions */
function v3gsel(id, x, y, w, h, label) {
  R.push({ id: id + ':prev', kind: 'gsel', key: id, d: -1, x: x, y: y, w: 18, h: h }, { id: id + ':next', kind: 'gsel', key: id, d: 1, x: x + w - 18, y: y, w: 18, h: h }, { id: id, kind: 'gsel', key: id, d: 1, x: x + 18, y: y, w: w - 36, h: h });
  v3lcd(x, y, w, h); glowOn(V3C.amber, 2.8, 0.85); text(fit(String(label).toUpperCase(), w - 34, F3B, 12, 0.8), x + w / 2, y + h / 2 + 4.5, F3B, 12, V3C.amber, 1, 0.5, 0.8); glowOff();
  rgba(V3C.amber, v3hov(id + ':prev') > 0.5 ? 1 : 0.6); chev(x + 9, y + h / 2, -1); rgba(V3C.amber, v3hov(id + ':next') > 0.5 ? 1 : 0.6); chev(x + w - 9, y + h / 2, 1);
}
/** how much MUTATE changes: ‹ SUBTLE · MEDIUM · WILD › */
function v3mutsel(x, y, w, h) {
  var lo = Math.max(0, mutLvl - 1), hi = Math.min(MUT_LVLS.length - 1, mutLvl + 1);
  R.push({ id: 'mutl:' + lo, kind: 'mutl', i: lo, x: x, y: y, w: w / 2, h: h }, { id: 'mutl:' + hi, kind: 'mutl', i: hi, x: x + w / 2, y: y, w: w / 2, h: h });
  v3lcd(x, y, w, h); glowOn(V3C.amber, 2.8, 0.85); text(MUT_LVLS[mutLvl], x + w / 2, y + h / 2 + 4.5, F3B, 12, V3C.amber, 1, 0.5, 0.8); glowOff();
  rgba(V3C.amber, mutLvl > 0 ? 0.7 : 0.2); chev(x + 9, y + h / 2, -1); rgba(V3C.amber, mutLvl < MUT_LVLS.length - 1 ? 0.7 : 0.2); chev(x + w - 9, y + h / 2, 1);
}
/** a generator amount on one line: its name, a fader (drag along it; double-click = 50 %), its value — v2 'gslider' / 'gval' */
function v3gslider(key, label, x, y, w) {
  var v = gen[key], id = 'g:sl:' + key, hv = Math.max(v3hov(id), drag && drag.id === id ? 1 : 0), cy = y + 15, tx0 = x + 72, tw = w - 72 - 48;
  R.push({ id: id, kind: 'gslider', key: key, x: tx0 - 6, y: cy - 11, w: tw + 12, h: 22 });
  text(label, x, cy + 4, F3B, 11, hv > 0.5 ? V3C.inkHot : V3C.dim, 1, 0, 1.2);
  text(Math.round(v * 100) + '%', x + w, cy + 4.5, F3N, 13, V3C.value, 1, 1, 0); R.push({ id: 'gv:' + key, kind: 'gval', key: key, x: x + w - 42, y: cy - 10, w: 42, h: 20 });
  fillBox(tx0 - 2, cy - 2, tw + 4, 4, 2, V3C.track, 1); if (v > 0.005) fillBox(tx0 - 2, cy - 2, (tw + 4) * v, 4, 2, V3C.arc, 1);
  var tx = tx0 - 2 + (tw + 4) * v; v3shadow(3, 1.5, 0.35); fillBox(tx - 5, cy - 9, 10, 18, 2, V3C.cap, 1); v3noShadow(); vline(tx, cy - 5, cy + 5, V3C.ptr, 1);
  if (hv > 0.01) { rr(tx - 8, cy - 12, 16, 24, 3); rgba(V3C.arc, 0.4 * hv); g.set_line_width(2); g.stroke(); }
}
function v3arrow(cx, cy, d) { g.new_path(); g.move_to(cx - 5 * d, cy); g.line_to(cx + 5 * d, cy); g.move_to(cx + 1 * d, cy - 4); g.line_to(cx + 5 * d, cy); g.line_to(cx + 1 * d, cy + 4); g.stroke(); }

