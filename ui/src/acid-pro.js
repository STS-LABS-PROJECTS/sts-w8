// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// STS-ACID plugin face (plugin build only). ui/build.mjs appends this file after the device's code (ui/src/device.js) inside the
// same closure: its function declarations replace the drawing (paint, the controls, the browser, the About screen)
// and its pro* handlers wrap the device's mouse handlers, while the brain stays the device's own.
// Design: the STS-ACID UI spec — tokens, Rajdhani names things, JetBrains Mono measures them;
// 1100 × 680 px at 100 %; flat: one ground, hairline dividers, no box inside a box (fields are underlined values,
// icons stand alone, the grid has no outlines). Colour = meaning: acid active, accent pink, slide cyan, octave violet.
function hx(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
var T = {
  ground: hx('#1b1f22'), inset: hx('#14181a'), raised: hx('#2a3035'), cellOff: hx('#2f363b'), band: hx('#202528'),
  border: hx('#3b4347'), line: hx('#2c3236'), t1: hx('#e1e8eb'), t2: hx('#a5b0b6'), t3: hx('#7d898f'), tDis: hx('#576167'), unlit: hx('#343c41'),
  acid: hx('#baf451'), acidDim: hx('#7fa83a'), accent: hx('#ff6396'), slide: hx('#4fcaf0'), octave: hx('#8c91f8'), neutral: hx('#c3cbcf'),
  danger: hx('#ff8a5c'), ink: hx('#101415'), body: hx('#15191b'), rim: hx('#2e3438'),
};
F_BOLD = 'STS Label'; F_MED = 'STS Label Semi'; F_LIGHT = 'STS Label Med';
var F_L = 'STS Label', F_LM = 'STS Label Med', F_M = 'STS Mono', F_MS = 'STS Mono Semi';
var PW = 1100, PH = 680;
var BLACK = [0, 0, 0], WHITE = [1, 1, 1];
PER_PAGE = 32;
// ---- geometry -------------------------------------------------------------------------------------------
var VX = 32, VW = 584, FX = 664, FW = 404, GNX2 = 32, GNW2 = 340;   // top: voice | filter · bottom: generator | sequencer
var GRID_X = 440, COL_W = 36, SQX = 398;
var seqWide = false; try { seqWide = window.localStorage.getItem('sts-acid-seqwide') === '1'; } catch (e) { }
function layoutSeq() { if (seqWide) { SQX = 32; GRID_X = 78; COL_W = 58; } else { SQX = 398; GRID_X = 440; COL_W = 36; } GX = GRID_X; CW = COL_W + 3; }
var LANE_TOP = 404, LANE_BOT = 536, ROW_Y = [544, 566, 588, 610], ROW_H = 18, NUM_Y = 646;
var ROW_K = [['oct', 'OCT'], ['acc', 'ACC'], ['slide', 'SLIDE'], ['gate', 'GATE']];
SQO = 0; SQY = 0; GX = GRID_X; CW = COL_W + 3; LANE_Y = 422; LANE_H = 114;   // read by noteY / noteFromY (acid-ui)
function colX(i) { return GRID_X + i * (COL_W + 3) + Math.floor(i / 4) * 5; }   // 3 px inside a group of four, 8 px between groups
function colAt(x) { for (var i = 0; i < NS; i++) { var c = colX(i); if (x >= c - 4 && x < c + COL_W + 4) return i; } return -1; }
function activeLen() { return Math.max(1, Math.min(NS, Math.round(vals.seqlen) || 16)); }

// ---- interaction state ------------------------------------------------------------------------------------
var envPk = 0, vcaPk = 0, selStep = -1, hoverAt = 0, tipTimer = 0, envDisp = 0, vcaDisp = 0, outLvl = 0, clipAt = -1e9;
var pick = null;                 // an open list: { x, y, w, items, sel, done(i) }
var SCALE_SHORT = { 'HARM MINOR': 'HARM MIN', 'PENTATONIC': 'PENTA', 'MIXOLYDIAN': 'MIXO' };
var mutLvl = 1, MUT_LVLS = ['SUBTLE', 'MEDIUM', 'WILD'], MUT_PASSES = [1, 2, 4];
var feedback = { text: '', at: -1e9 }, redo = [], clipboard = null, absPitch = false, visor = null;
function now() { return Date.now(); }

// ---- primitives -----------------------------------------------------------------------------------------
function lighten(c, t) { return mix(c, WHITE, t); }
function hline(x1, x2, y, c, a) { g.new_path(); g.move_to(x1, y); g.line_to(x2, y); rgba(c, a === undefined ? 1 : a); g.set_line_width(1); g.stroke(); }
function vline(x, y1, y2, c, a) { g.new_path(); g.move_to(x, y1); g.line_to(x, y2); rgba(c, a === undefined ? 1 : a); g.set_line_width(1); g.stroke(); }
function fillBox(x, y, w, h, r, fill, a) { rr(x, y, w, h, r); rgba(fill, a === undefined ? 1 : a); g.fill(); }
/** a soft halo along the current path: the response to hover (6 px, 35 %) or drag (10 px, 55 %) */
function halo(col, strong, width) {
  g.set_line_cap('round');
  rgba(col, strong ? 0.16 : 0.1); g.set_line_width(width + (strong ? 10 : 6)); g.stroke_preserve();
  rgba(col, strong ? 0.3 : 0.2); g.set_line_width(width + (strong ? 5 : 3)); g.stroke_preserve();
}
function title(label, x, y) { return text(label, x, y, F_L, 13, T.t2, 1, 0, 1); }
function chev(cx, cy, d) { g.new_path(); g.move_to(cx - d * 2, cy - 4); g.line_to(cx + d * 2, cy); g.line_to(cx - d * 2, cy + 4); g.set_line_width(1.6); g.set_line_cap('round'); g.set_line_join('round'); g.stroke(); }
function caret(cx, cy) { g.new_path(); g.move_to(cx - 3.5, cy - 1.5); g.line_to(cx, cy + 2); g.line_to(cx + 3.5, cy - 1.5); g.set_line_width(1.5); g.set_line_cap('round'); g.set_line_join('round'); g.stroke(); }
function pad3(n) { return ('00' + n).slice(-3); }
function dashV(x, y1, y2, col, a) { for (var y = y1; y < y2; y += 6) { g.new_path(); g.move_to(x, y); g.line_to(x, Math.min(y2, y + 3)); rgba(col, a); g.set_line_width(1); g.stroke(); } }
/** an underline: the only mark a field gets */
function under(x, y, w, hot) { hline(x, x + w, y + 0.5, hot ? T.acidDim : T.line, 1); }

// ---- controls (the device's, redrawn) ----------------------------------------------------------------------
/** r = the arc's radius: big (≥ 20) 48 px, 3 px; small 36 px, 2.5 px */
function knob(k, cx, cy, r, label, col, quiet) {
  var p = spec[k], t = clamp01((shown[k] - p.min) / (p.max - p.min)), bip = p.min < 0, id = 'k:' + k;
  var viaCurve = visor && visor.knob === k, dragging = (drag && drag.id === id) || viaCurve, hot = hover === id || dragging, big = r >= 24, aw = big ? 3 : 2.5, body = r - (big ? 5 : 4.5), tk = r + 4;
  R.push({ id: id, kind: 'knob', k: k, x: cx - tk - 4, y: cy - tk - 4, w: 2 * tk + 8, h: 2 * tk + 8 });
  for (var i = 0; i <= 10; i++) {
    var ta = A0 + (SWEEP * i) / 10, c = Math.cos(ta), s = Math.sin(ta);
    g.new_path(); g.move_to(cx + c * tk, cy + s * tk); g.line_to(cx + c * (tk + 3), cy + s * (tk + 3)); rgba(T.border, 1); g.set_line_width(1); g.stroke();
  }
  g.set_line_cap('round');
  g.new_path(); g.arc(cx, cy, r, A0, A0 + SWEEP); rgba(T.raised, 1); g.set_line_width(aw); g.stroke();
  var a = A0 + t * SWEEP, from = bip ? 1.5 * Math.PI : A0;
  if (Math.abs(a - from) > 0.01) {
    g.new_path(); if (a >= from) g.arc(cx, cy, r, from, a); else g.arc(cx, cy, r, a, from);
    if (hot) halo(col, dragging, aw);
    rgba(col, 1); g.set_line_width(aw); g.stroke();
  }
  g.new_path(); g.arc(cx, cy, body, 0, 2 * Math.PI); rgba(hot ? lighten(T.body, 0.06) : T.body, 1); g.fill();
  g.new_path(); g.arc(cx, cy, body - 0.5, 0, 2 * Math.PI); rgba(T.rim, 1); g.set_line_width(1); g.stroke();
  var ca = Math.cos(a), sa = Math.sin(a);
  g.new_path(); g.move_to(cx + ca * body * 0.2, cy + sa * body * 0.2); g.line_to(cx + ca * body * 0.86, cy + sa * body * 0.86); rgba(T.t1, 1); g.set_line_width(2); g.set_line_cap('round'); g.stroke();
  if (quiet) return;
  var ly = cy + r + 8 + (big ? 13 : 12) - 2;
  text(label, cx, ly, F_L, big ? 13 : 12, T.t2, 1, 0.5, 0.5);
  var vy = ly + 4 + 13;
  text(fmt(k, vals[k]), cx, vy, F_M, 13.5, hot ? T.t1 : T.t2, 1, 0.5, 0);
  R.push({ id: 'kv:' + k, kind: 'kval', k: k, x: cx - 34, y: vy - 12, w: 68, h: 15 });
}
/** a text button: a quiet fill, no outline (on = filled with the colour) */
function pill(id, x, y, w, h, label, on, col, kind, extra) {
  var hot = hover === id; R.push({ id: id, kind: kind || 'button', x: x, y: y, w: w, h: h, extra: extra });
  if (on) fillBox(x, y, w, h, 4, hot ? lighten(col, 0.08) : col);
  else fillBox(x, y, w, h, 4, hot ? lighten(T.raised, 0.1) : T.raised, hot ? 1 : 0.7);
  var fs = h <= 24 ? 12 : 13;
  if (label) text(label, x + w / 2, y + h / 2 + fs * 0.35, F_L, fs, on ? T.ink : T.t1, 1, 0.5, 0.5);
}
/** choices: words on a quiet track, the chosen one filled */
function segmented(id, k, x, y, w, h, labels, col) {
  var n = labels.length, sw = w / n, sel = Math.round(vals[k]), hot = hover === id;
  R.push({ id: id, kind: 'seg', k: k, x: x, y: y, w: w, h: h, n: n });
  fillBox(x, y, w, h, 4, T.raised, hot ? 0.75 : 0.5);
  fillBox(x + sel * sw + 1, y + 1, sw - 2, h - 2, 3, col);
  for (var j = 0; j < n; j++) {
    var lc = j === sel ? T.ink : T.t2;
    if (typeof labels[j] === 'function') { rgba(lc, 1); g.set_line_width(1.6); g.set_line_cap('round'); g.set_line_join('round'); labels[j](x + sw * (j + 0.5), y + h / 2); }
    else text(labels[j], x + sw * (j + 0.5), y + h / 2 + 4.2, F_L, 12, lc, 1, 0.5, 0.5);
  }
}
/** a value field: the value on an underline (drag, scroll, or click to type) */
function field(id, k, x, y, w, h, value, unit, dim) {
  var hot = hover === id || (drag && drag.id === id); R.push({ id: id, kind: 'field', k: k, x: x, y: y, w: w, h: h });
  var big = k === 'seqlen', vw = text(value, x + 2, y + h / 2 + 4.3, big ? F_MS : F_M, big ? 13 : 12, dim ? T.t3 : (big ? T.acid : T.t1), 1, 0, 0);
  if (unit) text(unit, x + 6 + vw, y + h / 2 + 4.3, F_M, 12, T.t3, 1, 0, 0);
  under(x, y + h - 3, w, hot);
}
/** ‹ value ›: the value opens a list, the arrows step, the wheel scrolls */
function selector(id, x, y, w, h, label, col) {
  var hp = hover === id + ':prev', hn = hover === id + ':next', hc = hover === id;
  R.push({ id: id + ':prev', kind: 'gsel', key: id, d: -1, x: x, y: y, w: 18, h: h }, { id: id + ':next', kind: 'gsel', key: id, d: 1, x: x + w - 18, y: y, w: 18, h: h }, { id: id, kind: 'gsel', key: id, d: 1, x: x + 18, y: y, w: w - 36, h: h });
  rgba(hp ? T.t1 : T.t3, 1); chev(x + 8, y + h / 2, -1);
  rgba(hn ? T.t1 : T.t3, 1); chev(x + w - 8, y + h / 2, 1);
  var tw = w - 30, fs = 13; font(F_L, fs); while (fs > 11 && g.text_measure(label)[0] + 0.3 * label.length > tw) { fs -= 0.5; font(F_L, fs); }   // shrink to fit before cutting
  text(fit(label, tw, F_L, fs, 0.3), x + w / 2, y + h / 2 + fs * 0.35, F_L, fs, hc ? lighten(col, 0.3) : col, 1, 0.5, 0.3);
  under(x, y + h - 3, w, hc);
}
/** an icon on its own; hover gives it a quiet ground */
function iconButton(id, x, y, w, h, draw, danger) {
  var hot = hover === id; R.push({ id: id, kind: 'button', x: x, y: y, w: w, h: h });
  if (hot) fillBox(x, y, w, h, 4, T.raised, 0.8);
  rgba(hot ? (danger ? T.danger : T.t1) : T.t2, 1); g.set_line_width(1.6); g.set_line_cap('round'); draw(x + w / 2, y + h / 2);
}
/** the one slider track: 6 px, filled in the colour, a 12 × 18 thumb */
function sliderTrack(x, ty, w, v, col, hot) {
  fillBox(x, ty, w, 6, 3, T.raised);
  if (v > 0.005) fillBox(x, ty, Math.max(6, w * v), 6, 3, col);
  var hxp = Math.max(x + 6, Math.min(x + w - 6, x + w * v));
  fillBox(hxp - 6, ty - 6, 12, 18, 3, hot ? lighten(T.t1, 0.08) : T.t1); rr(hxp - 5.5, ty - 5.5, 11, 17, 3); rgba(T.ink, 1); g.set_line_width(1); g.stroke();
  vline(hxp + 0.5, ty - 1, ty + 7, T.ink, 0.5);
}
function genSlider(key, label, x, y, w, col) {
  var v = gen[key], id = 'g:sl:' + key, dragging = drag && drag.id === id, hot = hover === id || dragging;
  R.push({ id: id, kind: 'gslider', key: key, x: x - 6, y: y + 12, w: w + 12, h: 22 });
  text(label, x, y + 11, F_L, 12, T.t2, 1, 0, 0.5);
  text(Math.round(v * 100) + '%', x + w, y + 11, F_M, 12, hot ? T.t1 : T.t2, 1, 1, 0);
  R.push({ id: 'gv:' + key, kind: 'gval', key: key, x: x + w - 40, y: y - 1, w: 40, h: 14 });
  sliderTrack(x, y + 19, w, v, col, hot);
}
function ledBar(x, y, n, lit, sw, sh, colOf) { for (var i = 0; i < n; i++) fillBox(x + i * (sw + 2), y, sw, sh, 1.5, i < lit ? colOf(i) : T.unlit); }

// ---- sections ----------------------------------------------------------------------------------------------
function header() {
  R.push({ id: 'logo', kind: 'button', x: 14, y: 10, w: 200, h: 38 });
  if (noteFlash > 0.02) { stsMark(30, 28, 26 * (1.06 + 0.12 * (1 - noteFlash)), spin); rgba(T.acid, 0.3 * noteFlash); g.fill(); }
  stsMark(30, 28, 26, spin); markFill(30, 28, 26); g.fill();
  var w1 = text('STS-', 50, 34, F_L, 25, T.t1, 1, 0, 0.6); text('ACID', 50 + w1 + 0.6, 34, F_L, 25, T.acid, 1, 0, 0.6);
  text('BY STEREOTAPE SYNDICATE', 51, 47, F_L, 10, T.t3, 1, 0, 1.6);
  // the preset: ‹  CATEGORY  • Name  001/008  ›  disk — on an underline, no box
  var bk = banks[curBank], mod = snapshot && stateKey() !== snapshot, fx0 = 372, fw = 336, fy = 14, fh = 30;
  iconButton('p:prev', fx0 - 34, fy, 30, 30, function (cx, cy) { chev(cx, cy, -1); });
  R.push({ id: 'p:bank', kind: 'button', x: fx0, y: fy, w: 80, h: fh }, { id: 'p:name', kind: 'button', x: fx0 + 82, y: fy, w: fw - 82, h: fh });
  var hb = hover === 'p:bank' || !!browse, cat = fit(bk.name.toUpperCase(), 64, F_L, 11, 0.5); font(F_L, 11);
  var cw = Math.max(50, g.text_measure(cat)[0] + 0.5 * cat.length + 14);
  rr(fx0 + 0.5, fy + 7.5, cw, 15, 7.5); rgba(hb ? T.acid : T.acidDim, 1); g.set_line_width(1); g.stroke();
  text(cat, fx0 + 0.5 + cw / 2, fy + 19, F_L, 11, hb ? T.acid : T.acidDim, 1, 0.5, 0.5);
  var nx = fx0 + 12 + cw;
  if (mod) { g.new_path(); g.arc(nx + 3, fy + 14.5, 3, 0, 2 * Math.PI); rgba(T.acid, 1); g.fill(); nx += 12; }
  text(fit(presetName, fw - (nx - fx0) - 74, F_L, 16, 0.5), nx, fy + 20.5, F_L, 16, hover === 'p:name' ? lighten(T.acid, 0.3) : T.acid, 1, 0, 0.5);
  text(pad3(presetPlace()[0]) + '/' + pad3(presetPlace()[1]), fx0 + fw, fy + 20, F_M, 12, T.t3, 1, 1, 0);   // the place among ALL the sounds; the bank is on the tag
  under(fx0, fy + fh - 1, fw, hover === 'p:name' || hb);
  iconButton('p:next', fx0 + fw + 4, fy, 30, 30, function (cx, cy) { chev(cx, cy, 1); });
  iconButton('p:save', fx0 + fw + 38, fy, 30, 30, function (cx, cy) { rr(cx - 6, cy - 6, 12, 12, 2); g.stroke(); g.new_path(); g.rectangle(cx - 3, cy - 6, 6, 4); g.fill(); g.new_path(); g.rectangle(cx - 3, cy + 1.5, 6, 3); g.fill(); });
  if (mod) { g.new_path(); g.arc(fx0 + fw + 64, fy + 6, 3, 0, 2 * Math.PI); rgba(T.acid, 1); g.fill(); }
  // LOAD · EXPORT · OUT · ?
  pill('br:load', 802, 14, 54, 30, 'LOAD', false, T.acid); pill('br:export', 862, 14, 70, 30, 'EXPORT', false, T.acid);
  text('OUT', 944, 33, F_L, 12, T.t2, 1, 0, 0.5);
  var segs = 12, db = outLvl > 1e-5 ? 20 * Math.log(outLvl) / Math.LN10 : -99, lit = Math.max(0, Math.min(segs, Math.ceil((db + 36) / 3)));
  ledBar(972, 26, segs, lit, 3.5, 6, function (i) { var d = -36 + 3 * (i + 1); return d > -3 ? T.danger : d > -12 ? T.acid : T.acidDim; });
  if (now() - clipAt < 2000) fillBox(972 + 11 * 5.5, 26, 3.5, 6, 1.5, T.danger);
  iconButton('logo', 1054, 14, 30, 30, function (cx, cy) { text('?', cx, cy + 5.5, F_L, 16, null, 1, 0.5, 0); });
}
function voicePro() {
  var ry = 76, rh = 24;
  text('WAVE', VX, ry + 16.5, F_L, 12, T.t2, 1, 0, 0.5); segmented('sw:wave', 'wave', VX + 40, ry, 88, rh, [sawIcon, sqrIcon], T.acid);
  text('OCT', VX + 152, ry + 16.5, F_L, 12, T.t2, 1, 0, 0.5); segmented('sw:octave', 'octave', VX + 180, ry, 108, rh, ['0', '−1', '−2'], T.acid);
  pill('sw:extend', VX + VW - 56, ry, 56, rh, 'EXT', vals.extend > 0.5, T.acid, 'toggle', 'extend');
  // five columns: the outer knobs' ticks touch the row's edges (VX … VX+VW), equal gaps between; rows on equal vertical gaps
  var tk = 35, step = (VW - 2 * tk) / 4;
  for (var k = 0; k < 5; k++) {
    var cx = VX + tk + step * k;
    knob(BIG[k][0], cx, 153, 28, BIG[k][1], k === 4 ? T.accent : T.acid);
    knob(SMALL[k][0], cx, 267, 22, SMALL[k][1], T.neutral);
  }
}
function sawIcon(cx, cy) { g.new_path(); g.move_to(cx - 9, cy + 4); g.line_to(cx - 1, cy - 4); g.line_to(cx - 1, cy + 4); g.line_to(cx + 7, cy - 4); g.line_to(cx + 7, cy + 4); g.stroke(); }
function sqrIcon(cx, cy) { g.new_path(); g.move_to(cx - 9, cy + 4); g.line_to(cx - 9, cy - 4); g.line_to(cx, cy - 4); g.line_to(cx, cy + 4); g.line_to(cx + 9, cy + 4); g.line_to(cx + 9, cy - 4); g.stroke(); }
/** the engine's 4-stage diode ladder (acid-gen.mjs), linearised: H = 5·bcomp / (D/2 + k·HP) — D from the four coupled
 *  stages (first one half the capacitance), k = the engine's resonance feedback, HP = the 60 Hz high-pass in the loop */
function ladderDb(f, fc, res, fs) {
  var c = function (re, im) { return [re, im || 0]; }, add = function (a, b) { return [a[0] + b[0], a[1] + b[1]]; };
  var mul = function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; };
  var dv = function (a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  var W = 0.5586592178770949, fsos = fs * 4, ra = 0.92 * (1 - (1 - res) * (1 - res)), gl = Math.min(2 * Math.PI * fc * W / fsos, 0.35), chp = 1 - Math.exp(-2 * Math.PI * 60 / fsos);
  var k = (47.5 / (1 + 4 * gl)) * (1 + 0.75 * chp / gl) * ra, bcomp = 1 + 0.45 * k / 5;
  var s = c(0, f / (W * fc)), s2 = add(s, c(2)), s22 = mul(s2, s2), hp = dv(s, add(s, c(60 / (W * fc))));
  var D = add(mul(mul(add(s, c(4)), s2), add(s22, c(-2))), mul(c(-2), add(s22, c(-1))));
  var H = dv(c(5 * bcomp), add(mul(D, c(0.5)), mul(c(k), hp)));
  return 20 * Math.log(Math.sqrt(H[0] * H[0] + H[1] * H[1])) / Math.LN10;
}
function filterPro() {
  var x = FX, y = 76, w = FW, h = 196;
  fillBox(x, y, w, h, 6, T.inset);
  var LO = 20, HI = 20000, px = x + 6, pw = w - 12, pTop = y + 40, pBot = y + h - 18;
  var xOf = function (f) { return px + pw * Math.log(f / LO) / Math.log(HI / LO); };
  [100, 1000, 10000].forEach(function (f) { var gx = Math.round(xOf(f)) + 0.5; vline(gx, y + 4, y + h - 4, T.cellOff); text(f >= 1000 ? (f / 1000) + 'k' : '' + f, gx + 4, y + h - 6, F_M, 11, T.t3, 1, 0, 0); });
  var live = eng.amp > 0.002, res01 = vals.resonance / 100, efs = eng.fs || 44100;
  var fcShow = live ? dispFc : baseCutoff(), fc = Math.max(LO, Math.min(HI, fcShow));
  var y0 = pTop + (pBot - pTop) * 0.3, yOf = function (db) { return db > 0 ? y0 - (db / 30) * (y0 - pTop) : y0 + (-db / 54) * (pBot - y0); };
  hline(x + 4, x + w - 4, Math.round(yOf(0)) + 0.5, T.cellOff); hline(x + 4, x + w - 4, Math.round(yOf(-24)) + 0.5, T.cellOff);
  var pts = [], floor = y + h - 1;
  for (var k = 0; k <= 120; k++) {
    var f = LO * Math.pow(HI / LO, k / 120), yk = yOf(Math.min(30, ladderDb(f, fc, res01, efs))), xk = px + (pw * k) / 120;
    if (yk >= floor) { if (pts.length) { var lp = pts[pts.length - 1], tt = (floor - lp[1]) / (yk - lp[1]); pts.push([lp[0] + (xk - lp[0]) * tt, floor]); } break; }
    pts.push([xk, yk]);
  }
  g.new_path(); g.move_to(pts[0][0], floor); pts.forEach(function (p) { g.line_to(p[0], p[1]); }); g.line_to(pts[pts.length - 1][0], floor); g.close_path();
  vgrad(pTop - 20, floor, [[0, T.acid, 0.12], [1, T.acid, 0]]); g.fill();
  var cxp = xOf(fc), cyp = Math.max(pTop + 3, yOf(Math.min(30, ladderDb(fc, fc, res01, efs)))), cd = drag && drag.id === 'curve', hc = hover === 'curve' || cd;
  dashV(Math.round(cxp) + 0.5, y + 4, y + h - 4, T.acid, 0.4);
  g.new_path(); pts.forEach(function (p, i) { if (i) g.line_to(p[0], p[1]); else g.move_to(p[0], p[1]); }); rgba(T.acid, 1); g.set_line_width(2); g.set_line_join('round'); g.stroke();
  // the handle: drag sideways = CUTOFF, up / down = RESO
  visor = { x: px, w: pw, LO: LO, HI: HI, knob: cd ? drag.axis : null };
  R.push({ id: 'curve', kind: 'curve', x: cxp - 12, y: cyp - 12, w: 24, h: 24 });
  g.new_path(); g.arc(cxp, cyp, hc ? 5 : 4, 0, 2 * Math.PI);
  if (hc) halo(T.acid, cd, 2);
  rgba(T.inset, 1); g.fill_preserve(); rgba(T.acid, 1); g.set_line_width(2); g.stroke();
  if (noteFlash > 0.02) { g.new_path(); g.arc(cxp, cyp, 4 + 5 * noteFlash, 0, 2 * Math.PI); rgba(T.acid, 0.25 * noteFlash); g.set_line_width(2); g.stroke(); }
  text(hz(fcShow), x + 12, y + 26, F_MS, 20, T.acid, 1, 0, 0);
  text('RES ' + Math.round(vals.resonance) + '%  ENV ' + Math.round(vals.envmod) + '%', x + 12, y + 41, F_M, 11, T.t3, 1, 0, 0);
  text('FILTER RESPONSE', x + w - 10, y + 18, F_L, 11, T.t3, 1, 1, 0.5);
  if (live) text(noteName(eng.pitch), x + w - 10, y + 34, F_MS, 12, eng.acc > 0.5 ? T.accent : T.t1, 1, 1, 0);
  if (status.a > 0.02) text(status.text, x + w / 2, y + h - 24, F_L, 12, T.acid, Math.min(1, status.a * 2), 0.5, 0.5);
  if (overlay.a > 0.01) {
    font(F_MS, 16); var tw = g.text_measure(overlay.text)[0]; font(F_L, 12); var lw = g.text_measure(overlay.label)[0] + overlay.label.length * 0.5;
    var ow = Math.max(tw, lw) + 32, ox = x + (w - ow) / 2, oy = y + h / 2 - 22;
    fillBox(ox, oy, ow, 44, 4, T.raised, 0.96 * overlay.a);
    text(overlay.label, x + w / 2, oy + 17, F_L, 12, T.t2, overlay.a, 0.5, 0.5); text(overlay.text, x + w / 2, oy + 36, F_MS, 16, T.acid, overlay.a, 0.5, 0);
  }
  // scope (no frame: the trace on its baseline) · ENV · VCA
  var sy = 286, sh = 44, mx = x, mw = 140, my = sy + sh / 2;
  if (scope.length && eng.amp > 0.0005) {
    var period = eng.fs / (440 * Math.pow(2, (eng.pitch - 69) / 12)), n = Math.min(scope.length - 2, Math.max(64, Math.round(period * 2.5)));
    var st = scope.length - n - 1; while (st > 1 && !(scope[st - 1] < 0 && scope[st] >= 0)) st--;
    var peak = 0.05; for (var i = 0; i < n; i++) peak = Math.max(peak, Math.abs(scope[st + i]));
    g.new_path(); for (var j = 0; j < n; j++) { var sxp = mx + (mw * j) / (n - 1), syp = my - (scope[st + j] / peak) * (sh * 0.42); if (j) g.line_to(sxp, syp); else g.move_to(sxp, syp); }
    rgba(T.slide, 0.8); g.set_line_width(1.5); g.set_line_join('round'); g.stroke();
  }
  var dimOf = function (i2) { return i2 < 11 ? T.acidDim : T.acid; };
  meterRow('m:env', 'ENV', x + 160, sy + 2, envDisp, envPk, T.acid);
  meterRow('m:vca', 'VCA', x + 160, sy + 24, vcaDisp, vcaPk, T.slide);
}
/** an envelope meter: name, 16 segments (dim → bright as it rises), a peak that holds then falls */
function meterRow(id, label, x, y, v, pk, col) {
  R.push({ id: id, kind: 'meter', x: x, y: y, w: 240, h: 18 });
  text(label, x, y + 13, F_L, 12, T.t2, 1, 0, 0.5);
  var n = 16, lit = Math.round(clamp01(v) * n), pi = Math.round(clamp01(pk) * n) - 1;
  for (var i = 0; i < n; i++) fillBox(x + 36 + i * 12, y, 10, 18, 2, i < lit ? (i < 11 ? mix(col, T.ground, 0.35) : col) : T.unlit);
  if (pi >= 0 && pi >= lit) fillBox(x + 36 + pi * 12, y, 10, 18, 2, T.t1, 0.85);
}
/** a small knob on a bar: LABEL (knob) value, drawn leftwards from `right`; returns its left edge */
function grooveKnob(k, label, right, cy) {
  var hot = hover === 'k:' + k || (drag && drag.id === 'k:' + k), vw = 34, r = 11;
  var vx = right - vw, kx = vx - 6 - (r + 7);
  knob(k, kx, cy, r, label, T.neutral, true);
  text(fmt(k, vals[k]), vx, cy + 4.5, F_M, 12, hot ? T.t1 : T.t2, 1, 0, 0);
  R.push({ id: 'kv:' + k, kind: 'kval', k: k, x: vx - 2, y: cy - 9, w: vw + 2, h: 18 });
  font(F_L, 12); var lw = g.text_measure(label)[0] + label.length * 0.5, lx = kx - (r + 7) - 6 - lw;
  text(label, lx, cy + 4.5, F_L, 12, T.t2, 1, 0, 0.5);
  return lx;
}
function generatorPro() {
  var x = GNX2, w = GNW2, y0 = 325;
  // the pattern now: ‹ name ›, then clear and rotate
  var py = y0 + 36, ph = 28, pw = w - 100;
  iconButton('b:prev', x, py, 26, ph, function (cx, cy) { chev(cx, cy, -1); });
  R.push({ id: 'b:pat', kind: 'button', x: x + 28, y: py, w: pw - 56, h: ph });
  text(fit(patName, pw - 64, F_L, 15, 0.3), x + pw / 2, py + 19, F_L, 15, hover === 'b:pat' ? lighten(T.acid, 0.3) : T.acid, 1, 0.5, 0.3);
  under(x + 28, py + ph - 2, pw - 56, hover === 'b:pat');
  iconButton('b:next', x + pw - 26, py, 26, ph, function (cx, cy) { chev(cx, cy, 1); });
  iconButton('b:clear', x + w - 88, py, 28, ph, function (cx, cy) { g.new_path(); g.move_to(cx - 4.5, cy - 4.5); g.line_to(cx + 4.5, cy + 4.5); g.move_to(cx + 4.5, cy - 4.5); g.line_to(cx - 4.5, cy + 4.5); g.stroke(); }, true);
  iconButton('b:left', x + w - 58, py, 28, ph, function (cx, cy) { arrow(cx, cy, -1); });
  iconButton('b:right', x + w - 28, py, 28, ph, function (cx, cy) { arrow(cx, cy, 1); });
  // GENERATE
  var gy = y0 + 84, gh = 30, hot = hover === 'g:quick', fl = genFlash;
  R.push({ id: 'g:quick', kind: 'button', x: x, y: gy, w: w, h: gh });
  rr(x, gy, w, gh, 6); if (hot || fl > 0.02) halo(T.acid, fl > 0.3, 1);
  rgba(hot ? lighten(T.acid, 0.08) : lighten(T.acid, 0.18 * fl), 1); g.fill();
  text('GENERATE', x + w / 2, gy + gh / 2 + 5.6, F_L, 16, T.ink, 1, 0.5, 2);
  // style · key · scale
  var sy = y0 + 146, sw1 = 132, sw2 = 72, sw3 = w - sw1 - sw2 - 24;
  text('STYLE', x, sy, F_L, 12, T.t2, 1, 0, 0.5); text('KEY', x + sw1 + 12, sy, F_L, 12, T.t2, 1, 0, 0.5); text('SCALE', x + sw1 + sw2 + 24, sy, F_L, 12, T.t2, 1, 0, 0.5);
  selector('q:style', x, sy + 6, sw1, 26, GEN_STYLES[gen.style], T.acid);
  selector('q:root', x + sw1 + 12, sy + 6, sw2, 26, NAMES[(gen.root + 12) % 12], T.acid);
  selector('q:scale', x + sw1 + sw2 + 24, sy + 6, sw3, 26, SCALE_SHORT[GEN_SCALES[gen.scale]] || GEN_SCALES[gen.scale], T.acid);   // the full name is in its list
  // the four amounts
  var cw = (w - 24) / 2;
  genSlider('density', 'DENSITY', x, y0 + 198, cw, T.acid); genSlider('accents', 'ACCENTS', x + cw + 24, y0 + 198, cw, T.accent);
  genSlider('slides', 'SLIDES', x, y0 + 236, cw, T.slide); genSlider('octaves', 'OCTAVES', x + cw + 24, y0 + 236, cw, T.octave);
  // MUTATE | MEDIUM ▾ · UNDO · DRAG MIDI
  var by = y0 + 292, bh = 30, bw = 0;
  pill('g:mut', x, by, 72, bh, 'MUTATE', false, T.acid);
  var hl = hover === 'g:mutlvl'; R.push({ id: 'g:mutlvl', kind: 'button', x: x + 74, y: by, w: 76, h: bh });
  fillBox(x + 74, by, 76, bh, 4, hl ? lighten(T.raised, 0.1) : T.raised, hl ? 1 : 0.7);
  text(MUT_LVLS[mutLvl], x + 84, by + 19.6, F_L, 12, hl ? T.t1 : T.t2, 1, 0, 0.4); rgba(hl ? T.t1 : T.t2, 1); caret(x + 140, by + bh / 2);
  var canUndo = history.length > 0, ux = x + 158, uw = 72;
  pill('g:undo', ux, by, uw, bh, '', false, T.acid); text('UNDO', ux + uw / 2, by + 19.6, F_L, 13, canUndo ? T.t1 : T.tDis, 1, 0.5, 0.5);
  var mx = ux + uw + 8, mw = x + w - mx, hm = hover === 'midi';
  R.push({ id: 'midi', kind: 'button', x: mx, y: by, w: mw, h: bh });
  fillBox(mx, by, mw, bh, 4, hm ? lighten(T.raised, 0.1) : T.raised, hm ? 1 : 0.7);
  rgba(T.slide, 1); for (var d = 0; d < 6; d++) { g.new_path(); g.arc(mx + 14 + (d % 2) * 4, by + 10 + Math.floor(d / 2) * 4.5, 1.1, 0, 2 * Math.PI); g.fill(); }
  text('DRAG MIDI', mx + mw / 2 + 8, by + 19.6, F_L, 13, T.slide, 1, 0.5, 0.4);
}
function stepPitch(s) { return 48 + (s.note | 0) + 12 * ((s.oct | 0) - 1) - 12 * Math.round(vals.octave); }
function sequencerPro() {
  var on = vals.seqon > 0.5, live = vals.sync > 0.5, len = activeLen();
  // one row, every control centred on cy (the PATTERN column's first row shares it)
  var cy = 375, bh = 24, by = cy - bh / 2, x = SQX;
  iconButton('seq:wide', x - 4, cy - 13, 26, 26, function (cx, cy) {   // maximise (arrows out) / minimise (arrows in)
    var e = 5.5, h = 3.5, out = !seqWide;
    [[1, -1], [-1, 1]].forEach(function (q) {
      var tx = cx + q[0] * e, ty = cy + q[1] * e, ix = cx + q[0] * 1.5, iy = cy + q[1] * 1.5, hx2 = out ? tx : ix, hy = out ? ty : iy;
      g.new_path(); g.move_to(ix, iy); g.line_to(tx, ty); g.stroke();
      g.new_path(); g.move_to(hx2 - q[0] * h * (out ? 1 : -1), hy); g.line_to(hx2, hy); g.line_to(hx2, hy - q[1] * h * (out ? 1 : -1)); g.stroke();
    });
  }); x += 30;
  segmented('sw:seqon', 'seqon', x, by, 60, bh, ['OFF', 'ON'], T.acid); x += 68;
  segmented('sw:sync', 'sync', x, by, 80, bh, ['FREE', 'HOST'], T.acid); x += 92;
  var ht = window.STS_HOST_TEMPO, tempo = live ? (ht > 0 ? ht.toFixed(1) : 'SYNC') : vals.bpm.toFixed(1);
  field('f:bpm', 'bpm', x, by, 82, bh, tempo, live && !(ht > 0) ? '' : 'BPM', live); x += 96;
  text('STEPS', x, cy + 4.5, F_L, 12, T.t2, 1, 0, 0.5); field('f:seqlen', 'seqlen', x + 40, by, 26, bh, '' + len, '', false); x += 80;
  if (seqWide) {   // the PATTERN column is hidden: its main action stays at hand
    var hg = hover === 'g:quick'; R.push({ id: 'g:quick', kind: 'button', x: x, y: by, w: 110, h: bh });
    fillBox(x, by, 110, bh, 4, hg ? lighten(T.acid, 0.08) : lighten(T.acid, 0.18 * genFlash)); text('GENERATE', x + 55, cy + 4.2, F_L, 12, T.ink, 1, 0.5, 1.5);
  }
  // groove: SWING · GATE as small knobs, right-aligned
  var gx = grooveKnob('gatelen', 'GATE', 1076, cy); grooveKnob('swing', 'SWING', gx - 18, cy);
  // row labels (NOTE toggles C ↔ C3)
  var hn = hover === 'notemode'; R.push({ id: 'notemode', kind: 'button', x: SQX - 4, y: LANE_TOP, w: 46, h: 36 });
  text('NOTE', SQX, LANE_TOP + 14, F_L, 12, hn ? T.t1 : T.t2, 1, 0, 0.5);
  text(absPitch ? 'C3' : 'C', SQX, LANE_TOP + 30, F_M, 11, hn ? T.t2 : T.tDis, 1, 0, 0);
  for (var rl = 0; rl < 4; rl++) text(ROW_K[rl][1], SQX, ROW_Y[rl] + 13.5, F_L, 12, T.t2, 1, 0, 0.5);
  for (var gi = 1; gi < 4; gi += 2) fillBox(colX(gi * 4) - 2, LANE_TOP, colX(gi * 4 + 3) + COL_W + 2 - (colX(gi * 4) - 2), LANE_BOT - LANE_TOP, 4, T.band);   // groups 2 and 4: one band each   // groups 2 and 4: one band each
  for (var i = 0; i < NS; i++) {
    var cx0 = colX(i), s = steps[i], act = i < len, playing = on && i === cur, fl = on ? flash[i] : 0, gate = s.gate > 0.5, A = act ? (on ? 1 : 0.55) : 0.3;
    var sel = i === selStep, oct = (s.oct | 0) - 1, laneH = LANE_BOT - LANE_TOP;
    if (act) R.push({ id: 'note:' + i, kind: 'note', i: i, x: cx0 - 1.5, y: LANE_Y, w: COL_W + 3, h: LANE_H });
    if (act && hover === 'note:' + i) fillBox(cx0, LANE_TOP, COL_W, laneH, 3, WHITE, 0.03);
    if (sel) { fillBox(cx0 - 2, LANE_TOP, COL_W + 4, ROW_Y[3] + ROW_H - LANE_TOP + 2, 4, WHITE, 0.07); g.new_path(); g.rectangle(cx0, LANE_TOP, COL_W, 2); rgba(T.t2, 1); g.fill(); }
    var nm = gate ? (absPitch ? noteName(stepPitch(s)) : NAMES[s.note % 12] + (s.note === 12 ? '+' : '')) : '—';
    text(nm, cx0 + COL_W / 2, LANE_TOP + 17, F_MS, 12, gate ? T.t1 : T.t3, A, 0.5, 0);
    var ny = noteY(s.note | 0), bw = COL_W - 8 + 4 * fl, bx = cx0 + COL_W / 2 - bw / 2, col = s.acc > 0.5 ? T.accent : T.acid;
    if (gate) {
      rr(bx, ny - 3, bw, 6, 3); if (fl > 0.05) halo(col, false, 0.5); rgba(col, A); g.fill();
      if (oct !== 0 && !absPitch) { var ty = oct > 0 ? ny - 9 : ny + 9, dy = oct > 0 ? -1 : 1, mxx = cx0 + COL_W / 2; g.new_path(); g.move_to(mxx - 3.5, ty - dy * 1.5); g.line_to(mxx + 3.5, ty - dy * 1.5); g.line_to(mxx, ty + dy * 2.5); g.close_path(); rgba(T.octave, A); g.fill(); }
    } else fillBox(cx0 + COL_W * 0.36, LANE_TOP + laneH / 2 + 8, COL_W * 0.28, 2, 1, T.t3, 0.5 * A);
    for (var r = 0; r < 4; r++) {
      var k = ROW_K[r][0], ry = ROW_Y[r], id = 'cell:' + k + ':' + i, cOn, lab = '';
      if (k === 'oct') { cOn = oct !== 0; lab = oct > 0 ? '+1' : oct < 0 ? '−1' : ''; } else cOn = s[k] > 0.5;
      var colr = k === 'acc' ? T.accent : k === 'slide' ? T.slide : k === 'oct' ? T.octave : T.acidDim, hot = act && hover === id;
      if (act) R.push({ id: id, kind: 'cell', k: k, i: i, x: cx0 - 1.5, y: ry - 2, w: COL_W + 3, h: ROW_H + 4 });
      fillBox(cx0, ry, COL_W, ROW_H, 3, cOn ? colr : (hot ? lighten(T.cellOff, 0.08) : T.cellOff), A);
      if (lab) text(lab, cx0 + COL_W / 2, ry + 13.5, F_MS, 11, T.ink, A, 0.5, 0);
    }
    if (playing) { g.new_path(); g.rectangle(cx0, LANE_TOP, COL_W, ROW_Y[3] + ROW_H - LANE_TOP); rgba(T.acid, 0.05 + 0.13 * fl); g.fill(); }   // pulses on each step
    text('' + (i + 1), cx0 + COL_W / 2, NUM_Y, F_M, 12, playing ? T.acid : (sel ? T.t1 : (i % 4 === 0 ? T.t1 : T.t2)), act ? 1 : 0.3, 0.5, 0);
    if (playing) { g.new_path(); g.rectangle(cx0 + 6, NUM_Y + 5, COL_W - 12, 3); rgba(T.acid, 0.55 + 0.45 * fl); g.fill(); }
  }
  for (var j = 0; j < len; j++) {
    var a = steps[j]; if (!(a.slide > 0.5 && a.gate > 0.5)) continue;
    var y1 = noteY(a.note | 0), x1 = colX(j) + COL_W - 4;
    g.new_path(); g.arc(x1, y1, 2, 0, 2 * Math.PI); rgba(T.slide, on ? 1 : 0.55); g.fill();
    var b = j + 1 < len ? steps[j + 1] : null;
    if (b && b.gate > 0.5) { var x2 = colX(j + 1) + 4, y2 = noteY(b.note | 0); g.new_path(); g.move_to(x1, y1); g.curve_to(x1 + 6, y1, x2 - 6, y2, x2, y2); rgba(T.slide, on ? 1 : 0.55); g.set_line_width(2); g.set_line_cap('round'); g.stroke(); }
    else for (var dd = 0; dd < 3; dd++) { g.new_path(); g.move_to(x1 + 3 + dd * 5, y1); g.line_to(x1 + 5.5 + dd * 5, y1); rgba(T.slide, 0.8); g.set_line_width(2); g.stroke(); }
  }
  if (!on) { var mx0 = colX(8) - 2; fillBox(mx0 - 60, LANE_TOP + 44, 120, 30, 4, T.raised, 0.96); text('MIDI PLAY', mx0, LANE_TOP + 64, F_L, 13, T.t1, 1, 0.5, 1); }
}

// ---- overlays ----------------------------------------------------------------------------------------------
function panelBg(x, y, w, h) { fillBox(x, y, w, h, 6, T.raised); rr(x + 0.5, y + 0.5, w - 1, h - 1, 6); rgba(T.border, 1); g.set_line_width(1); g.stroke(); }
function browser() {
  // the whole top of the window: SOUNDS (the sound banks) or PATTERNS (the sequencer's library) — every tab in view
  // with its count, four columns, the page shown plainly
  var L = browseList(), b = L[browse.bank] || L[0], x = 24, y = 50, w = 1052, h = 292;
  R.push({ id: 'br:bg', kind: 'block', x: x, y: y, w: w, h: h });
  panelBg(x, y, w, h);
  var ty = y + 10, pat = !!browse.pat;
  pill(pat ? 'br:mode' : 'br:m:snd', x + 10, ty, 92, 26, 'SOUNDS', !pat, T.acid, pat ? 'button' : 'block');
  pill(pat ? 'br:m:pat' : 'br:mode', x + 106, ty, 100, 26, 'PATTERNS', pat, T.slide, pat ? 'block' : 'button');
  var tx0 = x + 222, tw = Math.min(130, (w - 232) / Math.max(1, L.length));
  for (var t = 0; t < L.length; t++) {
    var sel = t === browse.bank, id = 'br:tab:' + t, tx = tx0 + t * tw;
    R.push({ id: id, kind: 'tab', bank: t, x: tx, y: ty, w: tw - 4, h: 26 });
    if (sel) fillBox(tx, ty, tw - 4, 26, 4, pat ? T.slide : T.acid); else if (hover === id) fillBox(tx, ty, tw - 4, 26, 4, WHITE, 0.06);
    text(fit(L[t].name.toUpperCase() + ' ' + L[t].presets.length, tw - 12, F_L, 12, 0.4), tx + (tw - 4) / 2, ty + 17.5, F_L, 12, sel ? T.ink : T.t1, 1, 0.5, 0.4);
  }
  var pages = Math.max(1, Math.ceil(b.presets.length / PER_PAGE)); browse.page = Math.min(browse.page, pages - 1);
  var ly = ty + 38, rows = 8, cols = 4, colW = (w - 16 - (cols - 1) * 8) / cols;
  if (!b.presets.length) text(b.user ? 'Save a sound with the disk button' : 'Empty', x + w / 2, ly + 90, F_LM, 14, T.t3, 1, 0.5, 0);
  for (var k = 0; k < PER_PAGE; k++) {
    var pi = browse.page * PER_PAGE + k, p = b.presets[pi]; if (!p) break;
    var ix = x + 8 + Math.floor(k / rows) * (colW + 8), iy = ly + (k % rows) * 25;
    var isCur = pat ? p.i === patIdx : (browse.bank === curBank && pi === curPreset), idp = 'br:p:' + pi;
    R.push({ id: idp, kind: 'preset', bank: browse.bank, i: pi, x: ix, y: iy, w: colW, h: 23 });
    if (isCur || hover === idp) fillBox(ix, iy, colW, 23, 3, isCur ? (pat ? T.slide : T.acid) : WHITE, isCur ? 0.14 : 0.05);
    text(fit(p.n, colW - 14, F_LM, 14, 0), ix + 8, iy + 16, F_LM, 14, isCur ? (pat ? T.slide : T.acid) : T.t1, 1, 0, 0);
  }
  var fy = y + h - 34;
  if (pages > 1) {
    iconButton('br:pgprev', x + w - 170, fy, 30, 26, function (cx, cy) { chev(cx, cy, -1); });
    text('PAGE ' + (browse.page + 1) + ' / ' + pages, x + w - 92, fy + 17.5, F_L, 12, T.t1, 1, 0.5, 0.6);
    iconButton('br:pgnext', x + w - 40, fy, 30, 26, function (cx, cy) { chev(cx, cy, 1); });
  }
  text(pat ? 'A pattern sets the steps, length, swing and gate — never the sound' : 'A preset sets the sound only — never the sequencer', x + 12, fy + 17, F_LM, 12, T.t3, 1, 0, 0);
  if (!pat && b.user) pill('br:del', x + 420, fy, 70, 26, 'DELETE', false, T.danger);
}
function aboutPanel() {
  var w = 640, h = 340, x = (PW - w) / 2, y = 116;
  R.push({ id: 'a:bg', kind: 'about', x: 0, y: 0, w: PW, h: PH });
  rgba(BLACK, 0.45); g.rectangle(0, 0, PW, PH); g.fill();
  panelBg(x, y, w, h);
  R.push({ id: 'a:box', kind: 'block', x: x, y: y, w: w, h: h });
  stsMark(x + 36, y + 36, 30, 0); markFill(x + 36, y + 36, 30); g.fill();
  var w1 = text('STS-', x + 60, y + 44, F_L, 26, T.t1, 1, 0, 0.6); text('ACID', x + 60 + w1 + 0.6, y + 44, F_L, 26, T.acid, 1, 0, 0.6);
  text('BASSLINE SYNTH & SEQUENCER', x + 61, y + 60, F_L, 11, T.t3, 1, 0, 1);
  var lines = [['KNOBS', 'drag · Shift fine · double-click or Ctrl+click resets · click the value to type · right-click'],
    ['STEPS', 'draw notes · drag the rows · ← → select · ↑ ↓ pitch (Shift octave)'],
    ['PATTERN', 'GENERATE · MUTATE (▾ intensity) · Ctrl+Z / Ctrl+Shift+Z · Ctrl+C / Ctrl+V'],
    ['FILTER', 'drag the point on the curve: sideways = CUTOFF, up / down = RESO'],
    ['SEQ OFF', 'play from MIDI · legato notes slide'], ['KEY', 'with SEQ on, a held key transposes the pattern']];
  lines.forEach(function (l, i) { var ly = y + 96 + i * 24; text(l[0], x + 24, ly, F_L, 12, T.acid, 1, 0, 0.5); text(l[1], x + 104, ly, F_LM, 14, T.t1, 1, 0, 0); });
  var zy = y + h - 76; text('INTERFACE SCALE', x + 24, zy + 18, F_L, 12, T.t2, 1, 0, 0.5);
  var zNow = typeof STS_SHIM !== 'undefined' ? STS_SHIM.zoom() : 1;
  [0.75, 1, 1.25, 1.5, 2].forEach(function (z, i) { pill('z:' + z, x + 160 + i * 64, zy, 54, 26, Math.round(z * 100) + '%', zNow === z, T.acid); });
  aboutLink('a:site', 'stslabs.tech', 'https://stslabs.tech', x + w - 24, y + 36, F_MS, 13, T.acid);
  aboutLink('a:ig', '@sts.labs', 'https://instagram.com/sts.labs', x + w - 24, y + 56, F_M, 12, T.t2);
  text('© 2026 STS LABS BY STEREOTAPE SYNDICATE · V' + VERSION, x + w / 2, y + h - 16, F_L, 11, T.t3, 1, 0.5, 0.8);
}
/** a link in About, right-aligned at `right`: the host opens it in the browser */
function aboutLink(id, label, url, right, y, f, fs, col) {
  var hot = hover === id, tw = text(label, right, y, f, fs, hot ? lighten(col, 0.3) : col, 1, 1, 0);
  R.push({ id: id, kind: 'link', url: url, x: right - tw - 4, y: y - fs - 2, w: tw + 8, h: fs + 8 });
  if (hot) hline(right - tw, right, y + 3.5, col, 0.8);
}
/** an open list (selectors, MUTATE intensity, right-click menus) */
function pickList() {
  var p = pick, ih = 24, h = p.items.length * ih + 8, y = Math.max(8, Math.min(p.y, PH - h - 8)), x = Math.max(8, Math.min(p.x, PW - p.w - 8));
  R.push({ id: 'pk:bg', kind: 'block', x: x, y: y, w: p.w, h: h });
  panelBg(x, y, p.w, h);
  p.items.forEach(function (it, i) {
    var iy = y + 4 + i * ih, id = 'pk:' + i, hot = hover === id;
    R.push({ id: id, kind: 'pick', i: i, x: x + 4, y: iy, w: p.w - 8, h: ih });
    if (hot || i === p.sel) fillBox(x + 4, iy, p.w - 8, ih, 3, i === p.sel ? T.acid : WHITE, i === p.sel ? 0.14 : 0.06);
    text(it, x + 12, iy + 16.5, F_L, 13, i === p.sel ? T.acid : T.t1, 1, 0, 0.4);
  });
}
var TIPS = {
  'k:cutoff': 'Low-pass filter cutoff', 'k:resonance': 'Filter resonance: the squelch', 'k:envmod': 'How far the envelope opens the filter', 'k:decay': 'Filter envelope decay',
  'k:accent': 'How hard accented steps hit', 'k:tune': 'Pitch, in semitones', 'k:sub': 'Sub-oscillator level, an octave down', 'k:drive': 'Saturation', 'k:tone': 'Brightness of the output',
  'k:volume': 'Output level', 'k:swing': 'Delays every second 16th', 'k:gatelen': 'Length of the notes that do not slide',
  'sw:wave': 'Oscillator waveform', 'sw:octave': 'Transposes the whole instrument down', 'sw:extend': 'Extends the cutoff range an octave lower (135 Hz – 2.2 kHz)',
  'g:quick': 'A new line from Style, Key, Scale and the four amounts · UNDO goes back',
  'g:mut': 'A variation: swaps colour notes, jumps roots an octave, moves accents, rewrites the turnaround or moves the slides · UNDO goes back',
  'g:mutlvl': 'Mutate intensity: SUBTLE (1 pass), MEDIUM (2), WILD (4)',
  'g:undo': 'Undo the last pattern change · Ctrl+Z (Ctrl+Shift+Z redoes)', 'midi': 'Drag the pattern onto a MIDI track of your DAW · click to save it as a .mid file', 'b:clear': 'Clear the pattern · Ctrl+Backspace · UNDO restores it',
  'b:left': 'Rotate the pattern one step left · Shift+←', 'b:right': 'Rotate the pattern one step right · Shift+→', 'b:pat': 'The pattern library: click for the list (by group), ‹ › to step through',
  'p:name': 'Browse presets', 'p:bank': 'Browse presets', 'p:prev': 'Previous preset', 'p:next': 'Next preset',
  'p:save': 'Save this sound to the User bank', 'br:load': 'Import a preset bank (.json)', 'br:export': 'Export the User bank (.json)', 'logo': 'About · interface scale · shortcuts',
  'sw:seqon': 'Sequencer on, or play the voice from MIDI', 'sw:sync': 'Run at its own tempo (FREE) or follow the host (HOST)', 'f:bpm': 'Tempo when FREE · drag, scroll or click to type',
  'f:seqlen': 'Pattern length in steps · drag, scroll or click to type', 'q:style': 'Generator style · click for the list', 'q:root': 'Key · click for the list',
  'q:scale': 'Scale (AUTO = the style’s own) · click for the list', 'curve': 'Drag: sideways = CUTOFF, up / down = RESO', 'seq:wide': 'Wide sequencer: hides the PATTERN column for roomier steps (click again to bring it back)',
  'm:env': 'Filter envelope: how far it is opening the cutoff right now', 'm:vca': 'Amplitude (VCA): how loud the voice is right now', 'b:clear': 'Clear the pattern · Ctrl+Backspace · UNDO restores it', 'notemode': 'Note names: C, or C3 with the octaves',
};
function tipFor(id) {
  if (!id) return null;
  if (id.indexOf('k:') === 0) { var k = id.slice(2); return [knobLabel(k) + ' · ' + fmt(k, vals[k]), (TIPS[id] || '') + ' · right-click for options']; }
  if (id.indexOf('g:sl:') === 0) { var gk = id.slice(5); return [gk.toUpperCase() + ' · ' + Math.round(gen[gk] * 100) + '%', '50% = the style’s own amount · double-click resets']; }
  if (id === 'p:save' && snapshot && stateKey() !== snapshot) return ['Unsaved changes', TIPS[id]];
  if (id === 'seq:wide') return [seqWide ? 'Collapse sequencer' : 'Expand sequencer', seqWide ? 'Bring the PATTERN column back' : 'Hide the PATTERN column for roomier steps'];
  var base = id.replace(/:(prev|next)$/, '');
  if (TIPS[base]) return [TIPS[base], ''];
  if (id.indexOf('cell:') === 0) { var ck = id.split(':')[1]; return [{ oct: 'Octave: click 0 → +1 → −1', acc: 'Accent', slide: 'Slide into the next note', gate: 'Gate: off = rest' }[ck] + ' · drag to paint', '']; }
  if (id.indexOf('note:') === 0) return ['Click or drag to draw notes · double-click = rest · ↑ ↓ with a step selected', ''];
  return null;
}
function tooltip() {
  if (!hover || drag || browse || about || pick || now() - hoverAt < 600) return;
  var t = tipFor(hover); if (!t) return;
  var r = regionOf(hover); if (!r) return;
  font(F_LM, 14);
  var wrap = function (str) { var out = [], cur0 = ''; str.split(' ').forEach(function (wd) { var test = cur0 ? cur0 + ' ' + wd : wd; if (g.text_measure(test)[0] > 380 && cur0) { out.push(cur0); cur0 = wd; } else cur0 = test; }); if (cur0) out.push(cur0); return out; };
  var lines = wrap(t[0]), first = lines.length; if (t[1]) lines = lines.concat(wrap(t[1]));
  var w = 0; lines.forEach(function (l) { w = Math.max(w, g.text_measure(l)[0]); }); w += 20;
  var h = 16 + lines.length * 18, x = Math.max(8, Math.min(PW - w - 8, r.x + r.w / 2 - w / 2)), y = r.y + r.h + 8;
  if (y + h > PH - 8) y = r.y - h - 8;
  panelBg(x, y, w, h);
  lines.forEach(function (l, i) { text(l, x + 10, y + 21 + i * 18, F_LM, 14, i >= first ? T.t2 : T.t1, 1, 0, 0); });
}

function paint() {
  R = []; layoutSeq();
  W = mgraphics.size[0]; H = mgraphics.size[1];
  rgba(T.ground, 1); g.rectangle(0, 0, W, H); g.fill();
  var meg = clamp01(eng.meg), amp = clamp01(eng.amp / 1.9);
  envDisp = Math.max(meg, envDisp * 0.77); vcaDisp = Math.max(amp, vcaDisp * 0.77);
  envPk = Math.max(envDisp, envPk * 0.96); vcaPk = Math.max(vcaDisp, vcaPk * 0.96);
  var pk = 0; if (eng.amp > 0.0005) for (var i = 0; i < scope.length; i++) pk = Math.max(pk, Math.abs(scope[i]));
  outLvl = Math.max(pk, outLvl * 0.8); if (pk >= 0.999) clipAt = now();
  if (envPk > 0.01 || vcaPk > 0.01 || outLvl > 0.001 || now() - clipAt < 2100) dirty = true;
  // hairlines only: header | voice · filter · generator | sequencer
  hline(16, PW - 16, 58.5, T.line); vline(640.5, 74, 334, T.line); hline(16, PW - 16, 346.5, T.line); if (!seqWide) vline(384.5, 362, 664, T.line);
  header(); voicePro(); filterPro(); if (!seqWide) generatorPro(); sequencerPro();
  if (browse) browser();
  if (about) aboutPanel();
  if (pick) pickList();
  tooltip();
  sendUiState();
}

// ---- the UI state the host keeps in the project (preset, pattern name, generator) --------------------------------------
var uiReady = false, lastUi = '';
function proUiGet() { return { presetName: presetName, patName: patName, curBank: curBank, curPreset: curPreset, snapshot: snapshot, mutLvl: mutLvl, absPitch: absPitch,
  gen: { style: gen.style, scale: gen.scale, root: gen.root, density: gen.density, accents: gen.accents, slides: gen.slides, octaves: gen.octaves } }; }
function proUiSet(o) {
  if (!o || typeof o !== 'object') return;
  if (typeof o.presetName === 'string') presetName = o.presetName;
  if (typeof o.patName === 'string') patName = o.patName;
  if (typeof o.snapshot === 'string') snapshot = o.snapshot;
  if (typeof o.curBank === 'number') curBank = Math.max(0, Math.min(banks.length - 1, o.curBank | 0));
  if (typeof o.curPreset === 'number') curPreset = Math.max(0, o.curPreset | 0);
  if (typeof o.absPitch === 'boolean') absPitch = o.absPitch;
  if (typeof o.mutLvl === 'number') mutLvl = Math.max(0, Math.min(2, o.mutLvl | 0));
  if (o.gen && typeof o.gen === 'object') ['style', 'scale', 'root', 'density', 'accents', 'slides', 'octaves'].forEach(function (k) { if (typeof o.gen[k] === 'number') gen[k] = o.gen[k]; });
  gen.style = Math.max(0, Math.min(GEN_STYLES.length - 1, gen.style | 0)); gen.scale = Math.max(0, Math.min(GEN_SCALES.length - 1, gen.scale | 0)); gen.root = ((gen.root | 0) % 12 + 12) % 12;
  dirty = true;
}
/** the host answered 'hello': the User bank (and its imports) can be read now, then the saved state applies */
function proFilesArrived(st) { userLoaded = true; loadUserBank(); if (st) proUiSet(st); uiReady = true; lastUi = JSON.stringify(proUiGet()); dirty = true; }
function proExportName() { var b = banks[browse ? browse.bank : curBank]; return b ? b.name : 'STS-ACID bank'; }
function sendUiState() { if (!uiReady) return; var j = JSON.stringify(proUiGet()); if (j !== lastUi) { lastUi = j; STS_BRIDGE.sendJson({ t: 'uiState', json: j }); } }

// ---- actions --------------------------------------------------------------------------------------------------
function changedSteps(a, b) { var n = 0; for (var i = 0; i < NS; i++) { var x = a[i], y = b[i]; if (x.note !== y.note || x.oct !== y.oct || x.acc !== y.acc || x.slide !== y.slide || x.gate !== y.gate) n++; } return n; }
function say2(t) { feedback.text = t; feedback.at = now(); dirty = true; }
function doGenerate() { redo = []; generateNow(); if (vals.seqon < 0.5) setVal('seqon', 1); var st = GEN_STYLES[gen.style]; patName = st.charAt(0) + st.slice(1).toLowerCase(); }   // the name is the style; key and scale are in their own fields
function doMutate() {
  redo = []; var before = snap(); pushHistory(); var p = before;
  for (var k = 0; k < MUT_PASSES[mutLvl]; k++) p = PatternGen.mutate(p, genOptions(true));
  loadPattern(p); if (patName.indexOf('~') < 0) patName = patName + ' ~';
  say2('Mutated · ' + MUT_LVLS[mutLvl].toLowerCase() + ' · ' + changedSteps(before, p) + ' steps changed');
}
function doUndo() { if (!history.length) return; redo.push({ steps: snap(), name: patName }); undo(); say2('Undo'); }
function doRedo() { var r = redo.pop(); if (!r) return; pushHistory(); loadPattern(r.steps); patName = r.name; say2('Redo'); }
/** the pattern as a .mid (the notes the device's SEND writes: pitches as written, accents 127, slides overlap) */
function midiB64() {
  var pn = patternNotes(), ht = window.STS_HOST_TEMPO, bpm = vals.sync > 0.5 && ht > 0 ? ht : vals.bpm;
  var b = writeSmf(pn.notes, { ppq: 96, bpm: bpm, beats: pn.beats }), s = '';
  for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s);
}
function saveMidi() {
  var nm = (patName || 'Pattern').replace(/[\\/:*?"<>|~]+/g, '').replace(/\s+$/, '') || 'Pattern';
  STS_BRIDGE.request({ t: 'dialog', kind: 'saveMidi', name: 'STS-ACID ' + nm + '.mid', b64: midiB64() }, function (m) { if (m.path) say('Saved ' + m.path.replace(/^.*[\\\/]/, '')); else if (m.error) say('Could not write the .mid'); });
}
function openPick(x, y, w, items, sel, done) { pick = { x: x, y: y, w: w, items: items, sel: sel, done: done }; dirty = true; }
function editKnob(k, r) { STS_SHIM.editText(r.x, r.y, r.w, r.h, fmt(k, vals[k]), function (s) { var v = parseVal(k, s); if (v !== null && isFinite(v)) setVal(k, v); dirty = true; }); }
function editGen(key) { var r = regionOf('gv:' + key); if (r) STS_SHIM.editText(r.x - 10, r.y, r.w + 10, r.h + 2, Math.round(gen[key] * 100) + '%', function (s) { var v = parseFloat(String(s).replace(',', '.')); if (isFinite(v)) gen[key] = clamp01(v / 100); dirty = true; }); }
function regionOf(id) { for (var i = R.length - 1; i >= 0; i--) if (R[i].id === id) return R[i]; return null; }

// ---- mouse and keys: the device's handlers, with the plugin's extras ----------------------------------------------
/** typed values: "1.2k", "800hz", "421 ms", "60%", "-3 st" */
function parseVal(k, str) {
  var m = /^\s*([-+]?\d*[.,]?\d+)\s*(khz|k|hz|ms|s|st|%|bpm)?\s*$/i.exec(String(str)); if (!m) return null;
  var n = parseFloat(m[1].replace(',', '.')), u = (m[2] || '').toLowerCase();
  if (k === 'cutoff' && u !== '%') { var f = u === 'k' || u === 'khz' ? n * 1000 : n, ext = vals.extend > 0.5; return (f / (270 * (ext ? 0.5 : 1)) - 1) / (ext ? 15 : 7) * 100; }
  if (k === 'decay' && u !== '%') { var sec = u === 's' ? n : n / 1000; return Math.sqrt(Math.max(0, (sec - 0.2) / 1.8)) * 100; }
  return n;
}
function proOnclick(x, y, but, cmd, sh) {
  var r = hit(x, y);
  if (pick) { if (r && r.kind === 'pick') pick.done(r.i); pick = null; dirty = true; return; }   // a click anywhere closes a list
  var lr = about ? hit(x, y) : null;
  if (lr && lr.kind === 'link') { STS_BRIDGE.sendJson({ t: 'openUrl', url: lr.url }); return; }
  if (browse || about) { onclick(x, y, but, cmd, sh); return; }
  if (r && r.kind === 'kval') { editKnob(r.k, r); return; }
  if (r && r.kind === 'gval') { editGen(r.key); return; }
  if (r && cmd && r.kind === 'knob') { setVal(r.k, spec[r.k].init); showOverlay(knobLabel(r.k), fmt(r.k, spec[r.k].init)); dirty = true; return; }
  if (r && cmd && r.kind === 'gslider') { gen[r.key] = 0.5; dirty = true; return; }
  if (r && r.kind === 'gsel' && r.id === r.key) {   // the value: open its list
    var gk = r.key.split(':')[1], items = gk === 'style' ? GEN_STYLES : gk === 'root' ? NAMES : GEN_SCALES, cur0 = gk === 'root' ? (gen.root + 12) % 12 : gen[gk];
    openPick(r.x - 18, r.y + r.h + 4, Math.max(r.w + 36, 130), items, cur0, function (i) { gen[gk] = i; }); return;
  }
  if (r && r.kind === 'curve') { drag = { id: 'curve', y: y, reso: vals.resonance, axis: null, x0: x, y0: y }; dirty = true; return; }
  if (r && r.id === 'g:quick') { doGenerate(); dirty = true; return; }
  if (r && r.id === 'g:mut') { doMutate(); dirty = true; return; }
  if (r && r.id === 'g:mutlvl') { openPick(r.x - 84, r.y + r.h + 4, 130, MUT_LVLS, mutLvl, function (i) { mutLvl = i; }); return; }
  if (r && r.id === 'g:undo') { doUndo(); dirty = true; return; }
  if (r && r.id === 'midi') { drag = { id: 'midi', x0: x, y0: y, sent: false }; return; }
  if (r && r.id === 'notemode') { absPitch = !absPitch; dirty = true; return; }
  if (r && r.id === 'seq:wide') { seqWide = !seqWide; try { window.localStorage.setItem('sts-acid-seqwide', seqWide ? '1' : '0'); } catch (e) { } dirty = true; return; }
  if (r && /^b:(clear|left|right|prev|next|pat)$/.test(r.id)) redo = [];
  if (r && (r.kind === 'note' || r.kind === 'cell')) { selStep = r.i; redo = []; pushHistory(); }   // one gesture of manual editing = one UNDO step
  onclick(x, y, but, cmd, sh);
  if (drag && drag.k && drag.id.charAt(0) === 'k') drag.v = vals[drag.k];
  if (drag && r && r.horiz) { var hp = spec[r.k]; drag.horiz = true; drag.x = x; drag.w = r.w - 12; drag.v = hp.min + clamp01((x - r.x - 6) / drag.w) * (hp.max - hp.min); setVal(r.k, drag.v); }
  if (drag && drag.id.indexOf('f:') === 0) { drag.y0 = y; drag.moved = false; }
}
function proOndrag(x, y, but, cmd, sh) {
  if (!drag) return;
  if (drag.id === 'midi') {
    if (!but) { if (!drag.sent) saveMidi(); drag = null; dirty = true; return; }
    if (!drag.sent && Math.abs(x - drag.x0) + Math.abs(y - drag.y0) > 4) { drag.sent = true; STS_BRIDGE.sendJson({ t: 'dragMidi', b64: midiB64() }); say('Drop it on a MIDI track'); }
    return;
  }
  if (!but) {
    if (drag.id.indexOf('f:') === 0 && !drag.moved) {   // a click on a field without a drag: type the value
      var fk = drag.k, r = regionOf(drag.id);
      if (r) STS_SHIM.editText(r.x, r.y + 2, Math.max(r.w, 48), r.h - 4, fk === 'bpm' ? vals.bpm.toFixed(1) : '' + Math.round(vals[fk]), function (s) { var v = parseFloat(String(s).replace(',', '.')); if (isFinite(v)) setVal(fk, v); dirty = true; });
    }
    drag = null; dirty = true; return;
  }
  if (drag.id === 'curve') {   // the filter's handle: x → cutoff (on the display's frequency axis), y → resonance
    var f = visor.LO * Math.pow(visor.HI / visor.LO, clamp01((x - visor.x) / visor.w));
    setVal('cutoff', parseVal('cutoff', f + 'hz')); setVal('resonance', drag.reso + (drag.y - y) * 0.6);
    drag.axis = Math.abs(x - drag.x0) >= Math.abs(y - drag.y0) ? 'cutoff' : 'resonance';
    showOverlay('CUTOFF · RESO', fmt('cutoff', vals.cutoff) + ' · ' + Math.round(vals.resonance) + '%'); return;
  }
  if (drag.id === 'notes' || drag.id === 'paint') {
    var i = colAt(x); if (i < 0 || i >= activeLen()) return;
    if (drag.id === 'notes') { var n = noteFromY(y); if ((steps[i].note | 0) !== n) setStep(i, 'note', n); if (steps[i].gate < 0.5) setStep(i, 'gate', 1); }
    else if (i !== drag.last && (steps[i][drag.k] | 0) !== drag.v) setStep(i, drag.k, drag.v);
    drag.last = i; selStep = i; return;
  }
  if (drag.k && drag.id.charAt(0) === 'k') {   // 200 px = the whole range, Shift 10× finer
    var p = spec[drag.k], range = p.max - p.min;
    var dv = drag.horiz ? ((x - drag.x) / drag.w) * (sh ? 0.1 : 1) : ((drag.y - y) / (sh ? 2000 : 200));
    drag.v = Math.max(p.min, Math.min(p.max, drag.v + dv * range)); drag.y = y; drag.x = x;
    setVal(drag.k, drag.v); showOverlay(knobLabel(drag.k), fmt(drag.k, drag.v)); return;
  }
  if (drag.id.indexOf('f:') === 0) { if (!drag.moved && Math.abs(y - drag.y0) < 3) return; drag.moved = true; }
  ondrag(x, y, but, cmd, sh);
}
function proOnidle(x, y) {
  var before = hover; onidle(x, y);
  if (typeof STS_SHIM !== 'undefined' && STS_SHIM.setCursor) {   // the cursor shows the gesture: sideways for sliders, up / down for knobs and fields
    var hr = hover ? regionOf(hover) : null, horiz = hr && (hr.horiz || hr.kind === 'gslider');
    STS_SHIM.setCursor(hr && hr.kind === 'link' ? 'pointer' : hover === 'curve' ? 'grab' : horiz ? 'ew-resize' : hr && (hr.kind === 'kval' || hr.kind === 'gval') ? 'text' : hr && (hr.kind === 'knob' || hr.kind === 'field') ? 'ns-resize' : 'default');
  }
  if (hover !== before) { hoverAt = now(); clearTimeout(tipTimer); if (hover) tipTimer = setTimeout(function () { dirty = true; }, 650); }
}
function proOnwheel(x, y, d, sh) {
  var r = hit(x, y); if (!r || browse || about || pick) return;
  if (r.kind === 'knob' || r.kind === 'kval') { var p = spec[r.k], st = (p.max - p.min) / (sh ? 1000 : 100), v = Math.max(p.min, Math.min(p.max, vals[r.k] + d * st)); setVal(r.k, v); showOverlay(knobLabel(r.k), fmt(r.k, v)); }
  else if (r.kind === 'gslider' || r.kind === 'gval') gen[r.key] = clamp01(gen[r.key] + d * (sh ? 0.001 : 0.01));
  else if (r.kind === 'gsel') { var gk = r.key.split(':')[1]; if (gk === 'root') gen.root = (gen.root + d + 12) % 12; else { var n = gk === 'style' ? GEN_STYLES.length : GEN_SCALES.length; gen[gk] = (gen[gk] + d + n) % n; } }
  else if (r.kind === 'field') setVal(r.k, r.k === 'bpm' ? Math.round((vals.bpm + d * (sh ? 0.1 : 1)) * 10) / 10 : vals[r.k] + d);
  dirty = true;
}
/** right-click: a knob's (or an amount's) menu */
function proOnright(x, y) {
  var r = hit(x, y); if (!r || browse || about) return;
  if (r.kind === 'knob' || r.kind === 'kval') {
    var k = r.k, kr = regionOf('kv:' + k) || r;
    openPick(x, y, 200, ['Default value · ' + fmt(k, spec[k].init), 'Type a value…'], -1, function (i) { if (i === 0) { setVal(k, spec[k].init); showOverlay(knobLabel(k), fmt(k, spec[k].init)); } else editKnob(k, kr); });
  } else if (r.kind === 'gslider' || r.kind === 'gval') {
    var key = r.key; openPick(x, y, 180, ['Default · 50%', 'Type a value…'], -1, function (i) { if (i === 0) gen[key] = 0.5; else editGen(key); });
  }
}
/** keys (when the plugin window has the focus); returns true when used */
function proOnkey(key, ctrl, sh) {
  if (pick && key === 'Escape') { pick = null; dirty = true; return true; }
  if (about && key === 'Escape') { about = false; dirty = true; return true; }
  var k = key.length === 1 ? key.toLowerCase() : key, len = activeLen(), s = selStep >= 0 && selStep < len ? steps[selStep] : null, used = true;
  if (ctrl && k === 'z') { if (sh) doRedo(); else doUndo(); }
  else if (ctrl && k === 'y') doRedo();
  else if (ctrl && k === 'c') { clipboard = snap(); say2('Pattern copied'); }
  else if (ctrl && k === 'v') { if (clipboard) { redo = []; pushHistory(); loadPattern(clipboard); say2('Pattern pasted'); } }
  else if (ctrl && k === 'Backspace') { redo = []; clearPattern(); }
  else if (sh && k === 'ArrowLeft') { redo = []; shift(-1); }
  else if (sh && k === 'ArrowRight') { redo = []; shift(1); }
  else if (ctrl) used = false;
  else if (k === 'ArrowLeft') selStep = selStep < 0 ? 0 : (selStep - 1 + len) % len;
  else if (k === 'ArrowRight') selStep = selStep < 0 ? 0 : (selStep + 1) % len;
  else if (s && (k === 'ArrowUp' || k === 'ArrowDown')) {
    redo = []; pushHistory(); var d = k === 'ArrowUp' ? 1 : -1;
    if (sh) setStep(selStep, 'oct', Math.max(0, Math.min(2, (s.oct | 0) + d)));
    else { var n = (s.note | 0) + d, o = s.oct | 0; if (n > 12 && o < 2) { n -= 12; o++; } else if (n < 0 && o > 0) { n += 12; o--; } n = Math.max(0, Math.min(12, n)); if (o !== (s.oct | 0)) setStep(selStep, 'oct', o); setStep(selStep, 'note', n); }
    if (s.gate < 0.5) setStep(selStep, 'gate', 1);
  }
  else used = false;
  if (used) dirty = true;
  return used;
}
