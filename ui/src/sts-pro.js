// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The STS line's plugin layer (v3), first made for STS-W8 — the face's state and behaviour shared by every product: the
// preset and pattern browsers, About, help, the Quick Control menu, tooltips, one undo history for sound and pattern, the
// UI state the host keeps, the generator, MIDI out, mouse and keys. A product supplies its data (QC_DEFAULT / QC_CHOICES /
// QC_NAMES / QC_GROUPS, V3PAGES) and hooks: productPage, productPanels, productClick, productDrag, productTip … (see
// ui/src/w8-pro.js). ui/build.mjs appends,
// inside one closure: the M4L device's code (ui/src/device.js: the brain, the ROM generator — drawn here, the
// plugin's engine builds its own — the generator, banks and saved patterns), the shared plugin face
// (ui/src/acid-pro.js: primitives, pick list, tooltips) and this file, which replaces the drawing and the handlers.
// 1100 × 820: a header (preset, UNDO / REDO, banks, OUT) and the four spaces SOUND · MOD · SEQ · PLAY with five
// Quick Controls on one band; panels over the page: the wavetable browser, the envelope editor, the preset browser,
// the saved patterns, About. Amber = the value set (base, selection, main action); cyan = modulation (what the
// engine is doing to it now, from its meter frame); green = playing; red = recording, clipping, deleting.
// Type: Space Grotesk (titles), IBM Plex Sans (interface), IBM Plex Mono (values) — the font names below map to them
// in ui/build.mjs (STS_FONT_MAP). The brain, the presets and the sequencer stay the device's own.
// STS_SEQ (set by ui/build.mjs): the product has a sequencer — STS-ACID, STS-909, STS-808. In the others every
// pattern, generator, REC and MIDI-out path below is off and the device's sequencer files are not in the face.

// ---- tokens ------------------------------------------------------------------------------------------------------
T.ground = hx('#11181d'); T.panel = hx('#1c272e'); T.raised = hx('#253039'); T.inset = hx('#0a1116'); T.cellOff = hx('#2a353e'); T.band = hx('#1a2228');
T.border = hx('#394650'); T.line = hx('#27313a'); T.t1 = hx('#f2f5f3'); T.t2 = hx('#c5cdd3'); T.t3 = hx('#a2afb9'); T.tDis = hx('#66737d'); T.unlit = hx('#2c3740');
T.acid = hx('#ffb600'); T.acidDim = hx('#9a6b00'); T.slide = hx('#54c9d3'); T.accent = hx('#ffd36b'); T.octave = hx('#b9c2c9'); T.neutral = hx('#c5cdd3');
T.danger = hx('#f06d70'); T.ink = hx('#141a1f'); T.body = hx('#1b2329'); T.rim = hx('#33404a');
var AMB = T.acid, AMB2 = hx('#ffd480'), CYAN = hx('#4dd3df'), GREEN = hx('#73d4a1'), RED = hx('#f37679');
MARK_A = T.acid; MARK_B = AMB2;
var F_T = 'STS Title', F_TX = 'STS Text';   // + the shared F_L (interface, semibold), F_LM (interface, regular), F_M / F_MS (values)
PER_PAGE = 24;
if (STS_SEQ && gen.root < 0) gen.root = 0;   // the plugin has no Live key to follow
var spin = 0;

// ---- geometry ------------------------------------------------------------------------------------------------------
PH = 864; PW = 1100;
var MG = 24, RX = 1076, NAV_Y = 66, QC_Y = 122, BODY = 192, BOT = 848;
page = 0;
// the sequencer grid (read by the device's noteY / noteFromY and its drag)
var GRIDY = BODY + 68, LANE_T = GRIDY + 22, LANE_B = BOT - 238;
if (STS_SEQ) {
  SQX = MG; GRID_X = 116; COL_W = 53;
  LANE_TOP = LANE_T; LANE_BOT = LANE_B; LANE_Y = LANE_T + 6; LANE_H = LANE_B - LANE_T - 12;
  ROW_Y = [LANE_B + 12, LANE_B + 40, LANE_B + 68, LANE_B + 96]; ROW_H = 22; NUM_Y = LANE_B + 140;
  ROW_K = [['oct', 'OCT'], ['acc', 'ACCENT'], ['glide', 'SLIDE'], ['gate', 'GATE']];
}
/** the grid makes room for the generator: with the drawer open the 16 steps narrow to fit beside it (all stay in view) */
var DRAWER_W = 404;
function layoutSeq() { GRID_X = V3SQX; COL_W = V3SQW; GX = GRID_X; CW = COL_W + 4; }   // v3: the roll on the screen and the step keys share the columns
function colX(i) { return GRID_X + i * (COL_W + 4) + Math.floor(i / 4) * 8; }
function colAt(x) { for (var i = 0; i < NS; i++) { var c = colX(i); if (x >= c - 2 && x < c + COL_W + 2) return i; } return -1; }
function stepPitch(s) { return 48 + (s.note | 0) + 12 * ((s.oct | 0) - 1); }

// ---- small helpers ---------------------------------------------------------------------------------------------------
// type rules (critique 2): sections in small capitals with light tracking; names of controls in sentence case at medium
// weight; values larger and brighter than their names; acronyms (OSC, LFO, ENV, MIDI…) stay capitals
var F_LS = 'STS Label Semi', TR_SEC = 0.6, TR_LAB = 0.15;
var SC_FIX = { 'U-D REPEAT': 'Up-down repeat', 'UP-DOWN': 'Up-down', 'S.WAVE': 'Sub wave', '8-BIT': '8-bit', '24 DB': '24 dB', '12 DB': '12 dB', 'RAMP ↓': 'Ramp down', 'RAMP ↑': 'Ramp up' };
var SC_KEEP = /\b(OSC|LFO|MIDI|WAV|SEQ|ARP|BPM|DB|FM|USER WAV)\b/g;
/** sentence case for a name written in capitals: "AMP RELEASE" → "Amp release", "ENV1 › WAVE" → "ENV1 › wave" */
function sc(t) {
  t = String(t); if (SC_FIX[t]) return SC_FIX[t]; if (t !== t.toUpperCase() || !/[A-Z]{2}/.test(t) || /^[\d.\/+−-]/.test(t)) return t;
  var keep = []; t.replace(SC_KEEP, function (m0) { keep.push(m0); return m0; });
  var out = t.toLowerCase().replace(/^([^a-z]*)([a-z])/, function (m0, a, b) { return a + b.toUpperCase(); });
  out = out.replace(/\benv ?(\d)/gi, 'Env $1');
  keep.forEach(function (k) { out = out.replace(new RegExp('\\b' + k.toLowerCase() + '\\b', 'i'), k === 'DB' ? 'dB' : k); });
  return out;
}
function h2(t, x, y, col) { return text(t, x, y, F_L, 12, col || T.t1, 1, 0, TR_SEC); }               // a section title
function lab(t, x, y, al, col) { return text(sc(t), x, y, F_LS, 12, col || T.t2, 1, al || 0, TR_LAB); }  // a name
function note(t, x, y, al, col) { return text(t, x, y, F_LM, 12, col || T.t3, 1, al || 0, 0); }       // a quiet sentence
function val(t, x, y, al, col, size) { return text(t, x, y, F_MS, size || 14, col || T.t1, 1, al || 0, 0); }
function card(x, y, w, h) { fillBox(x, y, w, h, 6, T.panel); }
/** every rounded corner in the face: 4 px at most — replaces the device kit's rr for this face */
var RADIUS = 4;
function rr(x, y, w, h, r) {
  r = Math.min(r, RADIUS, w / 2, h / 2);
  g.new_path(); g.move_to(x + r, y); g.line_to(x + w - r, y); g.arc(x + w - r, y + r, r, -Math.PI / 2, 0); g.line_to(x + w, y + h - r);
  g.arc(x + w - r, y + h - r, r, 0, Math.PI / 2); g.line_to(x + r, y + h); g.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI); g.line_to(x, y + r);
  g.arc(x + r, y + r, r, Math.PI, 1.5 * Math.PI); g.close_path();
}
// light: a glow behind the next strokes / fills (the shim's canvas shadow); always switch it off after
function glowOn(col, blur, a) { if (g.glow) g.glow(blur, col[0], col[1], col[2], a === undefined ? 0.7 : a); }
function glowOff() { if (g.glow) g.glow(0); }
function hgrad(x0, x1, stops) { var p = g.pattern_create_linear(x0, 0, x1, 0); stops.forEach(function (s0) { p.add_color_stop_rgba(s0[0], s0[1][0], s0[1][1], s0[1][2], s0[2]); }); g.set_source(p); }
/** glass: a panel lit from above, its edge catching amber at the top-left and cyan at the bottom-right */
function glass(x, y, w, h, r) {
  rr(x, y, w, h, r); vgrad(y, y + h, [[0, lighten(T.panel, 0.05), 1], [1, mix(T.panel, T.ground, 0.45), 1]]); g.fill();
  rr(x + 0.5, y + 0.5, w - 1, h - 1, r); var p = g.pattern_create_linear(x, y, x + w, y + h);
  p.add_color_stop_rgba(0, T.acid[0], T.acid[1], T.acid[2], 0.35); p.add_color_stop_rgba(0.35, T.border[0], T.border[1], T.border[2], 0.55); p.add_color_stop_rgba(1, CYAN[0], CYAN[1], CYAN[2], 0.3);
  g.set_source(p); g.set_line_width(1); g.stroke();
}
function wrapText(str, maxw, f, size) { font(f, size); var out = [], cur0 = ''; String(str).split(' ').forEach(function (wd) { var t2 = cur0 ? cur0 + ' ' + wd : wd; if (g.text_measure(t2)[0] > maxw && cur0) { out.push(cur0); cur0 = wd; } else cur0 = t2; }); if (cur0) out.push(cur0); return out; }
function posFmt(p) { return pad3(((Math.round(p) % 128) + 128) % 128); }
function wrapPos(p) { return ((p % 128) + 128) % 128; }

// ---- controls ----------------------------------------------------------------------------------------------------
/** a knob: neutral track, the set value in amber (bipolar from the top), what the engine plays now in cyan outside it;
 *  label and value under it. Kinds 'knob' (drag) and 'kval' (click to type) as the shared handlers expect. */
