// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// STS-W8 plugin face — the W8's own part of the plugin layer: its Quick Control choices, the wavetable families, the
// envelopes' time scales and the envelope editor, the wavetable browser, the modulation matrix's data, the rail, and its
// hooks into ui/src/sts-pro.js (the line's shared plugin layer). The v3 drawing is ui/src/w8-v3.js and w8-v3-pages.js.
var PAGES = [['SOUND', 0], ['MOD', 2], ['PLAY', 3]];   // the device's page numbers

/** the effective value the engine is playing now, in the parameter's units (for the cyan modulation arc), or null */
function modNow(k) {
  var lv = leadVoice(); if (lv < 0) return null;
  var e = eng.v[lv], sm = Math.round(vals.subm);
  if (k === 'oscw') return e.wo;
  if (k === 'subw' && sm > 0) return sm === 1 ? e.ws - e.wo : e.ws;
  if (k === 'cut' && e.fc > 0) return 100 * Math.log(e.fc / KW.CUT0) / Math.LN2 / KW.CUTOCT;
  return null;
}

var QC_DEFAULT = ['oscw', 'cut', 'res', 'r2', 'vol'], QC = QC_DEFAULT.slice();

var QC_CHOICES = ['oscw', 'e1w', 'osclv', 'subw', 'subdet', 'sublv', 'cut', 'res', 'e1f', 'rcomp', 'a1', 'd1', 'a2', 'd2', 's2', 'r2', 'e3a', 'lfor', 'glide', 'vol', 'tune'];

var QC_NAMES = { oscw: 'Wave', e1w: 'Env 1 › wave', osclv: 'OSC level', subw: 'Sub wave', subdet: 'Sub detune', sublv: 'Sub level', cut: 'Cutoff', res: 'Emphasis', e1f: 'Env 1 › filter', rcomp: 'Comp',
  a1: 'Env 1 attack', d1: 'Env 1 decay', a2: 'Amp attack', d2: 'Amp decay', s2: 'Amp sustain', r2: 'Amp release', e3a: 'Env 3 amount', lfor: 'LFO rate', glide: 'Glide', vol: 'Volume', tune: 'Tune' };
// the slot menu: the choices in groups

var QC_GROUPS = [['Sound', ['oscw', 'e1w', 'osclv', 'subw', 'subdet', 'sublv', 'cut', 'res', 'e1f', 'rcomp']], ['Envelopes', ['a1', 'd1', 'a2', 'd2', 's2', 'r2', 'e3a']], ['Mod', ['lfor']], ['Play', ['glide', 'tune', 'vol']]];

var EX = { x: MG, y: BODY, w: 640, h: 380 }, wtView = 0, WT_VIEWS = ['SCULPT', 'WAVE', 'SPECTRUM'];

var EXD = { x: MG + 16, y: BODY + 60, w: 608, h: 170 }, RAIL = { x: MG + 26, y: BODY + 246, w: 588, h: 22 };

var TFAM = [['SWEEPS & PULSES', [0, 1, 2, 3, 4, 29, 31]], ['RESONANT & VOCAL', [5, 6, 7, 8, 9]], ['HARMONIC', [10, 11, 12, 13, 14]], ['FM & METAL', [15, 16, 17, 30]],
  ['SHAPED & DIGITAL', [18, 19, 20, 21, 22, 23]], ['INSTRUMENTS', [24, 25, 26, 27, 28]], ['USER', [32]]];

function famOf(t) { for (var i = 0; i < TFAM.length; i++) if (TFAM[i][1].indexOf(t) >= 0) return TFAM[i][0]; return ''; }

var scanHist = [];

function trackScan() { var lv = leadVoice(), t0 = now(); if (lv >= 0) scanHist.push([t0, wrapPos(eng.v[lv].wo)]); while (scanHist.length && t0 - scanHist[0][0] > 1500) scanHist.shift(); }

/** SPECTRUM: the first 63 harmonics of the wave at the position read (the table itself, before the filter), in dB
 *  under the loudest; the pointer reads one */
var specMags = null;

var specHot = null;

var CXC = 680, CX = CXC + 20, CW2 = RX - 20 - CX;

var ENVY = BODY + 396, ENVH = BOT - ENVY;

var ENVC = [[1, 'ENV 1', 'WAVE + FILTER'], [2, 'ENV 2', 'AMP'], [3, 'ENV 3', 'PITCH · SUB WAVE']];

