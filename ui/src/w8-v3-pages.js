// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// STS-W8 plugin face, v3 — MOD and PLAY on SOUND's skeleton (ui/src/w8-v3.js: the case, the screen, the strip,
// the deck). Each screen holds the page's hero:
//   MOD  — the routes as cables from source to destination, as thick as their amount (cyan; inverted ones dashed)
//   PLAY — the eight voices as small scopes: the wave each one reads, its note, its level
// and the deck holds the page's modules. The region ids and kinds are v2's, so the device's and w8-pro.js's handlers,
// undo and the tests reach every control. Appended after w8-v3.js, inside the same closure (names start v3 / V3).

// ---- MOD: the routes on the screen, the matrix and the LFO on the deck ---------------------------------------------------------
var V3SRC = ['KEY', 'VELOCITY', 'MOD WHEEL', 'TOUCH', 'BEND', 'LFO'], V3DST = ['WAVE', 'FILTER', 'LOUDNESS', 'OSC PITCH', 'SUB PITCH'], V3LFOW = ['TRIANGLE', 'RAMP DOWN', 'RAMP UP', 'SQUARE'];
/** where the LFO is in its cycle (0 … 1), for a dot that rides its drawn shape: the face runs the phase at the LFO's rate and
 *  pulls it toward what the engine reports (its value, normalised by the recent peak, inverted through the shape) */