function knob(k, cx, cy, r, label, col, quiet, kid) {
  var p = spec[k], t = clamp01((shown[k] - p.min) / (p.max - p.min)), bip = p.min < 0, id = kid || 'k:' + k;
  var dragging = drag && drag.id === id, hot = hover === id || dragging || (focusK === k), aw = r >= 24 ? 4 : 3, body = r - aw - 3;
  col = col || T.acid;
  R.push({ id: id, kind: 'knob', k: k, x: cx - r - 8, y: cy - r - 8, w: 2 * r + 16, h: 2 * r + 16 });
  g.set_line_cap('round');
  g.new_path(); g.arc(cx, cy, r, A0, A0 + SWEEP); rgba(T.raised, 1); g.set_line_width(aw); g.stroke();
  var a = A0 + t * SWEEP, from = bip ? 1.5 * Math.PI : A0;
  if (Math.abs(a - from) > 0.01) {
    g.new_path(); if (a >= from) g.arc(cx, cy, r, from, a); else g.arc(cx, cy, r, a, from);
    if (hot) halo(col, dragging, aw);
    rgba(col, 1); g.set_line_width(aw); g.stroke();
  }
  var mv = modNow(k);
  if (mv !== null && isFinite(mv)) {   // modulation: from the set value to where the engine is now (beyond the range = clamped, with a tick)
    var tm = (mv - p.min) / (p.max - p.min), over = tm > 1.001 || tm < -0.001, am = A0 + clamp01(tm) * SWEEP, rr2 = r + aw + 3;
    if (Math.abs(am - a) > 0.02) { g.new_path(); if (am >= a) g.arc(cx, cy, rr2, a, am); else g.arc(cx, cy, rr2, am, a); rgba(CYAN, 0.95); g.set_line_width(2.5); g.stroke(); }
    g.new_path(); g.arc(cx + Math.cos(am) * rr2, cy + Math.sin(am) * rr2, over ? 3.5 : 2.6, 0, 2 * Math.PI); rgba(CYAN, 1); g.fill();
    dirty = true;
  }
  g.new_path(); g.arc(cx, cy, body, 0, 2 * Math.PI); rgba(hot ? lighten(T.body, 0.06) : T.body, 1); g.fill();
  g.new_path(); g.arc(cx, cy, body - 0.5, 0, 2 * Math.PI); rgba(T.rim, 1); g.set_line_width(1); g.stroke();
  var ca = Math.cos(a), sa = Math.sin(a);
  g.new_path(); g.move_to(cx + ca * body * 0.18, cy + sa * body * 0.18); g.line_to(cx + ca * body * 0.86, cy + sa * body * 0.86); rgba(T.t1, 1); g.set_line_width(2); g.set_line_cap('round'); g.stroke();
  if (focusK === k) { g.new_path(); g.arc(cx, cy, r + 9, 0, 2 * Math.PI); rgba(T.t2, 0.6); g.set_line_width(1); g.stroke(); }
  if (quiet) return;
  var ly = capY !== null ? capY : cy + r + 18, nm = sc(label);
  text(fit(nm, 2 * r + 50, F_LS, 12, TR_LAB), cx, ly, F_LS, 12, T.t2, 1, 0.5, TR_LAB);
  var vy = ly + 18;
  text(fmt(k, vals[k]), cx, vy, F_MS, 14, hot ? AMB2 : T.t1, 1, 0.5, 0);
  R.push({ id: 'kv:' + k, kind: 'kval', k: k, x: cx - 40, y: vy - 14, w: 80, h: 19 });
}
/** a text button (on = filled with its colour) */
function pill(id, x, y, w, h, label, on, col, kind, extra) {
  var hot = hover === id; R.push({ id: id, kind: kind || 'button', x: x, y: y, w: w, h: h, extra: extra });
  if (kind === 'toggle') { ledToggle(x, y, w, h, label, on, hot, col); return; }
  if (on) { glowOn(col, 10, 0.5); fillBox(x, y, w, h, 7, hot ? lighten(col, 0.08) : col); glowOff(); }
  else { fillBox(x, y, w, h, 7, hot ? lighten(T.raised, 0.12) : T.raised); rr(x + 0.5, y + 0.5, w - 1, h - 1, 7); rgba(hot ? T.acid : T.border, hot ? 0.7 : 0.6); g.set_line_width(1); g.stroke(); }
  if (label) { var pl = sc(label); text(fit(pl, w - 10, F_LS, 12, TR_LAB), x + w / 2, y + h / 2 + 4.3, F_LS, 12, on ? T.ink : T.t1, 1, 0.5, TR_LAB); }
}
/** choices on a quiet track, the chosen one filled */
function segmented(id, k, x, y, w, h, labels, col) {
  var n = labels.length, sw = w / n, sel = Math.round(vals[k]), hot = hover === id;
  R.push({ id: id, kind: 'seg', k: k, x: x, y: y, w: w, h: h, n: n });
  tiles(x, y, w, h, labels, sel, hot, col);
}
/** choices that are the face's own (not a parameter) */
function segLocal(id, sel, x, y, w, h, labels) {
  var n = labels.length, sw = w / n, hot = hover === id;
  R.push({ id: id, kind: 'local', x: x, y: y, w: w, h: h, n: n });
  tiles(x, y, w, h, labels, sel, hot);
}
/** an on / off switch: a tile with an LED (lit amber when on, outlined like a chosen tile) */
function ledToggle(x, y, w, h, label, on, hot, col) {
  col = col === AMB2 ? T.acid : (col || T.acid);
  fillBox(x, y, w, h, 5, on ? col : T.raised, on ? 0.14 : (hot ? 0.9 : 0.65));
  rr(x + 0.5, y + 0.5, w - 1, h - 1, 5); rgba(on ? col : T.border, on ? 1 : 0.55); g.set_line_width(on ? 1.5 : 1); g.stroke();
  label = sc(label); font(F_LS, 12); var lw = g.text_measure(label)[0] + TR_LAB * (label.length - 1), lx = x + (w - lw - 14) / 2, cy = y + h / 2;
  if (on) { g.new_path(); g.arc(lx + 4, cy, 7, 0, 2 * Math.PI); rgba(col, 0.25); g.fill(); }
  g.new_path(); g.arc(lx + 4, cy, 3.5, 0, 2 * Math.PI); rgba(on ? col : T.unlit, 1); g.fill();
  text(label, lx + 14, cy + 4.3, F_LS, 12, on ? col : T.t2, 1, 0, TR_LAB);
}
/** the one look of a choice: separate tiles, the chosen one outlined and tinted in its colour (as the SUB's modes) */
function tiles(x, y, w, h, labels, sel, hot, col) {
  var n = labels.length, gap = 4, sw = (w - gap * (n - 1)) / n; col = col || T.acid;
  for (var j = 0; j < n; j++) {
    var tx = x + j * (sw + gap), on = j === sel;
    fillBox(tx, y, sw, h, 6, on ? col : T.raised, on ? 0.16 : (hot ? 0.9 : 0.65));
    rr(tx + 0.5, y + 0.5, sw - 1, h - 1, 6); if (on) glowOn(col, 10, 0.5); rgba(on ? col : T.border, on ? 1 : 0.55); g.set_line_width(on ? 1.5 : 1); g.stroke(); glowOff();
    var tl = sc(labels[j]); text(fit(tl, sw - 8, F_LS, 12, TR_LAB), tx + sw / 2, y + h / 2 + 4.3, F_LS, 12, on ? col : T.t2, 1, 0.5, TR_LAB);
  }
}
function field(id, k, x, y, w, h, value, unit, dim) {
  var hot = hover === id || (drag && drag.id === id); R.push({ id: id, kind: 'field', k: k, x: x, y: y, w: w, h: h });
  fillBox(x, y, w, h, 4, hot ? lighten(T.raised, 0.1) : T.raised);
  var vw = text(value, x + 8, y + h / 2 + 5, F_MS, 14, dim ? T.t3 : T.t1, 1, 0, 0);
  if (unit) text(unit, x + 12 + vw, y + h / 2 + 4.3, F_LS, 11, T.t3, 1, 0, TR_LAB);
}
function selector(id, x, y, w, h, label, col) {
  var hp = hover === id + ':prev', hn = hover === id + ':next', hc = hover === id;
  R.push({ id: id + ':prev', kind: 'gsel', key: id, d: -1, x: x, y: y, w: 22, h: h }, { id: id + ':next', kind: 'gsel', key: id, d: 1, x: x + w - 22, y: y, w: 22, h: h }, { id: id, kind: 'gsel', key: id, d: 1, x: x + 22, y: y, w: w - 44, h: h });
  fillBox(x, y, w, h, 4, hc ? lighten(T.raised, 0.1) : T.raised);
  rgba(hp ? T.t1 : T.t3, 1); chev(x + 11, y + h / 2, -1); rgba(hn ? T.t1 : T.t3, 1); chev(x + w - 11, y + h / 2, 1);
  var sl = sc(label); text(fit(sl, w - 48, F_LS, 13, TR_LAB), x + w / 2, y + h / 2 + 4.6, F_LS, 13, col || T.acid, 1, 0.5, TR_LAB);
}
function iconButton(id, x, y, w, h, draw, danger) {
  var hot = hover === id; R.push({ id: id, kind: 'button', x: x, y: y, w: w, h: h });
  fillBox(x, y, w, h, 4, hot ? lighten(T.raised, 0.12) : T.raised, hot ? 1 : 0.6);
  rgba(hot ? (danger ? RED : T.t1) : T.t2, 1); g.set_line_width(1.6); g.set_line_cap('round'); draw(x + w / 2, y + h / 2);
}
function genSlider(key, label, x, y, w, col) {
  var v = gen[key], id = 'g:sl:' + key, dragging = drag && drag.id === id, hot = hover === id || dragging;
  R.push({ id: id, kind: 'gslider', key: key, x: x - 6, y: y + 12, w: w + 12, h: 24 });
  lab(label, x, y + 11);
  text(Math.round(v * 100) + '%', x + w, y + 11, F_MS, 14, hot ? AMB2 : T.t1, 1, 1, 0);
  R.push({ id: 'gv:' + key, kind: 'gval', key: key, x: x + w - 44, y: y - 2, w: 44, h: 16 });
  sliderTrack(x, y + 21, w, v, col, hot);
}
function closeX(id, x, y) { iconButton(id, x, y, 30, 30, function (cx, cy) { g.new_path(); g.move_to(cx - 5, cy - 5); g.line_to(cx + 5, cy + 5); g.move_to(cx + 5, cy - 5); g.line_to(cx - 5, cy + 5); g.stroke(); }); }
function shade() { R.push({ id: 'ov:shade', kind: 'shade', x: 0, y: 0, w: PW, h: PH }); rgba(BLACK, 0.5); g.rectangle(0, 0, PW, PH); g.fill(); }
function panelBg(x, y, w, h) { fillBox(x, y, w, h, 8, T.panel); rr(x + 0.5, y + 0.5, w - 1, h - 1, 8); rgba(T.border, 1); g.set_line_width(1); g.stroke(); }