function envTimes(n) {
  var a = vals['a' + n] / 100, d = vals['d' + n] / 100, ta = KW.AT0 * Math.pow(KW.AT1, a), td = KW.DT0 * Math.pow(KW.DT1, d);
  if (n === 3) return { a: ta, d: td };
  var r = vals['r' + n] / 100, tr = KW.DT0 * Math.pow(KW.DT1, r);
  return { a: ta, d: td, r: tr, s: vals['s' + n] / 100, hold: d >= 0.995, rhold: r >= 0.995 };
}

/** an envelope on one honest time axis: each stage as wide as it lasts; the sustain (which lasts until the key is let go)
 *  is drawn as a fixed band marked as such, not as time. Returns where the stages fall (for the editor's handles). */
var SUS_W = 0.16;

function envGeom(n, x, w) {
  var e = envTimes(n);
  if (n === 3) { var t3 = Math.max(1e-4, e.a + e.d), X3 = function (t) { return x + w * t / t3; }; return { e: e, tot: t3, W: w, xa: X3(e.a), xd: X3(e.a + e.d), X: X3, x0: x }; }
  var dcy = e.hold ? 0 : e.d, rel = e.rhold ? 0 : e.r, tot = Math.max(1e-4, e.a + dcy + rel), W = w * (1 - SUS_W);
  var xa = x + W * e.a / tot, xd = x + W * (e.a + dcy) / tot, xk = xd + w * SUS_W, xr = xk + W * rel / tot;
  return { e: e, tot: tot, W: W, xa: xa, xd: xd, xk: xk, xr: xr, x0: x, dcy: dcy, rel: rel };
}

function envSus(n, e) { return n === 2 && vals.vlin < 0.5 ? Math.pow(10, -3 * Math.pow(1 - e.s, 1.6)) : e.s; }

var envEd = null;   // { n }

var envView = 0;   // the editor's view: 0 = time (one axis, proportional), 1 = stages (each stage its own scale) — UI state

function envZones(n, x, w) {
  if (n === 3) return { a: [x, w * 0.45], d: [x + w * 0.5, w * 0.5] };
  return { a: [x, w * 0.24], d: [x + w * 0.27, w * 0.3], s: [x + w * 0.6, w * 0.1], r: [x + w * 0.7, w * 0.3] };
}

var edGeo = null;   // the editor's last drawn geometry (a drag keeps the one it started with)