var V3L = { p: 0, t: 0, amp: 0.2 };
function v3lfoPhase() {
  var lfo = v3lfoNow(); if (lfo === null) return null;
  var t = now(), dt = Math.min(0.1, Math.max(0, (t - (V3L.t || t)) / 1000)); V3L.t = t;
  var hz = KW.LFO0 * Math.pow(KW.LFO1, vals.lfor / 100), p = (V3L.p + hz * dt) % 1, sh = Math.round(vals.lfow);
  V3L.amp = Math.max(Math.abs(lfo), V3L.amp * Math.exp(-dt / 2), 0.05); var v = Math.max(-1, Math.min(1, lfo / V3L.amp)), c = null;
  if (sh === 1) c = (1 - v) / 2; else if (sh === 2) c = (v + 1) / 2;
  else if (sh === 0) { var a = (1 - v) / 4, c1 = 0.5 - a, c2 = 0.5 + a, d1 = c1 - p, d2 = c2 - p; d1 -= Math.round(d1); d2 -= Math.round(d2); c = Math.abs(d1) < Math.abs(d2) ? c1 : c2; }
  else if ((v > 0) !== (p < 0.5)) c = v > 0 ? 0.02 : 0.52;
  if (c !== null) { var d = c - p; d -= Math.round(d); p += d * 0.35; }
  V3L.p = ((p % 1) + 1) % 1; return V3L.p;
}
function v3lfoNow() { var lv = leadVoice(); return lv >= 0 ? Math.max(-1, Math.min(1, eng.v[lv].lfo)) : null; }
/** a route in words: VELOCITY → FILTER · +35% · 100 % = 5 OCTAVES OF CUTOFF */
function v3RouteText(k) {
  var pr = k.split('_'), si = MSRC.map(function (q) { return q[0]; }).indexOf(pr[1]), di = MDST.map(function (q) { return q[0]; }).indexOf(pr[2]);
  return V3SRC[si] + ' → ' + V3DST[di] + ' · ' + fmt(k, vals[k]) + ' · ' + String(DST_SCALE[pr[2]] || '').toUpperCase();
}
function v3ModScreen() {
  var x = V3X, y = V3Y, w = V3W, lfo = v3lfoNow(), n = activeRoutes().length;
  v3ScreenHead('MODULATION', '6 SOURCES · 5 DESTINATIONS');
  if (V3A.headA > 0.01) {
    g.save(); if (g.set_alpha) g.set_alpha(V3A.headA);
    text('ROUTES', x + w - 22, y + 30, F3B, 11, V3C.amber, 0.6, 1, 1.4);
    glowOn(V3C.amber, 8, 0.9); text(('0' + n).slice(-2), x + w - 62, y + 70, F3N, 40, V3C.amber, 1, 1, 0); glowOff(); text('/30', x + w - 22, y + 70, F3NM, 16, V3C.amber, 0.55, 1, 0);
    g.restore();
  }
  var xs = x + 190, xd = x + w - 330, YS = function (i) { return y + 70 + i * 30; }, YD = function (j) { return y + 78 + j * 34; };
  // the route being turned, or pointed at, leads; the others step back
  var tk = V3T.touch && V3T.touch.kind === 'route' && V3A.touchA > 0.01 ? V3T.touch.key : null, hk = hover && /^kc?:m_/.test(hover) ? hover.replace(/^kc?:/, '') : null, focus = tk || hk;
  MSRC.forEach(function (s0, i) {
    MDST.forEach(function (d, j) {
      var k = 'm_' + s0[0] + '_' + d[0], v = vals[k], a = Math.min(1, Math.abs(v) / 100), on = Math.abs(v) > 0.5, isF = focus === k;
      if (!on && !isF) return;
      var x1 = xs + 7, y1 = YS(i), x2 = xd - 7, y2 = YD(j), c1 = x1 + (x2 - x1) * 0.42, c2 = x2 - (x2 - x1) * 0.42, pts = [];
      for (var q = 0; q <= 40; q++) { var t = q / 40, mt = 1 - t; pts.push([mt * mt * mt * x1 + 3 * mt * mt * t * c1 + 3 * mt * t * t * c2 + t * t * t * x2, mt * mt * mt * y1 + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y2]); }
      var live = s0[0] === 'lfo' && lfo !== null ? 0.45 + 0.55 * Math.abs(lfo) : 1, back = focus && !isF ? 0.3 : 1, col = isF ? V3C.cream : V3C.cyan;
      if (s0[0] === 'lfo' && lfo !== null) dirty = true;
      if (isF) glowOn(V3C.cream, 6, 0.8); else glowOn(V3C.cyan, 4, 0.6);
      rgba(col, (on ? 0.35 + 0.65 * a : 0.55) * live * back); g.set_line_width(on ? 1.2 + 4.5 * a : 1.2); g.set_line_cap('round');
      if (v < -0.5 || !on) { for (q = 0; q < 40; q += 2) { g.new_path(); g.move_to(pts[q][0], pts[q][1]); g.line_to(pts[q + 1][0], pts[q + 1][1]); g.stroke(); } }   // inverted (or not set yet): dashed
      else { v3path(pts); g.stroke(); }
      glowOff();
      var mp = pts[20], hid = 'kc:' + k;
      if (on) R.push({ id: hid, kind: 'knob', k: k, x: mp[0] - 14, y: mp[1] - 12, w: 28, h: 24, src: V3SRC[i], dst: V3DST[j] });
      if (isF || (drag && drag.id === hid)) { fillBox(mp[0] - 28, mp[1] - 11, 56, 22, 3, BLACK, 0.9); rr(mp[0] - 27.5, mp[1] - 10.5, 55, 21, 3); rgba(V3C.cream, 0.6); g.set_line_width(1); g.stroke(); text(fmt(k, v), mp[0], mp[1] + 4.5, F3NM, 13, V3C.cream, 1, 0.5, 0); }
      else if (on) { var hh = v3hov(hid); v3circle(mp[0], mp[1], 4 + 2 * hh); rgba(BLACK, 1); g.fill_preserve(); rgba(V3C.cyan, 0.7 + 0.3 * hh); g.set_line_width(1.5); g.stroke(); }
    });
  });
  var lk = drag && drag.id === 'mlink' ? drag : null;
  if (lk) {   // the cable being pulled, from its point to the pointer
    var fx = lk.side === 's' ? xs : xd, fy = lk.side === 's' ? YS(lk.i) : YD(lk.i), c1x = fx + (lk.x - fx) * 0.42, c2x = lk.x - (lk.x - fx) * 0.42;
    g.new_path(); g.move_to(fx, fy); g.curve_to(c1x, fy, c2x, lk.y, lk.x, lk.y); glowOn(V3C.cream, 6, 0.8); rgba(V3C.cream, 0.9); g.set_line_width(2); g.set_line_cap('round'); g.stroke(); glowOff();
    v3circle(lk.x, lk.y, 4); rgba(V3C.cream, 1); g.fill(); dirty = true;
  }
  MSRC.forEach(function (s0, i) {
    R.push({ id: 'mn:s:' + i, kind: 'mnode', side: 's', i: i, x: xs - 112, y: YS(i) - 13, w: 124, h: 26 });
    var hvn = Math.max(v3hov('mn:s:' + i), lk && lk.side === 's' && lk.i === i ? 1 : 0, lk && lk.side === 'd' ? 0.35 : 0);
    if (hvn > 0.01) { v3circle(xs, YS(i), 9); rgba(V3C.cream, 0.35 * hvn); g.set_line_width(2); g.stroke(); }
    var act = activeRoutes(s0[0]).length > 0, isLfo = s0[0] === 'lfo' && lfo !== null, r0 = 4 + (isLfo ? 2.5 * Math.abs(lfo) : 0);
    text(V3SRC[i], xs - 16, YS(i) + 4, F3B, 11, V3C.amber, act ? 1 : 0.45, 1, 1.4);
    v3circle(xs, YS(i), r0); if (act) { glowOn(V3C.cyan, 4, 0.8); rgba(V3C.cyan, 1); g.fill(); glowOff(); } else { rgba(V3C.amber, 0.4); g.set_line_width(1.2); g.stroke(); }
  });
  var all = activeRoutes();
  MDST.forEach(function (d, j) {
    R.push({ id: 'mn:d:' + j, kind: 'mnode', side: 'd', i: j, x: xd - 12, y: YD(j) - 13, w: 124, h: 26 });
    var hvd = Math.max(v3hov('mn:d:' + j), lk && lk.side === 'd' && lk.i === j ? 1 : 0, lk && lk.side === 's' ? 0.35 : 0);
    if (hvd > 0.01) { v3circle(xd, YD(j), 9); rgba(V3C.cream, 0.35 * hvd); g.set_line_width(2); g.stroke(); }
    var act = all.some(function (r) { return r[2].split('_')[2] === d[0]; });
    v3circle(xd, YD(j), 4); if (act) { glowOn(V3C.cyan, 4, 0.8); rgba(V3C.cyan, 1); g.fill(); glowOff(); } else { rgba(V3C.amber, 0.4); g.set_line_width(1.2); g.stroke(); }
    text(V3DST[j], xd + 16, YD(j) + 4, F3B, 11, V3C.amber, act ? 1 : 0.45, 0, 1.4);
  });
  if (!n && !focus) {   // an empty state
    text('NO ROUTES YET', (xs + xd) / 2, y + 140, F3B, 16, V3C.amber, 0.85, 0.5, 2);
    text('Drag a source onto a destination, or turn a knob in the matrix', (xs + xd) / 2, y + 162, F3S, 12, V3C.amberText, 1, 0.5, 0.4);
  }
}
/** the LFO, while one of its controls is touched: its shape over two cycles, the delay fading it in, where it is now */
function v3LfoTouch(k, head, legend) {
  var x = V3X + 70, w = V3W - 140, y = V3Y + 66, h = 110, mid = y + h / 2, sh = Math.round(vals.lfow), lfo = v3lfoNow(), dl = clamp01(vals.lfod / 100) * 0.35, pts = [];
  hline(x, x + w, mid, V3C.amber, 0.25);
  for (var i = 0; i <= 240; i++) { var p = (i / 240 * 2) % 1, f = i / 240, fade = dl > 0 ? clamp01(f / dl) : 1; pts.push([x + w * f, mid - (h / 2 - 8) * lfoShape(sh, p) * fade]); }
  if (dl > 0) { fillBox(x, y, w * dl, h, 2, V3C.cyan, 0.06); text('DELAY', x + w * dl / 2, y + h - 8, F3B, 11, V3C.cyan, 0.7, 0.5, 1.2); }
  v3path(pts); glowOn(V3C.amber, 6, 0.8); rgba(V3C.amber, 1); g.set_line_width(2.6); g.set_line_join('round'); g.stroke(); glowOff();
  var lph = v3lfoPhase(); if (lph !== null) { [0, 1].forEach(function (cy2) { var f2 = (lph + cy2) / 2, fd = dl > 0 ? clamp01(f2 / dl) : 1; v3circle(x + w * f2, mid - (h / 2 - 8) * lfoShape(sh, lph) * fd, cy2 ? 3 : 5); glowOn(V3C.cyan, 5, 0.9); rgba(V3C.cyan, cy2 ? 0.45 : 1); g.fill(); glowOff(); }); dirty = true; }
  head('LFO');
  legend([['lfow', 'SHAPE', V3LFOW[sh]], ['lfor', 'RATE', fmt('lfor', vals.lfor)], ['lfod', 'DELAY', fmt('lfod', vals.lfod).toUpperCase()], ['mwl', 'WHEEL', fmt('mwl', vals.mwl)], ['lfos', 'PHASE', Math.round(vals.lfos) ? 'KEY' : 'FREE']]);
}
function v3ModDeck() {
  var T0 = V3TOP, lfo = v3lfoNow();
  // MATRIX: a knob where a source meets a destination (drag up for positive, down for inverted; double-click clears)
  v3title(24, 690, T0 + 12, 'MATRIX', 'SOURCE → DESTINATION');
  var cx0 = 150, cw = 108, ry0 = T0 + 70, rh = 60;
  V3DST.forEach(function (d, j) { text(d, cx0 + cw * (j + 0.5), T0 + 40, F3B, 11, V3C.dim, 1, 0.5, 1.2); });
  MSRC.forEach(function (s0, i) {
    var cy = ry0 + i * rh, act = activeRoutes(s0[0]).length > 0;

    var ky = cy - 7;
    text(V3SRC[i], 24, ky + 4, F3B, 11, act ? V3C.ink : V3C.label, act ? 1 : 0.75, 0, 1.2);
    if (s0[0] === 'lfo' && lfo !== null) { fillBox(24, ky + 12, 70, 3, 1, V3C.track, 1); fillBox(59 + Math.min(0, 35 * lfo), ky + 12, Math.abs(35 * lfo), 3, 1, hx('#2aa3ad'), 1); dirty = true; }
    MDST.forEach(function (d, j) {
      var k = 'm_' + s0[0] + '_' + d[0], kx = cx0 + cw * (j + 0.5), v = vals[k], on = Math.abs(v) > 0.5;
      if (flashCell && flashCell.k === k && now() - flashCell.t < 1400) { var fa = 1 - (now() - flashCell.t) / 1400; v3circle(kx, ky, 22); rgba(V3C.arc, fa); g.set_line_width(2); g.stroke(); dirty = true; }
      v3knob(k, kx, ky, 13, null, null, { noTicks: true, src: V3SRC[i], dst: V3DST[j] });
      text(on ? fmt(k, v) : '0', kx, ky + 30, F3N, 12, on ? V3C.value : V3C.dim, on ? 1 : 0.55, 0.5, 0);
    });
  });

  // LFO: the shape keys, its picture, RATE · DELAY · WHEEL › LFO, the phase, where it goes
  var lx = 732, lw = 344, sh = Math.round(vals.lfow);
  v3title(lx, lx + lw, T0 + 12, 'LFO');
  var ky = T0 + 30, kh = 52, gap = 6, bw = (lw - gap * 3) / 4;
  R.push({ id: 'sw:lfow', kind: 'seg', k: 'lfow', x: lx, y: ky, w: lw, h: kh, n: 4 });
  V3LFOW.forEach(function (l, i) {
    var bx = lx + i * (bw + gap), on = i === sh;
    v3btn('sw:lfow:' + i, bx, ky, bw, kh, '', on, { region: false, group: 'sw:lfow', noLed: true });
    var inside = v3mouse[0] >= bx && v3mouse[0] < bx + bw && v3mouse[1] >= ky && v3mouse[1] < ky + kh, dy = v3press === 'sw:lfow' && inside ? 1 : 0;
    var ip = []; for (var q = 0; q <= 24; q++) ip.push([bx + 14 + (bw - 28) * q / 24, ky + dy + 18 - 7 * lfoShape(i, q / 24)]);
    v3path(ip); rgba(on ? V3C.arc : V3C.btnInk, 1); g.set_line_width(1.8); g.set_line_join('round'); g.stroke();
    text(l, bx + bw / 2, ky + dy + 41, F3S, 11, on ? V3C.btnInkOn : V3C.btnInk, 1, 0.5, 0.6);
  });
  var vy = T0 + 98, vh = 110; v3lcd(lx, vy, lw, vh);
  var mid = vy + vh / 2, pts = []; hline(lx + 10, lx + lw - 10, mid, V3C.amber, 0.18);
  for (var i2 = 0; i2 <= 160; i2++) pts.push([lx + 12 + (lw - 34) * i2 / 160, mid - (vh / 2 - 14) * lfoShape(sh, (i2 / 160 * 2) % 1)]);
  v3path(pts); glowOn(V3C.amber, 2.8, 0.85); rgba(V3C.amber, 1); g.set_line_width(1.8); g.set_line_join('round'); g.stroke(); glowOff();
  var lph = v3lfoPhase(); if (lph !== null) { [0, 1].forEach(function (cy2) { var fx = (lph + cy2) / 2; v3circle(lx + 12 + (lw - 34) * fx, mid - (vh / 2 - 14) * lfoShape(sh, lph), cy2 ? 2.6 : 4); glowOn(V3C.cyan, 4, 0.9); rgba(V3C.cyan, cy2 ? 0.45 : 1); g.fill(); glowOff(); }); dirty = true; }
  text(fmt('lfor', vals.lfor).toUpperCase(), lx + lw - 12, vy + 18, F3NM, 12, V3C.amber, 0.7, 1, 0);
  [['lfor', 'RATE'], ['lfod', 'DELAY'], ['mwl', 'WHEEL › LFO']].forEach(function (q, i) { v3knob(q[0], lx + 57 + i * 115, T0 + 270, 26, q[1], T0 + 318); });
  text('PHASE', lx, T0 + 383, F3B, 11, V3C.dim, 1, 0, 1.2);
  v3seg('sw:lfos', 'lfos', lx + 60, T0 + 362, lw - 60, 30, ['FREE', 'KEY RESTART'], 6);
}