// ---- the header: brand · preset · UNDO REDO · banks · OUT · ? ---------------------------------------------------------
/** UNDO (d −1) / REDO (d 1): a curved arrow on a quiet tile */
/** a bank's short name: Bank 1 … for the factory banks, User for the user's */
function bankTag(b) { var bk = banks[b]; return bk.user ? 'User' : 'Bank ' + (b + 1); }
// ---- the band: the four spaces and the Quick Controls -----------------------------------------------------------------
// ---- SOUND: the Wavetable Explorer --------------------------------------------------------------------------------------
/** the pointer: the device's hover, the cursor for the gesture, and the harmonic under it on SPECTRUM */
function proOnidle(x, y) {
  var before = hover; onidle(x, y);
  // v3: the keys of a row light under the pointer; over the screen's picture the view leans toward it
  var mx0 = v3mouse[0], my0 = v3mouse[1]; v3mouse = [x, y];
  if (hover && regionOf(hover) && regionOf(hover).kind === 'seg') { var sr = regionOf(hover); if (mx0 >= sr.x && mx0 < sr.x + sr.w && my0 >= sr.y && my0 < sr.y + sr.h) dirty = true; }
  if (typeof productIdle === 'function') productIdle(x, y);
  if (typeof STS_SHIM !== 'undefined' && STS_SHIM.setCursor) {
    var hr = hover ? regionOf(hover) : null, horiz = hr && (hr.horiz || hr.kind === 'gslider' || hr.kind === 'rail' || hr.kind === 'scrub');
    STS_SHIM.setCursor(hr && hr.kind === 'link' ? 'pointer' : horiz ? 'ew-resize' : hr && (hr.kind === 'kval' || hr.kind === 'gval') ? 'text' : hr && (hr.kind === 'knob' || hr.kind === 'field') ? 'ns-resize' : hr && hr.kind === 'ehandle' ? 'grab' : 'default');
  }
  if (hover !== before) { hoverAt = now(); clearTimeout(tipTimer); if (hover) tipTimer = setTimeout(function () { dirty = true; }, 650); }
}
// ---- SOUND: OSC · SUB · FILTER (one panel) ---------------------------------------------------------------------------------
// ---- SOUND: the three envelopes (cards; click a curve for the editor) ------------------------------------------------------
function stepper(id, k, x, y, w, h, labels, col) {
  var v = Math.round(vals[k]), hp = hover === id + ':prev', hn = hover === id + ':next', hc = hover === id;
  R.push({ id: id + ':prev', kind: 'stp', k: k, d: -1, x: x, y: y, w: 20, h: h }, { id: id + ':next', kind: 'stp', k: k, d: 1, x: x + w - 20, y: y, w: 20, h: h }, { id: id, kind: 'stp', k: k, d: 0, labels: labels, x: x + 20, y: y, w: w - 40, h: h });
  fillBox(x, y, w, h, 4, hc ? lighten(T.raised, 0.1) : T.raised);
  rgba(hp ? T.t1 : T.t3, 1); chev(x + 10, y + h / 2, -1); rgba(hn ? T.t1 : T.t3, 1); chev(x + w - 10, y + h / 2, 1);
  text(fit(labels[v], w - 40, F_M, 12, 0), x + w / 2, y + h / 2 + 4.5, F_M, 12, col, 1, 0.5, 0);
}
// ---- the envelope editor (panel): each stage on its own scale, the handles drag its times and levels -----------------------
// ---- the wavetable browser (panel): a family at a time, big cards with the table in depth; a click plays it ----------------
// ---- MOD: the matrix (routes, not boxes) and the LFO -------------------------------------------------------------------------
// ---- PLAY: performance strip, the eight voices, the scan in short -------------------------------------------------------------
// ---- SEQ: transport, the grid, the generator ---------------------------------------------------------------------------------
var selSet = {};   // the selected steps (multi-select); selStep = the anchor
function selList() { var out = []; for (var i = 0; i < NS; i++) if (selSet[i]) out.push(i); if (!out.length && selStep >= 0) out.push(selStep); return out; }
var genOpen = false;   // the generator drawer (UI state)
var ROW_NAMES = { oct: 'Octave', acc: 'Accent', glide: 'Slide', gate: 'Gate' };
var GENY = BOT - 60;
function patternBrowserPro() {
  var pw = 640, x = (PW - pw) / 2, n = userPatterns.length, cols = 3, rows = Math.min(PAT_PER_PAGE / cols, Math.max(1, Math.ceil(n / cols)));
  var ph = n ? 116 + rows * 32 : 210, y = Math.max(140, GRIDY + 40);
  shade(); panelBg(x, y, pw, ph); R.push({ id: 'pt:bg', kind: 'block', x: x, y: y, w: pw, h: ph });
  text('Saved patterns', x + 22, y + 34, F_T, 17, T.t1, 1, 0, 0.2);
  if (n) text(n + ' in this computer’s STS-W8 folder', x + 190, y + 33, F_LS, 12, T.t3, 1, 0, TR_LAB);
  closeX('pt:close', x + pw - 46, y + 14);
  if (!n) {   // an empty state: what saving does, and the action
    text('No patterns saved yet', x + 22, y + 82, F_LS, 14, T.t1, 1, 0, TR_LAB);
    note('Saving keeps the pattern playing now (notes, accents, slides, gates) in the STS-W8 folder, for every project.', x + 22, y + 104);
    pill('pt:save', x + 22, y + 128, 210, 34, 'Save current pattern…', true, T.acid, 'button');
    return;
  }
  var pages = Math.max(1, Math.ceil(n / PAT_PER_PAGE)); patBrowse.page = Math.min(patBrowse.page, pages - 1);
  var cw = (pw - 44) / cols, ly = y + 56;
  for (var k = 0; k < PAT_PER_PAGE; k++) {
    var i = patBrowse.page * PAT_PER_PAGE + k, p = userPatterns[i]; if (!p) break;
    var ix = x + 22 + (k % cols) * cw, iy = ly + Math.floor(k / cols) * 32, cur0 = i === curPattern, id = 'pt:p:' + i;
    R.push({ id: id, kind: 'pattern', i: i, x: ix, y: iy, w: cw - 8, h: 28 });
    if (cur0 || hover === id) fillBox(ix, iy, cw - 8, 28, 4, cur0 ? T.acid : WHITE, cur0 ? 0.16 : 0.06);
    text(fit(p.n, cw - 24, F_LS, 13, TR_LAB), ix + 10, iy + 19, F_LS, 13, cur0 ? T.acid : T.t1, 1, 0, TR_LAB);
  }
  var fy = y + ph - 46;
  pill('pt:save', x + 22, fy, 190, 30, 'Save current pattern…', false, T.acid);
  if (curPattern >= 0) pill('pt:del', x + 220, fy, 90, 30, 'Delete', false, RED);
  if (pages > 1) {
    iconButton('pt:pgprev', x + pw - 120, fy, 30, 30, function (cx, cy) { chev(cx, cy, -1); });
    val((patBrowse.page + 1) + '/' + pages, x + pw - 70, fy + 20, 0.5, T.t3, 12);
    iconButton('pt:pgnext', x + pw - 52, fy, 30, 30, function (cx, cy) { chev(cx, cy, 1); });
  }
}