function envEditor() {
  var n = envEd.n, pw = 840, ph = 500, px = (PW - pw) / 2, py = 182, c = ENVC[n - 1];
  shade(); panelBg(px, py, pw, ph); R.push({ id: 'ed:bg', kind: 'block', x: px, y: py, w: pw, h: ph });
  text(c[1] + ' · ' + sc(c[2]), px + 22, py + 32, F_T, 17, T.t1, 1, 0, 0.2);
  segLocal('ed:view', envView, px + pw - 254, py + 14, 196, 30, ['Time', 'Stages']);
  closeX('ed:close', px + pw - 46, py + 14);
  var gx = px + 72, gy = py + 96, gw = pw - 112, gh = 236, lv = leadVoice();
  fillBox(gx - 56, gy - 12, gw + 72, gh + 44, 6, T.inset);
  var Y = function (l) { return gy + gh - gh * l; }, mid = gy + gh / 2, amt = vals.e3a / 100, Y3 = function (l) { return mid - (gh / 2 - 8) * l; };
  var e = envTimes(n), sus = n === 3 ? 0 : (e.hold ? 1 : envSus(n, e)), P = {};
  if (envView === 1) {   // stages: each its own scale, named
    var Z = envZones(n, gx, gw);
    [['a', 'Attack'], ['d', 'Decay'], ['s', 'Sustain'], ['r', 'Release']].forEach(function (z) { var zz = Z[z[0]]; if (!zz) return; fillBox(zz[0], gy, zz[1], gh, 2, T.raised, 0.25); text(z[1], zz[0] + 6, gy + gh + 22, F_LS, 12, T.t3, 1, 0, TR_LAB); });
    if (n === 3) { P.a = Z.a[0] + Z.a[1] * vals.a3 / 100; P.d = Z.d[0] + Z.d[1] * vals.d3 / 100; P.x0 = Z.a[0]; }
    else { P.a = Z.a[0] + Z.a[1] * vals['a' + n] / 100; P.d = Z.d[0] + Z.d[1] * vals['d' + n] / 100; P.k = Z.s[0] + Z.s[1]; P.r = Z.r[0] + Z.r[1] * vals['r' + n] / 100; P.x0 = Z.a[0]; }
    edGeo = { view: 1, Z: Z, gy: gy, gh: gh };
  } else {   // time: one proportional axis, the sustain a band until key up
    var G = envGeom(n, gx, gw);
    P.x0 = gx; P.a = G.xa; P.d = G.xd; P.k = G.xk; P.r = G.xr;
    if (n !== 3) { fillBox(G.xd, gy, G.xk - G.xd, gh, 2, T.raised, 0.35); text('Sustain', (G.xd + G.xk) / 2, gy + gh - 28, F_LS, 12, T.t3, 1, 0.5, TR_LAB); text('until key up', (G.xd + G.xk) / 2, gy + gh - 12, F_LS, 11, T.t3, 1, 0.5, TR_LAB);
      if (!e.rhold && G.xr - G.xk > 30) text('+' + secs(e.r), G.xr, gy + gh + 22, F_M, 11, T.t3, 1, 0.5, 0); vline(Math.round(G.xk) + 0.5, gy, gy + gh, T.border); text('key up', G.xk, gy + gh + 22, F_LS, 11, T.t3, 1, 0.5, TR_LAB); }
    // time ticks at round values
    var tot = G.tot, steps = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5], st = 0.001; for (var q = 0; q < steps.length; q++) if (tot / steps[q] <= 6) { st = steps[q]; break; }
    for (var tt = 0; tt <= tot * 1.0001; tt += st) {
      var tx = n === 3 ? G.X(tt) : (tt <= e.a + G.dcy ? gx + G.W * tt / tot : G.xk + G.W * (tt - e.a - G.dcy) / tot);
      if (n !== 3 && tt > e.a + G.dcy + G.rel + 1e-9) break;
      vline(Math.round(tx) + 0.5, gy, gy + gh, T.line); text(secs(n !== 3 && tt > e.a + G.dcy ? tt - e.a - G.dcy : tt).replace(/^/, n !== 3 && tt > e.a + G.dcy ? '+' : ''), tx, gy + gh + 22, F_M, 11, T.t3, 1, 0.5, 0);
    }
    edGeo = { view: 0, n: n, gx: gx, gw: gw, gy: gy, gh: gh, G: G };
  }
  if (n === 3) {
    hline(gx, gx + gw, Math.round(mid) + 0.5, T.border); text('0', gx - 8, mid + 4, F_MS, 12, T.t2, 1, 1, 0); text('+100%', gx - 8, mid - gh / 2 + 16, F_M, 11, T.t3, 1, 1, 0); text('−100%', gx - 8, mid + gh / 2 - 6, F_M, 11, T.t3, 1, 1, 0);
    edLine([[P.x0, Y3(0)], [P.a, Y3(amt)], [P.d, Y3(0)]]);
    edHandle('eh:a', P.a, Y3(amt), 'a3', fmt('a3', vals.a3) + ' · ' + fmt('e3a', vals.e3a)); edHandle('eh:d', P.d, Y3(0), 'd3', fmt('d3', vals.d3));
    if (lv >= 0 && eng.v[lv].e3 > 0.003) { g.new_path(); g.arc(gx + gw + 8, Y3(amt * clamp01(eng.v[lv].e3)), 5, 0, 2 * Math.PI); rgba(CYAN, 1); g.fill(); dirty = true; }
  } else {
    edLine([[P.x0, Y(0)], [P.a, Y(1)], [P.d, Y(sus)], [P.k, Y(sus)], [P.r, Y(e.rhold ? sus : 0)]]);
    edHandle('eh:a', P.a, Y(1), 'a' + n, fmt('a' + n, vals['a' + n]));
    edHandle('eh:d', P.d, Y(sus), 'd' + n, fmt('d' + n, vals['d' + n]) + ' · S ' + fmt('s' + n, vals['s' + n]));
    edHandle('eh:r', P.r, Y(e.rhold ? sus : 0), 'r' + n, fmt('r' + n, vals['r' + n]));
    if (lv >= 0) { var lvl = n === 1 ? eng.v[lv].e1 : eng.v[lv].g; if (lvl > 0.003) { g.new_path(); g.arc(gx + gw + 8, Y(clamp01(lvl)), 5, 0, 2 * Math.PI); rgba(CYAN, 1); g.fill(); dirty = true; } }
  }
  var ks = n === 3 ? [['a3', 'ATTACK'], ['d3', 'DECAY'], ['e3a', 'AMOUNT']] : [['a' + n, 'ATTACK'], ['d' + n, 'DECAY'], ['s' + n, 'SUSTAIN'], ['r' + n, 'RELEASE']], kx = px + 120, ky = py + ph - 76;
  capY = ky + 42; ks.forEach(function (q, j) { knob(q[0], kx + j * 150, ky, 22, q[1], q[0] === 'e3a' ? AMB2 : T.acid); }); capY = null;
  if (n === 3) { stepper('e3s2', 'e3d', kx + 3 * 150 - 60, ky - 14, 150, 28, ['OSC pitch', 'Sub pitch', 'Both', 'Sub wave'], T.acid); text('Destination', kx + 3 * 150 + 15, ky + 40, F_LS, 12, T.t2, 1, 0.5, 0.4); }
  if (n === 2) segmented('sw:vlin', 'vlin', px + pw - 200, ky - 14, 160, 28, ['CURVE', 'LINEAR'], T.acid);
}