// ---- PLAY: the voices on the screen; how they play, pitch, output and the scan on the deck -------------------------------------------
function v3PlayScreen() {
  var x = V3X, y = V3Y, w = V3W, poly = Math.round(vals.vmode) === 1, nv = poly ? Math.round(vals.pvoices) : 1, t = Math.round(vals.tab), act = 0, v;
  for (v = 0; v < Q.VOICES; v++) if (vlevel(eng.v[v]) > 0.003) act++;
  v3ScreenHead('VOICES', poly ? 'POLY · ' + nv + ' VOICES' : 'MONO · ' + (vals.legato > 0.5 ? 'LEGATO' : 'EVERY KEY ATTACKS'));
  if (V3A.headA > 0.01) { glowOn(act ? V3C.cyan : V3C.amber, 3, 0.8); var aw = text(act + ' / ' + nv, x + w - 100, y + 36, F3N, 20, act ? V3C.cyan : V3C.amber, V3A.headA, 1, 0); glowOff(); text('SOUNDING', x + w - 22, y + 35, F3B, 11, act ? V3C.cyan : V3C.amber, 0.6 * V3A.headA, 1, 1.2); }
  var gx = x + 22, gy = y + 52, gw = w - 44, gh = 186;
  if (poly) {
    var cols = 4, gap = 12, cw = (gw - gap * 3) / cols, ch = (gh - gap) / 2, ord = [];
    for (v = 0; v < Q.VOICES; v++) if (vlevel(eng.v[v]) > 0.003) ord.push(v); for (v = 0; v < Q.VOICES; v++) if (ord.indexOf(v) < 0) ord.push(v);   // the sounding voices first
    for (var i = 0; i < Q.VOICES; i++) { var vv = ord[i]; v3scope(vv, gx + (i % cols) * (cw + gap), gy + Math.floor(i / cols) * (ch + gap), cw, ch, t, vv >= nv); }
  } else {
    var bw = gw * 0.64; v3scope(0, gx, gy, bw, gh, t, false);
    var sx = gx + bw + 28, rows = [['KEYS', vals.legato > 0.5 ? 'LEGATO' : 'RETRIGGER'], ['GLIDE', fmt('glide', vals.glide).toUpperCase()], ['HOLD', vals.hold > 0.5 ? 'ON' : 'OFF'], ['BEND', fmt('bendv', vals.bendv)]];
    rows.forEach(function (r, i2) { var ry = gy + 30 + i2 * 40; text(r[0], sx, ry, F3B, 11, V3C.amber, 0.6, 0, 1.4); text(r[1], sx + 90, ry, F3N, 15, V3C.amber, 1, 0, 0); });
  }
}
/** one voice: the wave it reads (cyan while it sounds), its note, its level, where it reads */
var V3PT = []; for (var pti = 0; pti < 8; pti++) V3PT.push({ p: 0, a: 0, t: 0 });
function v3scope(v, x, y, w, h, t, over) {
  var e = eng.v[v], on = !over && vlevel(e) > 0.003, tr = V3PT[v], tn = now(), dt0 = Math.min(0.1, Math.max(0, (tn - (tr.t || tn)) / 1000)); tr.t = tn;
  if (on) { var mvd = Math.abs(e.wo - tr.p); if (mvd > 40) tr.p = e.wo; tr.a = Math.min(0.5, mvd * 0.25); tr.p += (e.wo - tr.p) * (1 - Math.exp(-dt0 * (V3MQ.matches ? 60 : 5))); } else tr.a *= Math.exp(-dt0 * 6);
  rr(x + 0.5, y + 0.5, w - 1, h - 1, 3); rgba(on ? V3C.cyan : V3C.amber, on ? 0.55 : 0.14); g.set_line_width(1); g.stroke();
  text('VOICE ' + (v + 1), x + 10, y + 17, F3B, 11, V3C.amber, over ? 0.25 : 0.6, 0, 1.2);
  if (over) { text('OFF', x + w - 10, y + 17, F3B, 11, V3C.amber, 0.25, 1, 1.2); return; }
  var wv = waveOf(t, on ? e.wo : shown.oscw), mid = y + h / 2 + 4, amp = h / 2 - 22, pts = [];
  if (tr.a > 0.01) { var gw = waveOf(t, tr.p), gp = []; for (var gi2 = 0; gi2 < 128; gi2 += 2) gp.push([x + 10 + (w - 20) * gi2 / 126, mid - amp * gw[gi2]]); v3path(gp); rgba(mix(V3C.cyan, V3C.amber, 0.35), tr.a); g.set_line_width(1.2); g.stroke(); dirty = true; }
  for (var i = 0; i < 128; i += 2) pts.push([x + 10 + (w - 20) * i / 126, mid - amp * wv[i]]);
  v3path(pts); if (on) glowOn(V3C.cyan, 4, 0.8); rgba(on ? V3C.cyan : V3C.amber, on ? 1 : 0.18); g.set_line_width(on ? 1.8 : 1.2); g.set_line_join('round'); g.stroke(); glowOff();
  if (!on) { text('IDLE', x + w - 10, y + 17, F3B, 11, V3C.amber, 0.35, 1, 1.2); return; }
  dirty = true;
  text(noteName(69 + 12 * Math.log(Math.max(e.hz, 1) / 440) / Math.LN2), x + w - 10, y + 18, F3N, 14, V3C.cyan, 1, 1, 0);
  fillBox(x + 10, y + h - 9, (w - 80) * clamp01(e.g), 3, 1, V3C.cyan, 1);
  text('WAVE ' + posFmt(e.wo), x + w - 10, y + h - 6, F3NM, 11, V3C.cyan, 0.8, 1, 0);
}
function v3PlayDeck() {
  var T0 = V3TOP, poly = Math.round(vals.vmode) === 1, nv = poly ? Math.round(vals.pvoices) : 1;
  // VOICES: mono or poly, hold, legato (mono), how many voices (poly), and which are sounding
  v3title(24, 500, T0 + 12, 'VOICES');
  v3seg('sw:vmode', 'vmode', 24, T0 + 34, 200, 32, ['MONO', 'POLY'], 6);
  v3btn('sw:hold', 232, T0 + 34, 110, 32, 'HOLD', vals.hold > 0.5, { kind: 'toggle', extra: 'hold' });
  if (poly) { R.push({ id: 'legato:off', kind: 'info', x: 350, y: T0 + 34, w: 150, h: 32 }); g.save(); if (g.set_alpha) g.set_alpha(0.4); v3btn('legato:dim', 350, T0 + 34, 150, 32, 'LEGATO', false, { region: false, group: 'legato:off' }); g.restore(); }
  else v3btn('sw:legato', 350, T0 + 34, 150, 32, 'LEGATO', vals.legato > 0.5, { kind: 'toggle', extra: 'legato' });
  if (poly) v3knob('pvoices', 90, T0 + 134, 32, 'POLYPHONY', T0 + 190);
  else { R.push({ id: 'poly:off', kind: 'info', x: 50, y: T0 + 90, w: 80, h: 120 }); g.save(); if (g.set_alpha) g.set_alpha(0.4); g.new_path(); g.arc(90, T0 + 134, 35.5, A0, A0 + SWEEP); rgba(V3C.track, 1); g.set_line_width(3); g.set_line_cap('round'); g.stroke(); v3circle(90, T0 + 134, 32); rgba(V3C.cap, 1); g.fill(); g.restore(); text('POLYPHONY', 90, T0 + 190, F3S, 11, V3C.label, 0.45, 0.5, 0.9); text('MONO', 90, T0 + 208, F3N, 14, V3C.value, 0.45, 0.5, 0); }
  text('IN USE', 200, T0 + 112, F3B, 11, V3C.dim, 1, 0, 1.2);
  for (var v = 0; v < Q.VOICES; v++) {
    var lx = 210 + v * 36, ly = T0 + 136, sounding = vlevel(eng.v[v]) > 0.003, out = v >= nv;
    var lv0 = clamp01(vlevel(eng.v[v]) * 1.6); v3circle(lx, ly, 5); rgba(V3C.ledOff, out ? 0.35 : 1); g.fill();
    if (sounding && !out) { glowOn(V3C.ledOn, 3 + 6 * lv0, 0.9); v3circle(lx, ly, 5); rgba(V3C.ledOn, 0.35 + 0.65 * lv0); g.fill(); glowOff(); }
    text('' + (v + 1), lx, ly + 22, F3N, 12, V3C.dim, out ? 0.4 : 1, 0.5, 0); if (sounding) dirty = true;
  }

  // PITCH: glide, bend range, tune
  v3title(530, 790, T0 + 12, 'PITCH');
  v3knob('glide', 586, T0 + 100, 32, 'GLIDE', T0 + 158); v3knob('bendv', 718, T0 + 72, 19, 'BEND RANGE', T0 + 103); v3knob('tune', 718, T0 + 164, 19, 'TUNE', T0 + 195);

  // OUTPUT: volume and the peak, in LEDs
  v3title(820, 1076, T0 + 12, 'OUTPUT');
  v3knob('vol', 880, T0 + 100, 32, 'VOLUME', T0 + 158);
  var mx = 968, my = T0 + 34, mh = 174; v3lcd(mx, my, 40, mh);
  var db = outLvl > 1e-5 ? 20 * Math.log(outLvl) / Math.LN10 : -99, lit = Math.round(clamp01((db + 48) / 48) * 16), clip = now() - clipAt < 2000;
  for (var s = 0; s < 16; s++) { var on = s < lit || (s === 15 && clip), col = s >= 15 ? V3C.red : s >= 11 ? V3C.amber : mix(V3C.amber, BLACK, 0.3), sy = my + mh - 8 - (s + 1) * 10.3; if (on) glowOn(col, 3, 0.6); fillBox(mx + 8, sy, 24, 7, 1, on ? col : V3C.meterOff, 1); glowOff(); }
  [[0, '0'], [-12, '−12'], [-24, '−24'], [-48, '−48']].forEach(function (q) { text(q[1], mx + 48, my + mh - 8 - ((q[0] + 48) / 48) * 16 * 9.9 + 6, F3NM, 11, V3C.dim, 1, 0, 0); });
  if (outLvl > 0.001) dirty = true;
  // SCAN: the 128 positions — the base, the sub, every voice; drag to set WAVE
  var EY = V3EY;
  v3title(24, 1076, EY + 6, 'SCAN', 'THE 128 POSITIONS');
  var sx = 24, sy = EY + 20, sw = 1052, sh = 104, up = vals.upper > 0.5, rx = sx + 22, ry = sy + 42, rw = sw - 44, cw = rw / 128;
  var wrap = function (p) { return up ? ((p % 128) + 128) % 128 : Math.max(0, Math.min(63, p)); };
  v3lcd(sx, sy, sw, sh);
  R.push({ id: 'rail', kind: 'rail', x: rx - 4, y: ry - 14, w: rw + 8, h: 40 });
  fillBox(rx, ry, 60 * cw - 2, 12, 2, V3C.amber, 0.24); fillBox(rx + 60 * cw, ry, 4 * cw - 2, 12, 1, hx('#c9ced2'), 0.35); fillBox(rx + 64 * cw, ry, 64 * cw, 12, 2, V3C.amber, up ? 0.1 : 0.03);
  for (var q = 0; q <= 128; q += 16) vline(rx + q * cw, ry + 16, ry + 21, V3C.amber, 0.3);
  var sm = Math.round(vals.subm); if (sm > 0) { var bs = wrap(sm === 1 ? vals.oscw + vals.subw : vals.subw); fillBox(rx + bs * cw - 1, ry + 6, Math.max(3, cw), 10, 1, V3C.cream, 0.8); }
  var lv = leadVoice();
  for (v = 0; v < Q.VOICES; v++) { var e = eng.v[v]; if (vlevel(e) < 0.003) continue; fillBox(rx + wrap(e.wo) * cw, ry - 4, 2.5, 20, 1, V3C.cyan, Math.min(1, vlevel(e) * 3)); dirty = true; }
  glowOn(V3C.amber, 5, 0.9); fillBox(rx + wrap(shown.oscw) * cw - 1.5, ry - 8, 4, 28, 1, V3C.amber, 1); glowOff();
  text('LOWER 0–59', rx, ry + 40, F3S, 11, V3C.amberText, 1, 0, 0.6); text('BASIC 60–63', rx + 62 * cw, ry + 40, F3S, 11, V3C.amberText, 1, 0.5, 0.6);
  text(up ? 'UPPER 64–127 · RING' : 'UPPER OFF', rx + 96 * cw, ry + 40, F3S, 11, V3C.amberText, up ? 1 : 0.5, 0.5, 0.6);
  var rd = 'BASE ' + pad3(Math.round(vals.oscw)) + (lv >= 0 ? '  ·  NOW ' + posFmt(eng.v[lv].wo) : '') + (sm > 0 ? '  ·  SUB ' + posFmt(lv >= 0 ? eng.v[lv].ws : (sm === 1 ? vals.oscw + vals.subw : vals.subw)) : '');
  text(rd, sx + sw - 16, sy + 22, F3NM, 13, V3C.amber, 0.85, 1, 0);
}