// ---- the preset browser (panel): search, categories, every bank ---------------------------------------------------------------
var CATS = ['Bass', 'Leads', 'Plucks', 'Keys', 'Organs', 'Synths', 'Stabs', 'Chords', 'Pads', 'Strings', 'Brass', 'Bells', 'Arps', 'Sequences', 'Textures', 'Drones', 'Drums', 'Percussion', 'FX'];
function presetCat(b, p) { return p.c || (b.user ? 'User' : (p.n === 'Init' ? 'Init' : b.name)); }
function browseList() {
  var out = [], q = (browse.q || '').toLowerCase();
  banks.forEach(function (b, bi) { b.presets.forEach(function (p, i) { var c = presetCat(b, p); if (browse.cat && c !== browse.cat) return; if (browse.bk !== undefined && browse.bk !== null && browse.bk !== bi) return; if (q && p.n.toLowerCase().indexOf(q) < 0 && c.toLowerCase().indexOf(q) < 0) return; out.push({ b: bi, i: i, n: p.n, c: c }); }); });
  return out;
}
function browser() {
  var pw = 860, x = (PW - pw) / 2, y = 120;
  var list = browseList(), total = 0; banks.forEach(function (b0) { total += b0.presets.length; });
  // categories present (with how many each holds)
  var present = {}; banks.forEach(function (b0) { b0.presets.forEach(function (p) { var c0 = presetCat(b0, p); present[c0] = (present[c0] || 0) + 1; }); });
  var cats = [null].concat(CATS.filter(function (c0) { return present[c0]; })).concat(present.User ? ['User'] : []);
  // the height follows what is listed
  var cx = x + 22, cy = y + 60, chipRows = 1;
  cats.forEach(function (c0) { var lb = (c0 || 'All') + ' ' + (c0 ? present[c0] : total); font(F_LS, 12); var cw = g.text_measure(lb)[0] + 26; if (cx + cw > x + pw - 22) { cx = x + 22; chipRows++; } cx += cw + 6; });
  chipRows++;   // the banks' row
  var rowsN = 12, per = rowsN * 2, shown = Math.min(per, list.length), rowsUsed = Math.max(1, Math.ceil(shown / 2)), ly = y + 60 + chipRows * 30 + 14;
  var ph = list.length ? ly - y + rowsUsed * 36 + 60 : ly - y + 130;
  shade(); panelBg(x, y, pw, ph); R.push({ id: 'br:bg', kind: 'block', x: x, y: y, w: pw, h: ph });
  text('Presets', x + 22, y + 34, F_T, 17, T.t1, 1, 0, 0.2);
  closeX('br:close', x + pw - 46, y + 14);
  var sx = x + 130, sw = 290, hs = hover === 'br:search';
  R.push({ id: 'br:search', kind: 'button', x: sx, y: y + 14, w: sw, h: 30 });
  fillBox(sx, y + 14, sw, 30, 4, hs ? lighten(T.raised, 0.1) : T.raised);
  g.new_path(); g.arc(sx + 15, y + 28, 5, 0, 2 * Math.PI); rgba(T.t3, 1); g.set_line_width(1.5); g.stroke(); g.new_path(); g.move_to(sx + 19, y + 32); g.line_to(sx + 23, y + 36); g.stroke();
  text(browse.q ? browse.q : 'Search names and categories', sx + 30, y + 33.5, F_LM, 13, browse.q ? T.t1 : T.t3, 1, 0, 0);
  if (browse.q) iconButton('br:clearq', sx + sw - 28, y + 17, 24, 24, function (cx2, cy2) { g.new_path(); g.move_to(cx2 - 4, cy2 - 4); g.line_to(cx2 + 4, cy2 + 4); g.move_to(cx2 + 4, cy2 - 4); g.line_to(cx2 - 4, cy2 + 4); g.stroke(); });
  pill('br:load', x + pw - 300, y + 14, 114, 30, 'Load bank…', false, T.acid); pill('br:export', x + pw - 180, y + 14, 124, 30, 'Export bank…', false, T.acid);
  cx = x + 22; cy = y + 60;
  cats.forEach(function (c0) {
    var nm = c0 || 'All', cnt = c0 ? present[c0] : total; font(F_LS, 12); var cw = g.text_measure(nm + ' ' + cnt)[0] + 26;
    if (cx + cw > x + pw - 22) { cx = x + 22; cy += 30; }
    var id = 'br:cat:' + (c0 || ''), sel = (browse.cat || null) === c0, hot = hover === id;
    R.push({ id: id, kind: 'button', x: cx, y: cy, w: cw, h: 24 });
    fillBox(cx, cy, cw, 24, 12, sel ? T.acid : (hot ? lighten(T.raised, 0.12) : T.raised), sel ? 0.16 : 1);
    if (sel) { rr(cx + 0.5, cy + 0.5, cw - 1, 23, 12); rgba(T.acid, 1); g.set_line_width(1.2); g.stroke(); }
    var tw0 = text(nm, cx + 11, cy + 16.5, F_LS, 12, sel ? T.acid : T.t1, 1, 0, 0); text('' + cnt, cx + 15 + tw0, cy + 16.5, F_M, 11, T.t3, 1, 0, 0);
    cx += cw + 6;
  });
  // the banks
  cx = x + 22; cy += 34;
  [null].concat(banks.map(function (b0, i) { return i; })).forEach(function (bi) {
    var nm = bi === null ? 'All banks' : banks[bi].user ? 'User' : bankTag(bi) + ' · ' + banks[bi].name, cnt = bi === null ? total : banks[bi].presets.length; font(F_LS, 12); var cw = g.text_measure(nm + ' ' + cnt)[0] + 26;
    var id = 'br:bank:' + (bi === null ? '' : bi), sel = (browse.bk === undefined ? null : browse.bk) === bi, hot = hover === id;
    R.push({ id: id, kind: 'button', x: cx, y: cy, w: cw, h: 24 });
    fillBox(cx, cy, cw, 24, 5, sel ? T.acid : (hot ? lighten(T.raised, 0.12) : T.panel), sel ? 0.16 : 1);
    rr(cx + 0.5, cy + 0.5, cw - 1, 23, 5); rgba(sel ? T.acid : T.border, sel ? 1 : 0.7); g.set_line_width(1); g.stroke();
    var tw0 = text(nm, cx + 11, cy + 16.5, F_LS, 12, sel ? T.acid : T.t2, 1, 0, 0); text('' + cnt, cx + 15 + tw0, cy + 16.5, F_M, 11, T.t3, 1, 0, 0);
    cx += cw + 6;
  });
  if (!list.length) {   // nothing matches: say so, and offer the way back
    text('No presets match' + (browse.q ? ' “' + browse.q + '”' : '') + (browse.cat ? ' in ' + browse.cat : ''), x + 22, ly + 30, F_LS, 14, T.t1, 1, 0, TR_LAB);
    pill('br:showall', x + 22, ly + 50, 130, 32, 'Show all', true, T.acid);
    return;
  }
  var colW = (pw - 56) / 2, pages = Math.max(1, Math.ceil(list.length / per));
  browse.page = Math.max(0, Math.min(browse.page || 0, pages - 1));
  for (var k = 0; k < per; k++) {
    var it = list[browse.page * per + k]; if (!it) break;
    var ix = x + 22 + Math.floor(k / rowsUsed) * (colW + 12), iy = ly + (k % rowsUsed) * 36, isCur = it.b === curBank && it.i === curPreset, idp = 'br:p:' + it.b + ':' + it.i;
    R.push({ id: idp, kind: 'preset', bank: it.b, i: it.i, x: ix, y: iy, w: colW, h: 32 });
    if (isCur || hover === idp) fillBox(ix, iy, colW, 32, 4, isCur ? T.acid : WHITE, isCur ? 0.16 : 0.06);
    text(fit(it.n, colW - 150, F_LS, 14, TR_LAB), ix + 12, iy + 21, F_LS, 14, isCur ? T.acid : T.t1, 1, 0, TR_LAB);
    text(fit(it.c + (browse.bk === null || browse.bk === undefined ? ' · ' + bankTag(it.b) : ''), 150, F_LS, 12, TR_LAB), ix + colW - 12, iy + 20.5, F_LS, 12, T.t3, 1, 1, TR_LAB);
  }
  var fy = y + ph - 46;
  text(list.length === total ? total + ' presets in ' + banks.length + ' banks' : list.length + ' of ' + total + ' presets', x + 22, fy + 20, F_LS, 12, T.t3, 1, 0, TR_LAB);
  if (banks[curBank].user) pill('br:del', x + 260, fy, 170, 30, 'Delete “' + fit(presetName, 90, F_LS, 12, 0) + '”', false, RED);
  if (pages > 1) {
    iconButton('br:pgprev', x + pw - 120, fy, 30, 30, function (cx2, cy2) { chev(cx2, cy2, -1); });
    val((browse.page + 1) + '/' + pages, x + pw - 70, fy + 20, 0.5, T.t3, 12);
    iconButton('br:pgnext', x + pw - 52, fy, 30, 30, function (cx2, cy2) { chev(cx2, cy2, 1); });
  }
}