function edLine(pts) { g.new_path(); pts.forEach(function (p, i) { if (i) g.line_to(p[0], p[1]); else g.move_to(p[0], p[1]); }); rgba(T.acid, 1); g.set_line_width(2.5); g.set_line_join('round'); g.stroke(); }

function edHandle(id, x, y, k, label) {
  var hot = hover === id || (drag && drag.id === id);
  R.push({ id: id, kind: 'ehandle', k: k, x: x - 12, y: y - 12, w: 24, h: 24 });
  g.new_path(); g.arc(x, y, hot ? 8 : 6.5, 0, 2 * Math.PI); if (hot) halo(T.acid, drag && drag.id === id, 2); rgba(T.inset, 1); g.fill_preserve(); rgba(T.acid, 1); g.set_line_width(2.5); g.stroke();
  text(label, x, y < 300 ? y + 26 : y - 16, F_M, 12, hot ? T.t1 : T.t2, 1, 0.5, 0);
}


var wtb = null;   // { fam }

function tableBrowser() {
  var pw = 900, ph = 470, px = (PW - pw) / 2, py = 190, cur0 = Math.round(vals.tab);
  shade(); panelBg(px, py, pw, ph); R.push({ id: 'wb:bg', kind: 'block', x: px, y: py, w: pw, h: ph });
  text('Wavetables', px + 24, py + 34, F_T, 17, T.t1, 1, 0, 0.2);
  closeX('wb:close', px + pw - 46, py + 14);
  // the families
  var lx = px + 16, ly = py + 60;
  TFAM.forEach(function (f, i) {
    var id = 'wb:f:' + i, sel = wtb.fam === i, hot = hover === id, fy = ly + i * 40, has = f[1].indexOf(cur0) >= 0;
    R.push({ id: id, kind: 'button', x: lx, y: fy, w: 200, h: 34 });
    if (sel) { fillBox(lx, fy, 200, 34, 5, T.acid, 0.14); fillBox(lx, fy + 7, 3, 20, 1.5, T.acid); } else if (hot) fillBox(lx, fy, 200, 34, 5, T.raised);
    text(sc(f[0]), lx + 16, fy + 22, F_LS, 13, sel ? T.acid : T.t1, 1, 0, TR_LAB);
    text(f[0] === 'USER' ? (userTab ? '1' : '0') : '' + f[1].length, lx + 184, fy + 22, F_M, 12, T.t3, 1, 1, 0);
    if (has) { g.new_path(); g.arc(lx + 160, fy + 17, 3, 0, 2 * Math.PI); rgba(T.acid, 1); g.fill(); }
  });
  vline(px + 232.5, py + 58, py + ph - 20, T.line);
  // the cards
  var list = TFAM[wtb.fam][1], gx = px + 252, gw = pw - 252 - 24, cols = 4, gap = 14, tw = (gw - gap * (cols - 1)) / cols, th = 150, gy = py + 62;
  text(sc(TFAM[wtb.fam][0]), gx, py + 34, F_LS, 13, T.t3, 1, 0, TR_LAB);
  list.forEach(function (t, i) {
    var x = gx + (i % cols) * (tw + gap), y = gy + Math.floor(i / cols) * (th + gap), id = 't:' + t, sel = t === cur0, hot = hover === id;
    R.push({ id: id, kind: 'table', n: t, x: x, y: y, w: tw, h: th });
    fillBox(x, y, tw, th, 8, T.inset);
    if (sel || hot) { rr(x + 0.5, y + 0.5, tw - 1, th - 1, 8); rgba(sel ? T.acid : T.border, 1); g.set_line_width(sel ? 1.5 : 1); g.stroke(); }
    stackPreview(t, x + 12, y + 14, tw - 24, 92, sel ? 1 : (hot ? 0.85 : 0.6));
    text(fit(spec.tab.e[t], tw - 20, F_LS, 13, TR_LAB), x + 12, y + th - 16, F_LS, 13, sel ? T.acid : T.t1, 1, 0, TR_LAB);
    if (sel) { fillBox(x + tw - 70, y + 8, 62, 20, 10, T.acid); text('Loaded', x + tw - 39, y + 22, F_LS, 12, T.ink, 1, 0.5, TR_LAB); }
  });
  if (TFAM[wtb.fam][1].indexOf(32) >= 0) {   // USER: what it takes, and the action
    text(userTab ? 'Your table' : 'No table loaded yet', gx + 170, gy + 30, F_T, 15, T.t1, 1, 0, 0.2);
    note('A WAV of single cycles: frames of 2048, 1024, 512, 256 or 128 samples, or one cycle.', gx + 170, gy + 54);
    note('Mono or stereo, 16 / 24-bit or 32-bit float. It is kept with the project.', gx + 170, gy + 72);
    pill('b:wav', gx + 170, gy + 92, 140, 34, userTab ? 'Replace…' : 'Load WAV…', true, T.acid, 'button');
  }
}