// ---- About ----------------------------------------------------------------------------------------------------------------
// One about box for the whole line (every face loads this file last): the product's own name (PRODUCT), its line and the
// tips that hold for it. Tips: every product's, then the wavetable's, the drum machines' or the step sequencer's.
var STS_ABOUT_LINE = {
  'STS-ACID': 'BASSLINE SYNTH & SEQUENCER', 'STS-MINI': 'THREE-OSCILLATOR MONOSYNTH', 'STS-SQ80': '8-VOICE HYBRID SYNTHESIZER',
  'STS-808': 'ANALOG-STYLE DRUM MACHINE', 'STS-909': 'ANALOG / ROM DRUM MACHINE', 'STS-S101': 'ONE-OSCILLATOR MONO SYNTH',
  'STS-M20': 'SEMI-MODULAR MONO SYNTH', 'STS-J8': 'EIGHT-VOICE TWO-LAYER POLY SYNTH', 'STS-P5': 'EIGHT-VOICE POLY SYNTH',
  'STS-J106': 'SIX-VOICE POLY SYNTH', 'STS-AJ': 'SIX-VOICE POLY SYNTH', 'STS-DXV': 'SIX-OPERATOR FM',
  'STS-TX8': 'FOUR-OPERATOR FM', 'STS-CZ1': 'PHASE-DISTORTION SYNTH', 'STS-259': 'COMPLEX OSCILLATOR',
  'STS-W8': 'EARLY-80s STYLE 8-BIT WAVETABLE SYNTH',
};
function aboutPanel() {
  var w = 680, h = 470, x = (PW - w) / 2, y = 150;
  var name = typeof PRODUCT === 'string' ? PRODUCT : 'STS-W8', drums = name === 'STS-808' || name === 'STS-909';
  R.push({ id: 'a:bg', kind: 'about', x: 0, y: 0, w: PW, h: PH });
  rgba(BLACK, 0.5); g.rectangle(0, 0, PW, PH); g.fill();
  panelBg(x, y, w, h); R.push({ id: 'a:box', kind: 'block', x: x, y: y, w: w, h: h });
  stsMark(x + 40, y + 40, 26, 0); if (typeof V3C !== 'undefined') rgba(V3C.amber, 1); else markFill(x + 40, y + 40, 26); g.fill();   // the mark in the product's colour
  var w1 = text('STS-', x + 76, y + 48, F_T, 26, T.t1, 1, 0, 0.2); text(name.replace(/^STS-/, ''), x + 76 + w1, y + 48, F_T, 26, T.acid, 1, 0, 0.2);
  text(STS_ABOUT_LINE[name] || '', x + 78, y + 66, F_L, 11, T.t3, 1, 0, 1);
  var lines = [['KNOBS', 'drag · Shift = fine · double-click resets · click the value to type · right-click for more'],
    ['UNDO', 'UNDO / REDO in the header or Ctrl+Z / Ctrl+Shift+Z: sound' + (STS_SEQ ? ' and pattern' : '') + ' edits'],
    ['QUICK', 'the five controls on the band are the parameters themselves · right-click one to choose']];
  if (name === 'STS-W8') lines = lines.concat([['TABLES', 'the table name opens the browser · drag the rail to move WAVE · UPPER: the ring past 63'],
    ['ENVELOPES', 'click a curve to open its editor and drag the points'],
    ['MATRIX', 'drag a cell up or down · double-click clears it']]);
  if (drums) lines = lines.concat([['PADS', 'click a voice to choose it and hear it (higher on the pad = harder)'],
    ['STEPS', 'click: on · accent · off · Shift+click: flam and the sub-steps · drag across to paint'],
    ['PATTERN', 'GENERATE · MUTATE · EVOLVE · DRAG MIDI onto a track'],
    ['KITS', 'a preset is a kit: every voice and the bus, never the pattern']]);
  else if (STS_SEQ) lines = lines.concat([['STEPS', 'draw notes · select with the step numbers (Shift / Ctrl) · ↑ ↓ · Delete · Ctrl+C / V'],
    ['PATTERN', 'GENERATE · MUTATE · rotate with Shift+← →']]);
  lines.forEach(function (l, i) { var ly = y + 106 + i * 30; text(l[0], x + 26, ly, F_L, 12, T.acid, 1, 0, 0.6); text(fit(l[1], w - 150, F_LM, 13, 0), x + 124, ly, F_LM, 13, T.t1, 1, 0, 0); });
  var zy = y + h - 80; lab('INTERFACE SCALE', x + 26, zy + 20);
  var zNow = typeof STS_SHIM !== 'undefined' ? STS_SHIM.zoom() : 1;
  [0.75, 1, 1.25, 1.5, 2].forEach(function (z, i) { pill('z:' + z, x + 180 + i * 70, zy, 62, 30, Math.round(z * 100) + '%', zNow === z, T.acid); });
  aboutLink('a:site', 'stslabs.tech', 'https://stslabs.tech', x + w - 26, y + 40, F_MS, 13, T.acid);
  aboutLink('a:ig', '@sts.labs', 'https://instagram.com/sts.labs', x + w - 26, y + 60, F_M, 12, T.t2);
  text('© 2026 STS LABS BY STEREOTAPE SYNDICATE · V' + VERSION, x + w / 2, y + h - 18, F_L, 11, T.t3, 1, 0.5, 0.8);
}
function pickList() {
  var p = pick, ih = 28, h = p.items.length * ih + 8, y = Math.max(8, Math.min(p.y, PH - h - 8)), x = Math.max(8, Math.min(p.x, PW - p.w - 8));
  R.push({ id: 'pk:bg', kind: 'block', x: x, y: y, w: p.w, h: h });
  panelBg(x, y, p.w, h);
  p.items.forEach(function (it, i) {
    var iy = y + 4 + i * ih, id = 'pk:' + i, hot = hover === id;
    R.push({ id: id, kind: 'pick', i: i, x: x + 4, y: iy, w: p.w - 8, h: ih });
    if (hot || i === p.sel) fillBox(x + 4, iy, p.w - 8, ih, 4, i === p.sel ? T.acid : WHITE, i === p.sel ? 0.16 : 0.07);
    text(it, x + 14, iy + 19, F_L, 13, i === p.sel ? T.acid : T.t1, 1, 0, 0.3);
  });
}
/** the long help of a control (right-click → Help…): what it does in full, its range and the gestures */
var help = null;
function helpPanel() {
  var k = help.k, p = spec[k], w = 560, x = (PW - w) / 2, lines = wrapText(String((typeof infoOf === 'function' ? infoOf(k) : '') || ''), w - 48, F_LM, 14), h = 150 + lines.length * 21, y = Math.max(140, (PH - h) / 2);
  shade(); panelBg(x, y, w, h); R.push({ id: 'hp:bg', kind: 'block', x: x, y: y, w: w, h: h });
  text(sc(QC_NAMES[k] || p.n), x + 24, y + 36, F_T, 18, T.t1, 1, 0, 0.2); val(fmt(k, vals[k]), x + w - 64, y + 36, 1, T.acid, 16);
  closeX('hp:close', x + w - 46, y + 14);
  lines.forEach(function (l, i) { text(l, x + 24, y + 70 + i * 21, F_LM, 14, T.t2, 1, 0, 0); });
  var fy = y + h - 48;
  text('Range ' + fmt(k, p.min) + ' … ' + fmt(k, p.max) + ' · default ' + fmt(k, p.init), x + 24, fy, F_LS, 12, T.t3, 1, 0, TR_LAB);
  text('Drag up / down · Shift = fine · double-click resets · click the value to type', x + 24, fy + 20, F_LS, 12, T.t3, 1, 0, TR_LAB);
}
/** the Quick Control slot menu: the parameters in four groups, the slot's own lit */
var qcPick = null;   // { slot, x }
function qcPicker() {
  var ng = QC_GROUPS.length, w = ng <= 4 ? 600 : 40 + 140 * ng, h = 330, x = Math.max(MG, Math.min(RX - w, qcPick.x)), y = V3CY + 74;   // v3: under the Quick Controls' strip
  R.push({ id: 'qcp:bg', kind: 'block', x: x, y: y, w: w, h: h });
  panelBg(x, y, w, h);
  text('Quick control ' + (qcPick.slot + 1), x + 20, y + 30, F_LS, 13, T.t1, 1, 0, TR_LAB);
  // search: narrows every group to the names that hold the text
  var sx = x + w - 236, hs = hover === 'qcp:search'; R.push({ id: 'qcp:search', kind: 'qcs', x: sx, y: y + 12, w: 216, h: 28 });
  fillBox(sx, y + 12, 216, 28, 4, hs ? lighten(T.raised, 0.1) : T.raised);
  g.new_path(); g.arc(sx + 14, y + 25, 4.5, 0, 2 * Math.PI); rgba(T.t3, 1); g.set_line_width(1.4); g.stroke(); g.new_path(); g.move_to(sx + 17.5, y + 28.5); g.line_to(sx + 21, y + 32); g.stroke();
  text(qcPick.q ? qcPick.q : 'Search', sx + 28, y + 30.5, F_LM, 13, qcPick.q ? T.t1 : T.t3, 1, 0, 0);
  var qq = (qcPick.q || '').toLowerCase(), any = false;
  var cols = ng <= 4 ? [[0, 180], [1, 160], [2, 110], [3, 110]].slice(0, ng) : QC_GROUPS.map(function (q, i) { return [i, 140]; }), cx = x + 20;   // every group in a column
  cols.forEach(function (c) {
    var grp = QC_GROUPS[c[0]];
    h2(grp[0].toUpperCase(), cx, y + 62, T.t3);
    grp[1].filter(function (k) { return !qq || QC_NAMES[k].toLowerCase().indexOf(qq) >= 0; }).forEach(function (k, i) {
      any = true; var iy = y + 74 + i * 25, id = 'qcp:' + k, on = QC[qcPick.slot] === k, hot = hover === id;
      R.push({ id: id, kind: 'qcp', k: k, x: cx - 6, y: iy, w: c[1] - 8, h: 24 });
      if (on || hot) fillBox(cx - 6, iy, c[1] - 8, 24, 4, on ? T.acid : WHITE, on ? 0.16 : 0.06);
      text(fit(QC_NAMES[k], c[1] - 20, F_LS, 13, TR_LAB), cx + 2, iy + 17, F_LS, 13, on ? T.acid : T.t1, 1, 0, TR_LAB);
    });
    cx += c[1];
  });
  if (!any) text('No control matches “' + qcPick.q + '”', x + 20, y + 96, F_LS, 13, T.t2, 1, 0, TR_LAB);
}
/** a toast for the device's messages (the overlay), over the page's top */
function toast() {
  if (overlay.a < 0.01 || drag && drag.k) return;
  var lbl = overlay.label || '', tx = overlay.text || ''; font(F_L, 12); var lw = g.text_measure(lbl)[0] + lbl.length; font(F_M, 13); var tw = g.text_measure(tx)[0];
  var w = Math.min(520, lw + tw + 44), x = 640 - w / 2, y = NAV_Y + 6;
  fillBox(x, y, w, 30, 15, T.raised, 0.97 * overlay.a);
  text(lbl, x + 18, y + 19.5, F_L, 12, T.t2, overlay.a, 0, 0.6); text(fit(tx, w - lw - 40, F_M, 13, 0), x + 28 + lw, y + 20, F_M, 13, T.acid, overlay.a, 0, 0);
}
// ---- tooltips -------------------------------------------------------------------------------------------------------------
var TIP8 = {
  'h:undo': ['UNDO', 'Undo the last sound' + (STS_SEQ ? ' or pattern' : '') + ' edit · Ctrl+Z'], 'h:redo': ['REDO', 'Redo · Ctrl+Shift+Z'],
  'br:load': ['LOAD BANK', 'Import a preset bank (.json); it opens as its own bank'], 'br:export': ['EXPORT BANK', 'Save the bank on show as a .json file'],
  'p:name': ['Presets', 'Open the browser: search, categories, every bank'], 'p:prev': ['Previous preset', ''], 'p:next': ['Next preset', ''],
  'p:save': ['Save the sound', 'Saves it to the User bank under a name' + (STS_SEQ ? '. Presets are sounds only: the pattern stays' : '')],
   
  'h:out': ['Output', 'Peak level; red = within 4 dB of full scale'], 'logo': ['About', 'Shortcuts and the interface scale'],
  'legato:off': ['Legato', 'Works in Mono only: in Poly every key starts its own voice'],
  'poly:off': ['Polyphony', 'In Mono one voice plays; the limit applies in Poly'],
  'p:count': null,
  'host:tempo': ['Host tempo', 'Read from the host, not editable. — = the host has not sent a tempo yet (it does once its transport runs). Switch the clock to Free to set your own'],
  'g:drawer': ['Generator', 'Style, key, scale and the amounts GENERATE and MUTATE use'],
  'g:quick': ['Generate', 'A new pattern from the generator’s style, key, scale and amounts'],
  'g:mut': ['Mutate', 'A variation of the pattern playing; how much changes is set in the generator'],
  'midi': ['Drag MIDI', 'Drag the pattern onto a MIDI track; a click saves it as a .mid file'],
  'b:clear': ['Clear the pattern', 'Ctrl+Backspace · Undo brings it back'], 'b:left': ['Rotate left', 'Shift+←'], 'b:right': ['Rotate right', 'Shift+→'],
  'pt:prev': ['Previous saved pattern', ''], 'pt:next': ['Next saved pattern', ''],
  'pt:save': ['Save the pattern', 'Keeps the pattern playing in the ' + PRODUCT + ' folder, for every project'], 'pt:name': ['Saved patterns', 'Open the list'],
};
function tipFor(id) {
  if (!id) return null;
  if (typeof productTip === 'function') { var ptp = productTip(id); if (ptp !== undefined) return ptp; }
  if (id === 'p:count') return [bankTag(curBank) + ' · ' + banks[curBank].name, 'Preset ' + (curPreset + 1) + ' of the ' + banks[curBank].presets.length + ' in this bank. ‹ › walk on into the next bank; the browser lists all of them'];
  if (id === 'h:undo') return U8.length ? ['Undo: ' + U8[U8.length - 1].lab, 'Ctrl+Z · sound' + (STS_SEQ ? ' and pattern' : '') + ' edits made here (host automation is not in it)'] : ['Nothing to undo', ''];
  if (id === 'h:redo') return REDO8.length ? ['Redo: ' + REDO8[REDO8.length - 1].lab, 'Ctrl+Shift+Z'] : ['Nothing to redo', ''];
  if (TIP8[id]) return TIP8[id];
  if (id.indexOf('qc:') === 0) { var qk = QC[+id.slice(3)]; return [(QC_NAMES[qk] || spec[v3qk(qk)].n) + ' · quick control', 'The parameter itself, not a copy. Right-click to choose another one for this slot'] ; }
  if (id.indexOf('k:') === 0) { var k = id.slice(2), inf = String((typeof infoOf === 'function' ? infoOf(k) : '') || ''), first = inf.split(/(?<=\.)\s/)[0]; return [sc(QC_NAMES[k] || spec[k].n) + ' · ' + fmt(k, vals[k]), first + (modNow(k) !== null ? ' Cyan = now.' : '') + ' Right-click: help']; }
  if (id.indexOf('g:sl:') === 0) { var gk = id.slice(5); return [gk.toUpperCase() + ' · ' + Math.round(gen[gk] * 100) + '%', '50% = the style’s own amount · double-click resets']; }
  if (id.indexOf('sw:') === 0) { var sk = id.slice(3); if (spec[sk]) return [spec[sk].n, (typeof infoOf === 'function' ? infoOf(sk) : '') || '']; }
  if (id.indexOf('qcp:') === 0) return null;
  if (id === 'b:rec') return ['REC', 'Play the steps from the keys, one per note; legato notes slide; REC again (or the 16th step) stops'];
  if (id === 'b:rest') return ['REST', 'Leaves this step empty and moves on'];
  if (id.indexOf('snum:') === 0) return ['Step ' + (+id.slice(5) + 1), 'Click selects · Shift-click a range · Ctrl-click adds · ↑ ↓ moves the selection · Delete empties it'];
  if (id === 'srt' || id.indexOf('srt:') === 0) return [spec.srate.n, 'How long a step is'];
  var si = STS_SEQ && seqInfo(id); if (si) return [si[0], si[1]];
  return null;
}
function tooltip() {
  if (!hover || drag || pick || now() - hoverAt < 600) return;
  var t = tipFor(hover); if (!t) return;
  var r = regionOf(hover); if (!r) return;
  var lines = wrapText(t[0], 380, F_L, 13), first = lines.length; if (t[1]) lines = lines.concat(wrapText(t[1], 380, F_LM, 13));
  var w = 0; lines.forEach(function (l, i) { font(i < first ? F_L : F_LM, 13); w = Math.max(w, g.text_measure(l)[0] + (i < first ? 0.2 * l.length : 0)); }); w += 24;
  // beside the control, never over its own name and value; the other side near the window's edge; below if neither fits
  var h = 16 + lines.length * 19, x = r.x + r.w + 12, y = Math.max(8, Math.min(PH - h - 8, r.y));
  if (x + w > PW - 8) x = r.x - w - 12;
  if (x < 8) { x = Math.max(8, Math.min(PW - w - 8, r.x + r.w / 2 - w / 2)); y = r.y + r.h + 8; if (y + h > PH - 8) y = r.y - h - 8; }
  panelBg(x, y, w, h);
  lines.forEach(function (l, i) { text(l, x + 12, y + 22 + i * 19, i < first ? F_L : F_LM, 13, i < first ? T.t1 : T.t2, 1, 0, i < first ? 0.2 : 0); });
}