/** a table in depth, small: 12 of its waves front to back, each hiding what is behind it */
function stackPreview(t, x, y, w, h, a) {
  if (t === 32 && !userTab) { text('Empty', x + w / 2, y + h / 2 + 4, F_LS, 12, T.tDis, 1, 0.5, TR_LAB); return; }
  if (!ROMRAW) return;
  var n = 12, dx = w * 0.22 / n, dy = -h * 0.55 / n, ww = w * 0.78, amp = h * 0.16, by0 = y + h - amp - 4;
  for (var j = n - 1; j >= 0; j--) {
    var p = Math.round(j * 59 / (n - 1)), bx = x + j * dx, by = by0 + j * dy, a0 = (t * 128 + p) * 128;
    g.new_path(); g.move_to(bx, by + 1);
    for (var i = 0; i < 128; i += 4) g.line_to(bx + ww * i / 124, by - amp * ROMRAW[a0 + i]);
    g.line_to(bx + ww, by + 1); g.close_path();
    rgba(T.inset, 1); g.fill_preserve();
    rgba(T.acid, a * (j === 0 ? 1 : 0.25 + 0.5 * (1 - j / n))); g.set_line_width(j === 0 ? 1.6 : 1); g.stroke();
  }
}


var MSRC = [['key', 'KEY'], ['vel', 'VELOCITY'], ['mod', 'MOD WHEEL'], ['tch', 'TOUCH'], ['bnd', 'BEND'], ['lfo', 'LFO']], MDST = [['w', 'WAVE'], ['f', 'FILTER'], ['l', 'LOUDNESS'], ['po', 'OSC PITCH'], ['ps', 'SUB PITCH']];

var DST_SCALE = { w: '100 % = 64 waves', f: '100 % = 5 octaves of cutoff', l: '100 % = full level', po: '100 % = an octave', ps: '100 % = an octave' };

/** a matrix cell, no box: a thin bipolar track across it, the amount filled cyan from the middle, the value above */
var flashCell = null, lastCell = null;   // a route picked in LFO routes: its cell lights for a moment

function cell(k, x, y, w, h, src, dst) {
  var id = 'k:' + k, dragging = drag && drag.id === id, hot = hover === id || dragging, v = vals[k], on = Math.abs(v) > 0.5, sv = shown[k] / 100;
  R.push({ id: id, kind: 'knob', k: k, x: x, y: y, w: w, h: h, src: src, dst: dst });
  if (hot) fillBox(x, y + 4, w, h - 8, 6, T.raised, 0.7);
  if (flashCell && flashCell.k === k && now() - flashCell.t < 1400) { var fa = 1 - (now() - flashCell.t) / 1400; rr(x + 0.5, y + 4.5, w - 1, h - 9, 6); rgba(CYAN, fa); g.set_line_width(2); g.stroke(); dirty = true; }
  var mid = x + w / 2, ty = y + h - 18;
  fillBox(x + 10, ty, w - 20, 3, 1.5, T.cellOff);
  vline(Math.round(mid) + 0.5, ty - 3, ty + 6, T.t3, 0.7);
  if (Math.abs(sv) > 0.004) { var bw = (w / 2 - 10) * Math.min(1, Math.abs(sv)); fillBox(sv > 0 ? mid : mid - bw, ty - 1, bw, 5, 2.5, CYAN); }
  text(on || hot ? fmt(k, v) : '0', mid, y + h / 2 - 2, F_M, on ? 16 : 13, on ? CYAN : (hot ? T.t1 : T.t3), on || hot ? 1 : 0.55, 0.5, 0);
}

function activeRoutes(src) { var out = []; MSRC.forEach(function (s) { if (src && s[0] !== src) return; MDST.forEach(function (d) { var k = 'm_' + s[0] + '_' + d[0]; if (Math.abs(vals[k]) > 0.5) out.push([s[1], d[1], k]); }); }); return out; }

function lfoShape(w, p) { return w === 0 ? 1 - 4 * Math.abs(p - 0.5) : w === 1 ? 1 - 2 * p : w === 2 ? 2 * p - 1 : (p < 0.5 ? 1 : -1); }

function railTo(x, r) { var p = Math.round((x - r.x - 4) / (r.w - 8) * 128); if (p > 63) showOverlay('WAVE', 'past 63: reached by modulation (UPPER)'); setVal('oscw', Math.max(0, Math.min(63, p))); dirty = true; }

/** the editor's points: sideways = the stage's time (on the view's own axis, fixed for the whole drag); on DECAY up / down
 *  = SUSTAIN; on ENV 3's attack up / down = AMOUNT */
function tParam(t, T0, T1) { return Math.max(0, Math.min(100, Math.log(Math.max(t, T0) / T0) / Math.log(T1) * 100)); }

function edDrag(x, y) {
  var n = drag.n, geo = drag.geo, which = drag.id.slice(3), gy = geo.gy, gh = geo.gh;
  var setT = function (k, t, isAtt) { setVal(k, isAtt ? tParam(t, KW.AT0, KW.AT1) : Math.min(99.4, tParam(t, KW.DT0, KW.DT1))); };
  if (geo.view === 1) {
    var Z = geo.Z, tz = function (z) { return Math.max(0, Math.min(100, (x - z[0]) / z[1] * 100)); };
    if (n === 3) { if (which === 'a') setVal('a3', tz(Z.a)); else setVal('d3', tz(Z.d)); }
    else if (which === 'a') setVal('a' + n, tz(Z.a)); else if (which === 'd') setVal('d' + n, tz(Z.d)); else setVal('r' + n, tz(Z.r));
  } else {
    var G = geo.G, perPx = G.tot / (n === 3 ? geo.gw : G.W);
    if (n === 3) { if (which === 'a') setT('a3', (x - geo.gx) * perPx, true); else setT('d3', (x - G.xa) * perPx, false); }
    else if (which === 'a') setT('a' + n, (x - geo.gx) * perPx, true);
    else if (which === 'd') setT('d' + n, (x - G.xa) * perPx, false);
    else setT('r' + n, (x - G.xk) * perPx, false);
  }
  if (n === 3 && which === 'a') setVal('e3a', Math.max(-100, Math.min(100, (gy + gh / 2 - y) / (gh / 2 - 8) * 100)));
  if (n !== 3 && which === 'd') { var lvl = clamp01((gy + gh - y) / gh); if (n === 2 && vals.vlin < 0.5) lvl = lvl <= 0.001 ? 0 : 1 - Math.pow(Math.max(0, -Math.log(lvl) / Math.LN10 / 3), 1 / 1.6); setVal('s' + n, lvl * 100); }
  dirty = true;
}