function v3PageNums() { return V3PAGES.map(function (p) { return p[1]; }); }
// ---- paint ----------------------------------------------------------------------------------------------------------------
function paint() {
  R = []; if (STS_SEQ) layoutSeq();
  W = mgraphics.size[0]; H = mgraphics.size[1];
  var pk = 0; if (eng.active > 0) for (var i = 0; i < scope.length; i++) pk = Math.max(pk, Math.abs(scope[i]));
  outLvl = Math.max(pk, outLvl * 0.8); if (pk >= 0.999) clipAt = now();
  if (outLvl > 0.001 || now() - clipAt < 2100) dirty = true;
  if (typeof productTick === 'function') productTick();
  if (v3PageNums().indexOf(page) < 0) page = V3PAGES[0][1];
  if (hover !== v3hoverWas) { v3Hover(v3hoverWas, hover); v3hoverWas = hover; }
  // the page: the product draws it on the v3 skeleton (ui/src/sts-v3-kit.js)
  productPage();
  if (typeof productAfterPage === 'function') productAfterPage();
  if (STS_SEQ && patBrowse && page === 4) patternBrowserPro();
  if (typeof productPanels === 'function') productPanels();
  if (help) helpPanel();
  if (browse) browser();
  if (about) aboutPanel();
  if (qcPick) qcPicker();
  if (pick) pickList();
  v3Toast();
  tooltip();
  sendUiState(); if (STS_SEQ) recSync();
}
// REC: the host's notes reach the face only while it records (the plugin's brain plays them all the same)
var recSent = false;
function recSync() { if (rec.on !== recSent) { recSent = rec.on; STS_BRIDGE.sendJson({ t: 'rec', on: rec.on }); } }
function recNotes(list) { if (!rec.on) return; list.forEach(function (e) { recNote(e[0] | 0, e[1] | 0); }); dirty = true; }

// ---- the UI state the host keeps in the project (never part of a sound) ---------------------------------------------------
function proUiGet() {
  var o = { presetName: presetName, curBank: curBank, curPreset: curPreset, snapshot: snapshot, page: page, qc: QC.slice() };
  if (STS_SEQ) { o.patName = patName; o.curPattern = curPattern; o.mutLvl = mutLvl; o.genOpen = genOpen; o.gen = { style: gen.style, scale: gen.scale, root: gen.root, density: gen.density, accents: gen.accents, glides: gen.glides, octaves: gen.octaves }; }
  if (typeof productUiGet === 'function') productUiGet(o); return o;
}
function proUiSet(o) {
  if (!o || typeof o !== 'object') return;
  if (typeof o.presetName === 'string') presetName = o.presetName;
  if (typeof o.snapshot === 'string') snapshot = o.snapshot;
  if (typeof o.curBank === 'number') curBank = Math.max(0, Math.min(banks.length - 1, o.curBank | 0));
  if (typeof o.curPreset === 'number') curPreset = Math.max(0, o.curPreset | 0);
  if (typeof o.page === 'number' && v3PageNums().indexOf(o.page) >= 0) page = o.page;
  if (Array.isArray(o.qc) && o.qc.length === 5 && o.qc.every(function (k) { return QC_CHOICES.indexOf(k) >= 0; })) QC = o.qc.slice();
  if (STS_SEQ) {
    if (typeof o.patName === 'string') patName = o.patName;
    if (typeof o.curPattern === 'number') curPattern = o.curPattern | 0;
    if (typeof o.mutLvl === 'number') mutLvl = Math.max(0, Math.min(2, o.mutLvl | 0));
    if (typeof o.genOpen === 'boolean') genOpen = o.genOpen;
    if (o.gen && typeof o.gen === 'object') ['style', 'scale', 'root', 'density', 'accents', 'glides', 'octaves'].forEach(function (k) { if (typeof o.gen[k] === 'number') gen[k] = o.gen[k]; });
    gen.style = Math.max(0, Math.min(GEN_STYLES.length - 1, gen.style | 0)); gen.scale = Math.max(0, Math.min(GEN_SCALES.length - 1, gen.scale | 0)); gen.root = ((gen.root | 0) % 12 + 12) % 12;
  }
  if (typeof productUiSet === 'function') productUiSet(o);
  dirty = true;
}
function proFilesArrived(st) { userLoaded = true; loadUserBank(); if (STS_SEQ) { patLoaded = false; loadUserPatterns(); } if (st) proUiSet(st); uiReady = true; lastUi = JSON.stringify(proUiGet()); dirty = true; }
function proExportName() { var b = banks[curBank]; return b ? b.name : PRODUCT + ' bank'; }

// ---- one history for the sound and the pattern (STS_SEQ) ------------------------------------------------------------------
var U8 = [], REDO8 = [], G8 = null, wheelT = 0;
function state8() { var v = {}; SOUND_KEYS.forEach(function (k) { v[k] = vals[k]; }); return { v: v, p: STS_SEQ ? snap() : null, pn: STS_SEQ ? patName : '', pr: [presetName, curBank, curPreset, snapshot] }; }
function same8(a, b) { return JSON.stringify(a.v) === JSON.stringify(b.v) && JSON.stringify(a.p) === JSON.stringify(b.p); }
function gestureStart() { if (!G8) G8 = state8(); }
/** what a step of history changed, for UNDO's tooltip */
function label8(a, b) {
  if (a.pr[0] !== b.pr[0]) return 'load ' + b.pr[0];
  var ks = SOUND_KEYS.filter(function (k) { return a.v[k] !== b.v[k]; });
  if (ks.length === 1) return 'change ' + (QC_NAMES[ks[0]] || spec[ks[0]].n);
  if (ks.length > 1) return 'change ' + ks.length + ' controls';
  return STS_SEQ ? 'edit the pattern' : 'edit';
}
function gestureEnd() { if (!G8) return; var s = G8; G8 = null; var now8 = state8(); if (!same8(s, now8)) { s.lab = label8(s, now8); U8.push(s); if (U8.length > 64) U8.shift(); REDO8 = []; } dirty = true; }
function restore8(s) {
  SOUND_KEYS.forEach(function (k) { if (s.v[k] !== undefined && s.v[k] !== vals[k]) setVal(k, s.v[k]); });
  if (STS_SEQ) { if (JSON.stringify(s.p) !== JSON.stringify(snap())) loadPattern(s.p); patName = s.pn; }
  presetName = s.pr[0]; curBank = s.pr[1]; curPreset = s.pr[2]; snapshot = s.pr[3]; dirty = true;
}
function doUndo() { var s = U8.pop(); if (!s) return; var r = state8(); r.lab = s.lab; REDO8.push(r); restore8(s); showOverlay('Undo', s.lab || ''); }
function doRedo() { var s = REDO8.pop(); if (!s) return; var u = state8(); u.lab = s.lab; U8.push(u); restore8(s); showOverlay('Redo', s.lab || ''); }