// ---- the W8's hooks into the line's plugin layer (ui/src/sts-pro.js) --------------------------------------------------------
function productTick() {
  trackScan();
  var mh = hover && hover.indexOf('k:m_') === 0 ? hover.split('_')[2] : (drag && drag.id && drag.id.indexOf('k:m_') === 0 ? drag.id.split('_')[2] : null);
  focusK = mh === 'f' ? 'cut' : mh === 'w' ? 'oscw' : null;
}
function productPage() { if (page === 0) v3SoundPage(); else if (page === 2) v3Page(v3ModScreen, v3ModDeck); else v3Page(v3PlayScreen, v3PlayDeck); }
function productAfterPage() { v3Picture(); }
function productPanels() { if (wtb) tableBrowser(); if (envEd) envEditor(); }
function productPanelOpen() { return !!(wtb || envEd); }
function productClosePanels() { wtb = null; envEd = null; }
function productUiGet(o) { o.wtView = wtView; }
function productUiSet(o) { if (typeof o.wtView === 'number') wtView = Math.max(0, Math.min(2, o.wtView | 0)); }
/** the W8's panels take the click first: the wavetable browser, the envelope editor */
function productPanelClick(r, x, y, but, cmd, sh) {
  if (wtb) {
    if (!r || r.kind === 'shade' || r.id === 'wb:close') { wtb = null; dirty = true; return true; }
    if (r.id.indexOf('wb:f:') === 0) { wtb.fam = Math.max(0, +r.id.slice(5)); dirty = true; return true; }
    if (r.kind === 'table') { gestureStart(); setVal('tab', r.n); gestureEnd(); dirty = true; return true; }
    if (r.id === 'b:wav') { outlet(1, 'wav'); return true; }
    return true;
  }
  if (envEd) {
    if (!r || r.kind === 'shade' || r.id === 'ed:close') { envEd = null; dirty = true; return true; }
    if (r.kind === 'ehandle') { gestureStart(); drag = { id: r.id, eh: true, n: envEd.n, geo: edGeo }; dirty = true; return true; }
    if (r.kind === 'local' && r.id === 'ed:view') { envView = Math.max(0, Math.min(1, Math.floor((x - r.x) / r.w * 2))); dirty = true; return true; }
    if (r.kind === 'block') return true;
  }
  return false;
}
/** the W8's own regions: the table, an envelope, a view, the matrix's points, the screen, the rail, an LFO route */
function productClick(r, x, y, cmd, sh) {
  if (r.id === 't:open') { var ft = Math.round(vals.tab), fi = 0; TFAM.forEach(function (f, i) { if (f[1].indexOf(ft) >= 0) fi = i; }); wtb = { fam: fi }; dirty = true; return true; }
  if (r.kind === 'envcard') { envEd = { n: r.n }; dirty = true; return true; }
  if (r.kind === 'wtv') { wtView = r.n; dirty = true; return true; }
  if (r.kind === 'mnode') { gestureStart(); drag = { id: 'mlink', side: r.side, i: r.i, x: x, y: y }; dirty = true; return true; }   // v3 MOD: pull a cable from a point
  if (r.kind === 'scrub') { gestureStart(); drag = { id: 'scr', x0: x, v0: vals.oscw }; v3ShowTouch('oscw'); return true; }   // v3: drag on the screen moves WAVE
  if (r.kind === 'rail') { gestureStart(); drag = { id: 'rail', r: r }; railTo(x, r); v3ShowTouch('oscw'); return true; }
  if (r.kind === 'route') { flashCell = { k: r.k, t: now() }; G8 = null; dirty = true; return true; }
  return false;
}
function productAfterClick(r) { if (page === 0 && r.id === 'sw:subm') { v3ShowTouch('subw'); v3EndTouch(); } }
/** the W8's drags: a cable pulled on MOD, the screen scrubbing WAVE, the rail, the envelope editor's points */
function productDrag(x, y, but, cmd, sh) {
  if (drag.id === 'mlink') {   // v3 MOD: let go on a point on the other side → that route (+50 % if it was off)
    if (but) { drag.x = x; drag.y = y; dirty = true; return true; }
    var tr = hit(x, y), lk = drag; drag = null;
    if (tr && tr.kind === 'mnode' && tr.side !== lk.side) {
      var si = lk.side === 's' ? lk.i : tr.i, di = lk.side === 's' ? tr.i : lk.i, mk = 'm_' + MSRC[si][0] + '_' + MDST[di][0];
      if (Math.abs(vals[mk]) < 0.5) setVal(mk, 50);
      lastCell = mk; v3ShowTouch(mk); v3EndTouch();
    }
    gestureEnd(); dirty = true; return true;
  }
  if (drag.id === 'scr') {   // v3: the screen scrubs WAVE, 8 px a position
    if (!but) { drag = null; gestureEnd(); v3EndTouch(); dirty = true; return true; }
    setVal('oscw', Math.max(0, Math.min(63, Math.round(drag.v0 + (x - drag.x0) / 8)))); v3ShowTouch('oscw'); return true;
  }
  if (drag.id === 'rail') { if (!but) { drag = null; gestureEnd(); v3EndTouch(); dirty = true; return true; } railTo(x, drag.r); return true; }
  if (drag.eh) { if (!but) { drag = null; gestureEnd(); dirty = true; return true; } edDrag(x, y); return true; }
  return false;
}
function productDragKnob(d) { if (d.k && d.k.indexOf('m_') === 0) lastCell = d.k; }
function productWheel(r, d, sh) { if (r.kind === 'rail') { gestureStart(); clearTimeout(wheelT); wheelT = setTimeout(gestureEnd, 450); setVal('oscw', Math.max(0, Math.min(63, Math.round(vals.oscw) + (d > 0 ? 1 : -1)))); } }
function productIdle(x, y) {
  if (page === 0 && typeof W8GL !== 'undefined' && W8GL.ok) { var inScr = x >= V3X && x < V3X + V3W && y >= V3Y && y < V3Y + V3GH; if (inScr) { W8GL.pointer((x - V3X) / V3W * 2 - 1, (y - V3Y) / V3GH * 2 - 1); v3inScr = true; } else if (v3inScr) { W8GL.pointer(null); v3inScr = false; } }
  var hs = hover === 'spec' && specMags ? Math.max(0, Math.min(62, Math.floor((x - specMags.x) / (specMags.w / 63)))) : null; if (hs !== specHot) { specHot = hs; dirty = true; }
}
var TIPW8 = { 't:open': ['Wavetables', 'Open the browser: 32 tables of our own and USER'], 'rail': ['Positions 0–127', 'Drag to move WAVE (0–63). The voices reach the upper half (64–127) through modulation when UPPER is on'], 'sw:wtv': ['View', '3D: the table in depth · WAVE: the wave being read · SPECTRUM: its harmonics'] };
function productTip(id) {
  if (id === 'sw:upper') return ['UPPER', 'Lets modulation carry the position past 63 into the table\'s upper half (64–127, a ring). WAVE itself goes 0–63. Shows the position while a voice reads up there'];
  if (id.indexOf('mn:') === 0) return [id.charAt(3) === 's' ? 'Source · ' + V3SRC[+id.slice(5)] : 'Destination · ' + V3DST[+id.slice(5)], 'Drag it onto a point on the other side to connect them (+50 %)'];
  if (id.indexOf('kc:') === 0) { var ck = id.slice(3); return [v3RouteText(ck), 'Drag up or down to set the amount · double-click removes the route']; }
  if (id.indexOf('k:m_') === 0) { var mk = id.slice(2), r0 = regionOf(id); return [(r0 ? r0.src + ' → ' + r0.dst : mk) + ' · ' + fmt(mk, vals[mk]), DST_SCALE[mk.split('_')[2]] + ' · drag up or down · double-click clears']; }
  if (id.indexOf('env:') === 0) return ['Envelope ' + id.slice(4), 'Click to open the editor and drag its points'];
  if (id.indexOf('eh:') === 0) return ['Drag the point', 'Sideways = time; on DECAY up / down = SUSTAIN; on ENV 3 ATTACK up / down = AMOUNT'];
  if (id.indexOf('t:') === 0) { var tn = +id.slice(2); return [spec.tab.e[tn], sc(famOf(tn)) + ' · a click loads it into the sound']; }
  if (id.indexOf('route:') === 0) return ['Show in the matrix', 'Lights this route’s cell in the matrix'];
  if (id === 'b:wav') return ['LOAD WAV', 'Makes the USER table from your WAV of single cycles (frames of 2048, 1024, 512, 256 or 128 samples, or one cycle); kept with the project and in presets that use it'];
  if (id.indexOf('bt:') === 0) return [{ 0: 'SOUND', 2: 'MOD', 3: 'PLAY' }[+id.slice(3)], { 0: 'The wavetable, OSC, SUB, the filter and the envelopes', 2: 'The modulation matrix and the LFO', 3: 'Voices, legato, glide, bend, output, the scan' }[+id.slice(3)]];
  if (TIPW8[id]) return TIPW8[id];
  return undefined;
}