// ---- actions --------------------------------------------------------------------------------------------------------------
function doGenerate() { generateNow(); showOverlay('Pattern generated', 'Ctrl+Z undoes'); }   // the device's GENERATE also turns the sequencer on
function doMutate() {
  if (!gen.info) gen.info = 'minor';
  var before = snap(), p = before;
  for (var k = 0; k < MUT_PASSES[mutLvl]; k++) p = (typeof V3GEN !== 'undefined' ? V3GEN : W8Gen).mutate(p, genOptions(true));   // the product's own generator (V3GEN)
  loadPattern(p); if (patName.indexOf('~') < 0) patName = patName + ' ~';
  showOverlay('Mutated', changedSteps(before, p) + ' steps changed · Ctrl+Z undoes');
}
function changedSteps(a, b) { var n = 0; for (var i = 0; i < NS; i++) { var x = a[i], y = b[i]; if (x.note !== y.note || x.oct !== y.oct || x.acc !== y.acc || x.glide !== y.glide || x.gate !== y.gate) n++; } return n; }
function saveMidi() {
  var nm = (patName || 'Pattern').replace(/[\\/:*?"<>|~·]+/g, '').replace(/\s+/g, ' ').trim() || 'Pattern';
  STS_BRIDGE.request({ t: 'dialog', kind: 'saveMidi', name: PRODUCT + ' ' + nm + '.mid', b64: midiB64() }, function (m) { if (m.path) showOverlay('MIDI', 'saved ' + m.path.replace(/^.*[\\\/]/, '')); else if (m.error) showOverlay('MIDI', 'could not write the file'); });
}
/** typed values: "-3 dB" (VOLUME), "+12 ct" (TUNE), "60%", plain numbers */
/** a typed value: a plain number is the parameter's own; with a unit (1.2k, 800 Hz, 300 ms, 2 s, +7 st, −3 dB, 12 ct) the
 *  value whose readout (fmt) says that amount, found by halving the range (the readouts rise or fall steadily) */
function v3qty(str) {
  var m = /^\s*([-+]?\d*[.,]?\d+)\s*(khz|hz|k|ms|s|st|ct|db|%|oct|bpm)?\s*$/i.exec(String(str).replace(/[−–]/g, '-').replace('±', '')); if (!m) return null;
  var n = parseFloat(m[1].replace(',', '.')), u = (m[2] || '').toLowerCase();
  if (u === 'k' || u === 'khz') return { n: n * 1000, u: 'hz' }; if (u === 'ms') return { n: n / 1000, u: 's' };
  return { n: n, u: u };
}
function parseVal(k, str) {
  var q = v3qty(str), p = spec[k]; if (!q) return null;
  if (!q.u || q.u === '%' || q.u === 'bpm' || !p || p.type === 'enum') return q.n;
  var at = function (v) { var r = v3qty(String(fmt(k, v)).replace(/^[^\d+\-−]*/, '')); return r && r.u === q.u ? r.n : null; };
  var a = p.min, b = p.max, fa = at(a), fb = at(b); if (fa === null || fb === null) return q.u === 'st' || q.u === 'ct' ? q.n : null;
  var up = fb >= fa; if ((up && (q.n <= fa || q.n >= fb)) || (!up && (q.n >= fa || q.n <= fb))) return (up ? q.n <= fa : q.n >= fa) ? a : b;
  for (var i = 0; i < 48; i++) { var c = (a + b) / 2, fc = at(c); if (fc === null) return null; if ((fc < q.n) === up) a = c; else b = c; }
  return (a + b) / 2;
}
function isInt(k) { var p = spec[k]; return p && (p.type === 'enum' || p.unit === 'int' || p.unit === 'note' || p.unit === 'st'); }
function knobLabel(k) { return QC_NAMES[k] || (spec[k] ? spec[k].n.toUpperCase() : k.toUpperCase()); }
function editKnob(k, r) { STS_SHIM.editText(r.x, r.y, Math.max(r.w, 80), r.h, fmt(k, vals[k]), function (s) { var v = parseVal(k, s); if (v !== null && isFinite(v)) { gestureStart(); setVal(k, v); gestureEnd(); } dirty = true; }); }
/** the steps a key acts on: the selection, or the step under the cursor */
function moveSel(d, oct) {
  selList().forEach(function (i) {
    if (i >= activeLen()) return; var s = steps[i];
    if (oct) setStep(i, 'oct', Math.max(0, Math.min(2, (s.oct | 0) + d)));
    else { var n = (s.note | 0) + d, o = s.oct | 0; if (n > 12 && o < 2) { n -= 12; o++; } else if (n < 0 && o > 0) { n += 12; o--; } n = Math.max(0, Math.min(12, n)); if (o !== (s.oct | 0)) setStep(i, 'oct', o); setStep(i, 'note', n); }
    if (s.gate < 0.5) setStep(i, 'gate', 1);
  });
}
var stepClip = null;
/** saving under a name that is taken (a pattern or a User sound): ask — replace it, keep both, or cancel; never silently */
function saveAsk(t) {
  t = String(t || '').replace(/^\s+|\s+$/g, ''); if (!t) return;
  var pat = typeof namingPattern !== 'undefined' && namingPattern;
  var taken = pat ? (loadUserPatterns(), userPatterns.some(function (p) { return p.n === t; })) : userBank.presets.some(function (p) { return p.n === t; });
  if (!taken) { savename(t); return; }
  var used = function (n) { return pat ? userPatterns.some(function (p) { return p.n === n; }) : userBank.presets.some(function (p) { return p.n === n; }); };
  var k = 2; while (used(t + ' ' + k)) k++;
  var alt = t + ' ' + k;
  openPick(PW / 2 - 150, 220, 300, ['Replace “' + t + '”', 'Keep both · save as “' + alt + '”', 'Cancel'], -1, function (i) {
    if (i === 2) { if (pat) namingPattern = false; return; }
    if (pat) namingPattern = true;
    savename(i === 0 ? t : alt);
  });
  dirty = true;
}

// ---- mouse and keys -------------------------------------------------------------------------------------------------------
var focusK = null, capY = null;   // capY: the caption baseline of the row being drawn (knobs of different sizes share it)
function closePanels() { if (typeof productClosePanels === 'function') productClosePanels(); browse = null; about = false; if (STS_SEQ) patBrowse = null; help = null; dirty = true; }
function proOnclick(x, y, but, cmd, sh) {
  var r = hit(x, y);
  v3press = r && /^(button|seg|toggle|btab2|stp|wtv)$/.test(r.kind) ? r.id : null; if (v3press) v3redraw();   // the key sits down while held
  if (pick) { if (r && r.kind === 'pick') { gestureStart(); pick.done(r.i); gestureEnd(); } pick = null; dirty = true; return; }
  if (qcPick) { if (r && r.kind === 'qcs') { STS_SHIM.editText(r.x + 24, r.y + 2, r.w - 28, r.h - 4, qcPick.q || '', function (t) { if (qcPick) qcPick.q = t; dirty = true; }); return; } if (r && r.kind === 'qcp') QC[qcPick.slot] = r.k; if (!r || r.kind !== 'block') qcPick = null; dirty = true; return; }
  if (about && r && r.kind === 'link') { STS_BRIDGE.sendJson({ t: 'openUrl', url: r.url }); return; }
  if (about && r && r.id.indexOf('z:') === 0) { outlet(1, 'zoom', +r.id.slice(2)); dirty = true; return; }
  if (about) { about = false; dirty = true; return; }
  if (help) { help = null; dirty = true; return; }
  // the panels
  if (browse) {
    if (!r || r.kind === 'shade' || r.id === 'br:close') { browse = null; dirty = true; return; }
    if (r.id === 'br:search') { STS_SHIM.editText(r.x + 26, r.y + 3, r.w - 30, r.h - 6, browse.q || '', function (t) { if (browse) { browse.q = t; browse.page = 0; } dirty = true; }); return; }
    if (r.id === 'br:clearq') { browse.q = ''; browse.page = 0; dirty = true; return; }
    if (r.id === 'br:showall') { browse.q = ''; browse.cat = null; browse.bk = null; browse.page = 0; dirty = true; return; }
    if (r.id.indexOf('br:bank:') === 0) { var bs = r.id.slice(8); browse.bk = bs === '' ? null : +bs; browse.page = 0; dirty = true; return; }
    if (r.id.indexOf('br:cat:') === 0) { browse.cat = r.id.slice(7) || null; browse.page = 0; dirty = true; return; }
    if (r.kind === 'preset') { gestureStart(); applyPreset(r.bank, r.i); gestureEnd(); dirty = true; return; }
    if (r.id === 'br:pgprev') { browse.page = Math.max(0, browse.page - 1); dirty = true; return; }
    if (r.id === 'br:pgnext') { browse.page++; dirty = true; return; }
    if (r.id === 'br:del' || r.id === 'br:load' || r.id === 'br:export') { onclick(x, y, but, cmd, sh); return; }
    return;
  }
  if (typeof productPanelClick === 'function' && productPanelClick(r, x, y, but, cmd, sh)) return;
  if (STS_SEQ && patBrowse && page === 4 && r && r.kind === 'shade') { patBrowse = null; dirty = true; return; }
  if (!r) return;
  if (r.kind === 'kval') { editKnob(r.k, r); return; }
  if (r.kind === 'gval') { editGen(r.key); return; }
  if (r.kind === 'btab2') { page = r.n; focusK = null; dirty = true; return; }
  if (r.id === 'b:rec' && !rec.on) { var s0 = state8(); s0.lab = 'record steps'; U8.push(s0); REDO8 = []; }   // recording can be undone as one step
  if (r.id === 'h:undo') { doUndo(); dirty = true; return; }
  if (r.id === 'h:redo') { doRedo(); dirty = true; return; }
  if (typeof productClick === 'function' && productClick(r, x, y, cmd, sh)) return;
  if (r.kind === 'snum') { stepSelect(r.i, cmd, sh); return; }
  gestureStart();
  if (cmd && r.kind === 'knob') { setVal(r.k, spec[r.k].init); gestureEnd(); v3ShowTouch(r.k); v3EndTouch(); dirty = true; return; }
  if (cmd && r.kind === 'gslider') { gen[r.key] = 0.5; gestureEnd(); dirty = true; return; }
  if (r.kind === 'stp') {
    var sp = spec[r.k], nE = sp.e.length;
    if (r.d) { setVal(r.k, (Math.round(vals[r.k]) + r.d + nE) % nE); gestureEnd(); }
    else { G8 = null; openPick(r.x - 20, r.y + r.h + 4, Math.max(r.w + 40, 140), r.labels, Math.round(vals[r.k]), function (i) { setVal(r.k, i); }); }
    dirty = true; return;
  }
  if (r.kind === 'gsel' && r.id === r.key) {
    G8 = null; var gk = r.key.split(':')[1], items = gk === 'style' ? GEN_STYLES : gk === 'root' ? NAMES : GEN_SCALES, cur0 = gk === 'root' ? (gen.root + 12) % 12 : gen[gk];
    openPick(r.x - 22, r.y + r.h + 4, Math.max(r.w + 44, 150), items, cur0, function (i) { gen[gk] = i; }); return;
  }
  if (r.kind === 'gsel') { var gk2 = r.key.split(':')[1]; if (gk2 === 'root') gen.root = (gen.root + r.d + 12) % 12; else { var nn = gk2 === 'style' ? GEN_STYLES.length : GEN_SCALES.length; gen[gk2] = (gen[gk2] + r.d + nn) % nn; } G8 = null; dirty = true; return; }
  if (r.id === 'g:quick') { doGenerate(); gestureEnd(); dirty = true; return; }
  if (r.id === 'g:mut') { doMutate(); gestureEnd(); dirty = true; return; }
  if (r.id === 'g:drawer') { genOpen = !genOpen; G8 = null; dirty = true; return; }
  if (r.id === 'gd:close') { genOpen = false; G8 = null; dirty = true; return; }
  if (r.kind === 'mutl') { mutLvl = r.i; G8 = null; dirty = true; return; }
  if (r.kind === 'block' || r.kind === 'info') { G8 = null; return; }
  if (r.id === 'midi') { G8 = null; drag = { id: 'midi', x0: x, y0: y, sent: false }; return; }
  if (r.kind === 'note' || r.kind === 'cell') { selStep = r.i; selSet = {}; }
  onclick(x, y, but, cmd, sh);
  if (drag && drag.k && drag.id.charAt(0) === 'k') { drag.v = vals[drag.k]; v3ShowTouch(drag.k); }
  if (typeof productAfterClick === 'function') productAfterClick(r);
  if (drag && drag.id.indexOf('f:') === 0) { drag.y0 = y; drag.moved = false; }
  if (!drag) gestureEnd();
}
function stepSelect(i, cmd, sh) {
  if (sh && selStep >= 0) { var a = Math.min(selStep, i), b = Math.max(selStep, i); selSet = {}; for (var j = a; j <= b; j++) selSet[j] = true; }
  else if (cmd) { if (!Object.keys(selSet).length && selStep >= 0) selSet[selStep] = true; if (selSet[i]) delete selSet[i]; else selSet[i] = true; selStep = i; }
  else { selSet = {}; selStep = i; }
  dirty = true;
}
function proOndrag(x, y, but, cmd, sh) {
  if (!but && v3press) { v3press = null; v3redraw(); }
  if (!drag) return;
  if (typeof productDrag === 'function' && productDrag(x, y, but, cmd, sh)) return;
  if (!but && drag.k) v3EndTouch();
  if (drag.id === 'midi') {
    if (!but) { if (!drag.sent) saveMidi(); drag = null; dirty = true; return; }
    if (!drag.sent && Math.abs(x - drag.x0) + Math.abs(y - drag.y0) > 4) { drag.sent = true; STS_BRIDGE.sendJson({ t: 'dragMidi', b64: midiB64() }); showOverlay('DRAG MIDI', 'drop it on a MIDI track'); }
    return;
  }
  if (!but) {
    if (drag.id.indexOf('f:') === 0 && !drag.moved) {
      var fk = drag.k, r = regionOf(drag.id);
      if (r) STS_SHIM.editText(r.x, r.y + 2, Math.max(r.w, 60), r.h - 4, fk === 'bpm' ? vals.bpm.toFixed(1) : '' + Math.round(vals[fk]), function (s) { var v = parseFloat(String(s).replace(',', '.')); if (isFinite(v)) { gestureStart(); setVal(fk, v); gestureEnd(); } dirty = true; });
    }
    if (!drag.eh && drag.id !== 'rail') ondrag(x, y, but, cmd, sh);
    drag = null; gestureEnd(); dirty = true; return;
  }
  if (drag.id === 'notes' || drag.id === 'paint') {
    var i = colAt(x); if (i < 0 || i >= activeLen()) return;
    if (drag.id === 'notes') { var n = noteFromY(y); if ((steps[i].note | 0) !== n) setStep(i, 'note', n); if (steps[i].gate < 0.5) setStep(i, 'gate', 1); }
    else if (i !== drag.last && (steps[i][drag.k] | 0) !== drag.v) setStep(i, drag.k, drag.v);
    drag.last = i; selStep = i; return;
  }
  if (typeof productDragKnob === 'function') productDragKnob(drag);
  if (drag.k && drag.id.charAt(0) === 'k' && !drag.step) {   // 220 px = the whole range, Shift 10× finer
    var p = spec[drag.k], range = p.max - p.min;
    drag.v = Math.max(p.min, Math.min(p.max, drag.v + ((drag.y - y) / (sh ? 2200 : 220)) * range)); drag.y = y;
    setVal(drag.k, isInt(drag.k) ? Math.round(drag.v) : drag.v); return;
  }
  if (drag.id.indexOf('f:') === 0) { if (!drag.moved && Math.abs(y - drag.y0) < 3) return; drag.moved = true; }
  ondrag(x, y, but, cmd, sh);
}
function ondblclick(x, y) {
  var r = hit(x, y); if (!r) return;
  if (r.kind === 'knob') { gestureStart(); setVal(r.k, spec[r.k].init); gestureEnd(); drag = null; v3ShowTouch(r.k); v3EndTouch(); dirty = true; }
  else if (r.kind === 'gslider') { gen[r.key] = 0.5; drag = null; dirty = true; }
}
function proOnwheel(x, y, d, sh) {
  var r = hit(x, y); if (!r || browse || about || pick || (STS_SEQ && patBrowse) || (typeof productPanelOpen === 'function' && productPanelOpen())) return;
  if (r.kind === 'knob' || r.kind === 'kval') {
    gestureStart(); clearTimeout(wheelT); wheelT = setTimeout(gestureEnd, 450);
    var p = spec[r.k], st = (p.max - p.min) / (sh ? 1000 : 100), v = Math.max(p.min, Math.min(p.max, vals[r.k] + (isInt(r.k) ? (d > 0 ? 1 : -1) : d * st)));
    setVal(r.k, v); showOverlay(knobLabel(r.k), fmt(r.k, v));
    v3ShowTouch(r.k); v3EndTouch();   // v3: the screen shows it instead of the toast
  }
  else if (r.kind === 'gslider' || r.kind === 'gval') gen[r.key] = clamp01(gen[r.key] + d * (sh ? 0.001 : 0.01));
  else if (r.kind === 'gsel') { var gk = r.key.split(':')[1]; if (gk === 'root') gen.root = (gen.root + d + 12) % 12; else { var n = gk === 'style' ? GEN_STYLES.length : GEN_SCALES.length; gen[gk] = (gen[gk] + d + n) % n; } }
  else if (r.kind === 'field') { gestureStart(); clearTimeout(wheelT); wheelT = setTimeout(gestureEnd, 450); setVal(r.k, r.k === 'bpm' ? Math.round((vals.bpm + d * (sh ? 0.1 : 1)) * 10) / 10 : vals[r.k] + d); }
  else if (r.kind === 'stp') { gestureStart(); clearTimeout(wheelT); wheelT = setTimeout(gestureEnd, 450); var nE = spec[r.k].e.length; setVal(r.k, (Math.round(vals[r.k]) + d + nE) % nE); }
  else if (typeof productWheel === 'function') productWheel(r, d, sh);
  dirty = true;
}
function proOnright(x, y) {
  var r = hit(x, y); if (!r || browse || about || (typeof productPanelOpen === 'function' && productPanelOpen())) return;
  if (r.kind === 'qc' || r.id.indexOf('kq:') === 0 || r.id.indexOf('kvq:') === 0) {   // a Quick Control (knob, name or value): choose its parameter
    var slot = r.kind === 'qc' ? r.i : QC.indexOf(v3qbase(r.k)); qcPick = { slot: slot, x: 378 + slot * 140 - 40 }; dirty = true;
    return;
  }
  if (r.kind === 'knob' || r.kind === 'kval') {
    var k = r.k, kr = regionOf('kv:' + k) || r;
    openPick(x, y, 230, ['Default value · ' + fmt(k, spec[k].init), 'Type a value…', 'Help…'], -1, function (i) { if (i === 0) { gestureStart(); setVal(k, spec[k].init); gestureEnd(); } else if (i === 1) editKnob(k, kr); else help = { k: k }; });
  } else if (r.kind === 'gslider' || r.kind === 'gval') {
    var key = r.key; openPick(x, y, 190, ['Default · 50%', 'Type a value…'], -1, function (i) { if (i === 0) gen[key] = 0.5; else editGen(key); });
  }
}
function proOnkey(key, ctrl, sh) {
  var pb = STS_SEQ && patBrowse;
  if (key === 'Escape' && (pick || qcPick || about || pb || (typeof productPanelOpen === 'function' && productPanelOpen()) || browse || genOpen || help)) { if (pick) pick = null; else if (qcPick) qcPick = null; else if (genOpen && !(about || pb || (typeof productPanelOpen === 'function' && productPanelOpen()) || browse || help)) genOpen = false; else closePanels(); dirty = true; return true; }
  var k = key.length === 1 ? key.toLowerCase() : key, len = STS_SEQ ? activeLen() : 0, seq = STS_SEQ && page === 4 && !browse && !(typeof productPanelOpen === 'function' && productPanelOpen()), used = true;
  if (ctrl && k === 'z') { if (sh) doRedo(); else doUndo(); }
  else if (ctrl && k === 'y') doRedo();
  else if (ctrl && k === 'c' && seq) { var sl = selList(); stepClip = sl.length ? sl.map(function (i) { var s = steps[i]; return { note: s.note | 0, oct: s.oct | 0, acc: s.acc > 0.5 ? 1 : 0, glide: s[V3SK] > 0.5 ? 1 : 0, gate: s.gate > 0.5 ? 1 : 0 }; }) : snap().map(function (s) { return { note: s.note, oct: s.oct, acc: s.acc, glide: s[V3SK], gate: s.gate }; }); showOverlay('COPIED', stepClip.length + ' step' + (stepClip.length > 1 ? 's' : '')); }
  else if (ctrl && k === 'v' && seq) { if (stepClip) { gestureStart(); var at = selStep >= 0 ? (selList()[0]) : 0; stepClip.forEach(function (s, j) { var i = at + j; if (i >= NS) return; ['note', 'oct', 'acc', 'glide', 'gate'].forEach(function (f) { var tf = f === 'glide' ? V3SK : f; if ((steps[i][tf] | 0) !== s[f]) setStep(i, tf, s[f]); }); }); gestureEnd(); showOverlay('PASTED', stepClip.length + ' step' + (stepClip.length > 1 ? 's' : '')); } }
  else if (ctrl && k === 'Backspace' && seq) { gestureStart(); clearPattern(); gestureEnd(); }
  else if (ctrl && k === 'a' && seq) { selSet = {}; for (var a = 0; a < len; a++) selSet[a] = true; }
  else if (ctrl) used = false;
  else if (sh && k === 'ArrowLeft' && seq) { gestureStart(); shiftPattern(-1); gestureEnd(); }
  else if (sh && k === 'ArrowRight' && seq) { gestureStart(); shiftPattern(1); gestureEnd(); }
  else if (k === 'ArrowLeft' && seq) { selSet = {}; selStep = selStep < 0 ? 0 : (selStep - 1 + len) % len; }
  else if (k === 'ArrowRight' && seq) { selSet = {}; selStep = selStep < 0 ? 0 : (selStep + 1) % len; }
  else if (seq && selList().length && (k === 'ArrowUp' || k === 'ArrowDown')) { gestureStart(); moveSel(k === 'ArrowUp' ? 1 : -1, sh); gestureEnd(); }
  else if (seq && selList().length && (k === 'Delete' || k === 'Backspace')) { gestureStart(); selList().forEach(function (i) { if (steps[i].gate > 0.5) setStep(i, 'gate', 0); }); gestureEnd(); }
  else used = false;
  if (used) dirty = true;
  return used;
}
