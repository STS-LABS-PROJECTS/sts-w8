// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// STS-W8 plugin face, v3. A dark
// case on top — the header, the screen, the page keys and the five Quick Controls — over a light, silkscreened deck
// with the SOUND page's modules. The screen's picture is WebGL (ui/src/w8-gl.js, under this canvas, seen through a
// hole this paint leaves); its words, the rail, the voice tag and the overlays that follow the touch are drawn here.
// Motion: GSAP tweens on small state objects (each repaints while it runs). ui/build.mjs appends this file after
// w8-pro.js, inside the same closure.
// Every name here starts with v3 / V3 — the closure is shared with the device's code.

var V3PAGES = [['SOUND', 0], ['MOD', 2], ['PLAY', 3]], V3E3D = ['OSC', 'SUB', 'BOTH', 'S.WAVE'];   // ENV 3's destinations, short for its display
var V3QCLAB = { oscw: 'WAVE', e1w: 'ENV 1 › WAVE', osclv: 'OSC LEVEL', subw: 'SUB WAVE', subdet: 'SUB DETUNE', sublv: 'SUB LEVEL', cut: 'CUTOFF', res: 'EMPHASIS', e1f: 'ENV 1 › FILTER', rcomp: 'COMP',
  a1: 'ENV 1 ATTACK', d1: 'ENV 1 DECAY', a2: 'AMP ATTACK', d2: 'AMP DECAY', s2: 'AMP SUSTAIN', r2: 'AMP RELEASE', e3a: 'ENV 3 AMOUNT', lfor: 'LFO RATE', glide: 'GLIDE', vol: 'VOLUME', tune: 'TUNE' };

function v3ProductTouchKind(k) {   // W8: which overlay a parameter brings
  if (/^m_/.test(k)) return 'route'; if (k === 'lfor' || k === 'lfod' || k === 'mwl' || k === 'lfow' || k === 'lfos') return 'lfo';
  if (k === 'oscw') return 'wave'; if (k === 'e1w') return 'range'; if (k === 'subw' || k === 'subdet' || k === 'sublv') return 'sub';
  if (k === 'cut' || k === 'res' || k === 'e1f' || k === 'rcomp') return 'filter';
  var m = /^[adsr]([123])$/.exec(k); if (m) return 'env' + m[1]; if (k === 'e3a') return 'env3';
  return 'readout';
}
/** W8: WAVE as a position (000–127); the chips for the sub and ENV 1's reach */
function v3ProductVal(k) { return k === 'oscw' ? pad3(Math.round(vals.oscw)) : null; }
function v3ProductChip(kind, k) {
  var sm = Math.round(vals.subm);
  if (kind === 'sub') return sm === 0 ? 'SUB OFF' : 'SUB · ' + (sm === 1 ? 'OFFSET +' : 'WAVE ') + Math.round(vals.subw) + ' · ' + fmt('subdet', vals.subdet) + ' · ' + fmt('sublv', vals.sublv);
  return 'ENV 1 › WAVE ' + fmt('e1w', vals.e1w) + ' · REACHES ' + pad3(Math.round(Math.max(0, Math.min(127, vals.oscw + KW.WAVES * vals.e1w / 100))));
}
/** the screen follows the touch: the overlay for this parameter comes in, the picture dims under it */
/** a wave as a short polyline (for the small displays) */
function v3wave(x, y, w, h, tab, pos) {
  var wv = waveOf(tab, pos), pts = []; for (var i = 0; i < 128; i += 2) pts.push([x + w * i / 126, y + h / 2 - (h / 2 - 3) * wv[i]]);
  v3path(pts); glowOn(V3C.amber, 2.8, 0.8); rgba(V3C.amber, 1); g.set_line_width(1.4); g.set_line_join('round'); g.stroke(); glowOff();
}
/** the filter's response (dB) at frequency f — the 24 dB (4-pole) or 12 dB (2-pole) lowpass with its emphasis */
function v3filtDb(f, cut, res, slope) {
  var fc = KW.CUT0 * Math.pow(2, KW.CUTOCT * cut / 100), w = f / fc, n = slope ? 2 : 4, kk = (res / 100) * (slope ? 1.85 : 3.7), re = 1, im = 0;
  for (var i = 0; i < n; i++) { var r2 = re - im * w, i2 = re * w + im; re = r2; im = i2; }
  re += kk; return 20 * Math.log((1 + kk) / Math.max(1e-6, Math.sqrt(re * re + im * im))) / Math.LN10;
}
function v3cutHz(c) { return KW.CUT0 * Math.pow(2, KW.CUTOCT * c / 100); }

function v3Screen() {
  var x = V3X, y = V3Y, w = V3W, h = V3H, t = Math.round(vals.tab), empty = t === 32 && !userTab, gl = typeof W8GL !== 'undefined' && W8GL.ok && !empty, up = vals.upper > 0.5;
  if (gl) g.clear_rect(x, y, w, V3GH); else if (!empty) v3Flat(t);
  // the words sit on a soft shade at the top and the right, so the picture never makes them hard to read
  if (!empty) { g.rectangle(x, y, w, 58); vgrad(y, y + 58, [[0, BLACK, 0.62], [1, BLACK, 0]]); g.fill(); g.rectangle(x + w - 230, y, 230, V3GH); hgrad(x + w - 230, x + w, [[0, BLACK, 0], [0.55, BLACK, 0.5], [1, BLACK, 0.6]]); g.fill(); }
  R.push({ id: 'scr', kind: 'scrub', x: x, y: y, w: w, h: V3GH });
  var wrap = function (p) { return up ? ((p % 128) + 128) % 128 : Math.max(0, Math.min(63, p)); };
  var on = []; for (var v = 0; v < Q.VOICES; v++) if (vlevel(eng.v[v]) > 0.003) on.push(eng.v[v]);
  // the table's name and family · POSITION · the voices playing (they make way for a big overlay)
  if (V3A.headA > 0.01) {
    g.save(); if (g.set_alpha) g.set_alpha(V3A.headA);
    var nm = (spec.tab.e[t] || '').toUpperCase(); glowOn(V3C.amber, 8, 0.9); var nw = text(nm, x + 22, y + 34, F3B, 24, V3C.amber, 1, 0, 2); glowOff();
    if (famOf(t) !== nm) text(famOf(t), x + 22 + nw + 14, y + 33, F3S, 11, V3C.amber, 0.55, 0, 1.2);
    text('POSITION', x + w - 22, y + 30, F3B, 11, V3C.amber, 0.6, 1, 1.4);
    glowOn(V3C.amber, 8, 0.9); text(pad3(Math.round(wrap(shown.oscw))), x + w - 68, y + 70, F3N, 40, V3C.amber, 1, 1, 0); glowOff();
    text('/127', x + w - 22, y + 70, F3NM, 16, V3C.amber, 0.55, 1, 0);
    if (on.length) {
      text('VOICES', x + w - 22, y + 94, F3B, 11, V3C.cyan, 0.7, 1, 1.4);
      var list = on.slice(0, 5).map(function (e) { return pad3(Math.round(wrap(e.wo))); }).join(' · ') + (on.length > 5 ? ' …' : '');
      glowOn(V3C.cyan, 2.8, 0.8); text(list, x + w - 22, y + 112, F3NM, 14, V3C.cyan, 1, 1, 0); glowOff(); dirty = true;
    }
    g.restore();
  }
  // the views: SCULPT · WAVE · SPECTRUM, the chosen one underlined (the line glides to it)
  if (V3A.tabsA > 0.01) {
    g.save(); if (g.set_alpha) g.set_alpha(V3A.tabsA);
    var tx0 = x + 432 + wtView * 100; if (V3A.tabX < 0) V3A.tabX = tx0; if (v3lastView !== wtView) { v3lastView = wtView; v3to(V3A, { tabX: tx0, duration: v3dur(0.35), ease: 'power3.out' }); }
    WT_VIEWS.forEach(function (lbl, i) {
      var cx = x + 432 + i * 100, id = 'wtv:' + i, hv = v3hov(id); R.push({ id: id, kind: 'wtv', n: i, x: cx - 46, y: y + 14, w: 92, h: 34 });
      text(lbl, cx, y + 33, F3B, 12, V3C.amber, i === wtView ? 1 : 0.4 + 0.35 * hv, 0.5, 1.6);
    });
    glowOn(V3C.amber, 2.8, 0.9); fillBox(V3A.tabX - 30, y + 40, 60, 2, 1, V3C.amber, 1); glowOff();
    g.restore();
  }
  // the rail: 0–127 laid flat — lower, the basic waves, upper (dim when UPPER is off); the base, the voices, ENV 1's reach
  var rx = x + 22, ry = y + 214, rw = w - 44, cw = rw / 128;
  R.push({ id: 'rail', kind: 'rail', x: rx - 4, y: ry - 12, w: rw + 8, h: 32 });
  fillBox(rx, ry, 60 * cw - 2, 8, 2, V3C.amber, 0.24); fillBox(rx + 60 * cw, ry, 4 * cw - 2, 8, 1, hx('#c9ced2'), 0.35); fillBox(rx + 64 * cw, ry, 64 * cw, 8, 2, V3C.amber, up ? 0.1 : 0.03);
  if (V3A.rangeVis > 0.01) { var reach = vals.oscw + KW.WAVES * vals.e1w / 100, ra = Math.max(0, Math.min(vals.oscw, reach)), rb = Math.min(128, Math.max(vals.oscw, reach)); fillBox(rx + ra * cw, ry - 4, Math.max(2, (rb - ra) * cw), 16, 2, V3C.cyan, 0.22 * V3A.rangeVis); }
  var sm = Math.round(vals.subm); if (sm > 0) { var bs = wrap(sm === 1 ? vals.oscw + vals.subw : vals.subw); fillBox(rx + bs * cw - 1, ry + 4, Math.max(3, cw), 8, 1, V3C.cream, 0.8); }
  on.forEach(function (e) { fillBox(rx + wrap(e.wo) * cw, ry - 3, 2.5, 14, 1, V3C.cyan, Math.min(1, vlevel(e) * 3)); });
  glowOn(V3C.amber, 5, 0.9); fillBox(rx + wrap(shown.oscw) * cw - 1.5, ry - 6, 4, 20, 1, V3C.amber, 1); glowOff();
  text('LOWER 0–59', rx, ry + 24, F3S, 11, V3C.amberText, 1, 0, 0.6); text('BASIC 60–63', rx + 62 * cw, ry + 24, F3S, 11, V3C.amberText, 1, 0.5, 0.6);
  text(up ? 'UPPER 64–127 · RING' : 'UPPER OFF', rx + 96 * cw, ry + 24, F3S, 11, V3C.amberText, up ? 1 : 0.5, 0.5, 0.6);
  // the lead voice's tag, on its own wave in 3D
  var tg = gl ? W8GL.tag : null;
  if (tg && wtView !== 2 && V3A.dim < 0.5) {
    var tA = Math.min(1, tg.lvl * 3) * (1 - V3A.dim), ty = Math.max(y + 64, tg.y - 30);
    vline(tg.x, ty + 11, tg.y - 5, V3C.cyan, 0.6 * tA); fillBox(tg.x - 38, ty - 11, 76, 22, 3, BLACK, tA); rr(tg.x - 37.5, ty - 10.5, 75, 21, 3); rgba(V3C.cyan, tA); g.set_line_width(1); g.stroke();
    text(pad3(Math.round(wrap(tg.pos))) + ' / 127', tg.x, ty + 4.5, F3NM, 13, V3C.cyan, tA, 0.5, 0);
    glowOn(V3C.cyan, 3, 0.9); v3circle(tg.x, tg.y, 4); rgba(V3C.cyan, tA); g.fill(); glowOff(); dirty = true;
  }
  if (empty) {   // an empty state: what it is, the one action
    text('YOUR TABLE IS EMPTY', x + w / 2, y + 82, F3B, 18, V3C.amber, 1, 0.5, 2);
    text('A WAV of single cycles becomes the USER table', x + w / 2, y + 108, F3S, 13, V3C.amberText, 1, 0.5, 0.4);
    v3btn('b:wav', x + w / 2 - 60, y + 124, 120, 30, 'LOAD WAV', false, { noLed: true });
  }
}
/** no WebGL: the same sculpture, flat (the frames after the base step back), and the wave or its spectrum */
function v3Flat(t) {
  var x0 = V3X + 40, y0 = V3Y + 150, w = 470, amp = 40, n = 36, b = shown.oscw, up = vals.upper > 0.5, j, i;
  var at = function (p) { return up ? ((p % 128) + 128) % 128 : Math.min(63, p); };
  if (wtView === 1) { var wv = waveOf(t, b), pts = []; for (i = 0; i < 128; i++) pts.push([V3X + 120 + 760 * i / 127, V3Y + 110 - 70 * wv[i]]); v3path(pts); glowOn(V3C.amber, 6, 0.8); rgba(V3C.amber, 1); g.set_line_width(2.4); g.stroke(); glowOff(); return; }
  if (wtView === 2) { var sv = waveOf(t, b), mx = 1e-9, mg = [], k; for (k = 1; k <= 63; k++) { var re = 0, im = 0; for (i = 0; i < 128; i++) { var a = 2 * Math.PI * k * i / 128; re += sv[i] * Math.cos(a); im += sv[i] * Math.sin(a); } var m = Math.sqrt(re * re + im * im); mg.push(m); mx = Math.max(mx, m); }
    for (k = 0; k < 63; k++) { var hh = clamp01((20 * Math.log(Math.max(mg[k] / mx, 1e-4)) / Math.LN10 + 60) / 60) * 130; fillBox(V3X + 120 + k * 12.5, V3Y + 186 - hh, 7, hh, 1, V3C.amber, 0.85); } return; }
  for (j = n; j >= 0; j--) {
    var pts2 = [], p = at(Math.round(b) + j); for (i = 0; i < 128; i += 2) pts2.push([x0 + j * 6.6 + w * i / 126, y0 - j * 2.1 - amp * ROMRAW[(t * 128 + p) * 128 + i]]);
    v3path(pts2); g.line_to(pts2[63][0], y0 + amp); g.line_to(pts2[0][0], y0 + amp); g.close_path(); rgba(BLACK, 1); g.fill();
    v3path(pts2); if (!j) glowOn(V3C.amber, 6, 0.8); rgba(V3C.amber, j ? 0.1 + 0.5 * (1 - j / n) : 1); g.set_line_width(j ? 0.9 : 2.6); g.stroke(); glowOff();
  }
}
/** the W8's overlays: the filter's response, an envelope, the LFO (H: the kit's frame — head, legend, hotLab, the screen) */
function v3ProductTouch(tc, H) {
  var k = tc.key, kind = tc.kind, x0 = H.x0, y0 = H.y0, w0 = H.w0, val = H.val, head = H.head, legend = H.legend, hotLab = H.hotLab, lv = leadVoice(), x, y, w, h;
  if (kind === 'filter') {
    x = x0 + 70; w = w0 - 140; y = y0 + 62; h = 110;
    var Y = function (dbv) { return y + h * (18 - Math.max(-54, Math.min(18, dbv))) / 72; }, X = function (f) { return x + w * Math.log(f / 20) / Math.log(1000); }, pts = [], i;
    [0, -24, -48].forEach(function (dbv) { hline(x, x + w, Y(dbv), V3C.amber, 0.12); text(dbv + ' dB', x - 8, Y(dbv) + 4, F3NM, 11, V3C.amberText, 1, 1, 0); });
    [100, 1000, 10000].forEach(function (f) { vline(X(f), y, y + h, V3C.amber, 0.08); text(f >= 1000 ? f / 1000 + 'k' : '' + f, X(f), y + h + 16, F3NM, 11, V3C.amberText, 1, 0.5, 0); });
    for (i = 0; i <= 200; i++) { var f = 20 * Math.pow(1000, i / 200); pts.push([X(f), Y(v3filtDb(f, vals.cut, vals.res, Math.round(vals.slope)))]); }
    v3path(pts); g.line_to(x + w, y + h); g.line_to(x, y + h); g.close_path(); vgrad(y, y + h, [[0, V3C.amber, 0.3], [1, V3C.amber, 0]]); g.fill();
    v3path(pts); glowOn(V3C.amber, 6, 0.8); rgba(V3C.amber, 1); g.set_line_width(2.6); g.set_line_join('round'); g.stroke(); glowOff();
    var fc = v3cutHz(vals.cut), xc = X(Math.max(20, Math.min(20000, fc)));
    for (var dy = y; dy < y + h; dy += 7) vline(xc, dy, Math.min(y + h, dy + 3), V3C.amber, 0.5);
    v3circle(xc, Y(v3filtDb(fc, vals.cut, vals.res, Math.round(vals.slope))), 5); rgba(BLACK, 1); g.fill_preserve(); glowOn(V3C.amber, 3, 0.9); rgba(V3C.amber, 1); g.set_line_width(2); g.stroke(); glowOff();
    if (lv >= 0 && eng.v[lv].fc > 0) { var fn = eng.v[lv].fc, xn = X(Math.max(20, Math.min(20000, fn))); v3circle(xn, Y(v3filtDb(fn, vals.cut, vals.res, Math.round(vals.slope))), 4); glowOn(V3C.cyan, 3, 0.9); rgba(V3C.cyan, 1); g.fill(); glowOff(); dirty = true; }
    head('FILTER'); legend([['cut', 'CUT', fmt('cut', vals.cut)], ['res', 'EMPH', fmt('res', vals.res)], ['e1f', 'ENV 1', fmt('e1f', vals.e1f)], ['rcomp', 'COMP', fmt('rcomp', vals.rcomp)], ['slope', 'SLOPE', Math.round(vals.slope) ? '12 dB' : '24 dB']]);
  } else if (/^env/.test(kind)) {
    var n = +kind.slice(3); x = x0 + 70; w = w0 - 140; y = y0 + 68; h = 108;
    var G = envGeom(n, x, w), e = G.e;
    if (n === 3) {
      var mid = y + h / 2, Y3 = function (l) { return mid - (h / 2 - 6) * l; }, py = Y3(vals.e3a / 100);
      hline(x, x + w, mid, V3C.amber, 0.25); text('0', x - 8, mid + 4, F3NM, 11, V3C.amberText, 1, 1, 0); text('+100%', x - 8, y + 10, F3NM, 11, V3C.amberText, 1, 1, 0); text('−100%', x - 8, y + h, F3NM, 11, V3C.amberText, 1, 1, 0);
      v3path([[x, mid], [G.xa, py], [G.xd, mid]]); glowOn(V3C.amber, 6, 0.8); rgba(V3C.amber, 1); g.set_line_width(2.6); g.set_line_join('round'); g.stroke(); glowOff();
      v3path(k === 'd3' ? [[G.xa, py], [G.xd, mid]] : [[x, mid], [G.xa, py]]); glowOn(V3C.cream, 3, 0.8); rgba(V3C.cream, 1); g.set_line_width(3.2); g.set_line_cap('round'); g.stroke(); glowOff();
      v3circle(G.xa, py, 4.2); rgba(BLACK, 1); g.fill_preserve(); rgba(V3C.amber, 1); g.set_line_width(2); g.stroke();
      if (k === 'd3') hotLab(G.xd - 10, mid - 12, val, 1); else hotLab(G.xa - x > 90 ? G.xa - 12 : G.xa + 12, py + (vals.e3a >= 0 ? -12 : 22), val, G.xa - x > 90 ? 1 : 0);
      if (lv >= 0 && eng.v[lv].e3 > 0.003) { v3circle(x + w + 8, Y3(vals.e3a / 100 * clamp01(eng.v[lv].e3)), 3.5); rgba(V3C.cyan, 1); g.fill(); dirty = true; }
      head('ENV 3'); legend([['a3', 'ATTACK', fmt('a3', vals.a3)], ['d3', 'DECAY', fmt('d3', vals.d3)], ['e3a', 'AMOUNT', fmt('e3a', vals.e3a)], ['e3d', 'DEST', V3E3D[Math.round(vals.e3d)] || '']]);
    } else {
      var Ye = function (l) { return y + h - (h - 6) * l - 3; }, sus = e.hold ? 1 : envSus(n, e), st = k.charAt(0), seg = { a: [0, 1], d: [1, 2], s: [2, 3], r: [3, 4] }[st] || [0, 1];
      var EP = [[x, Ye(0)], [G.xa, Ye(1)], [G.xd, Ye(sus)], [G.xk, Ye(sus)], [G.xr, Ye(e.rhold ? sus : 0)]];
      fillBox(G.xd, y, G.xk - G.xd, h, 2, V3C.cyan, 0.07); text('SUSTAIN', (G.xd + G.xk) / 2, y + h - 10, F3B, 11, V3C.cyan, 0.7, 0.5, 1.2);
      v3path(EP); g.line_to(G.xr, y + h); g.line_to(x, y + h); g.close_path(); vgrad(y, y + h, [[0, V3C.amber, 0.32], [1, V3C.amber, 0.02]]); g.fill();
      v3path(EP); glowOn(V3C.amber, 6, 0.8); rgba(V3C.amber, 1); g.set_line_width(2.6); g.set_line_join('round'); g.stroke(); glowOff();
      v3path([EP[seg[0]], EP[seg[1]]]); glowOn(V3C.cream, 3, 0.8); rgba(V3C.cream, 1); g.set_line_width(3.2); g.set_line_cap('round'); g.stroke(); glowOff();
      EP.slice(1).forEach(function (q) { v3circle(q[0], q[1], 4.2); rgba(BLACK, 1); g.fill_preserve(); rgba(V3C.amber, 1); g.set_line_width(2); g.stroke(); });
      var L = st === 'a' ? (G.xa - x > 90 ? [G.xa - 12, Ye(1) - 2, 1] : [G.xa + 12, Ye(1) + 14, 0]) : st === 'd' ? [G.xd + 12, Ye(sus) - 12, 0] : st === 's' ? [(G.xd + G.xk) / 2, Ye(sus) - 12, 0.5] : [G.xr - 12, EP[4][1] - 12, 1];
      hotLab(L[0], L[1], val, L[2]);
      if (lv >= 0) { var lvl = n === 1 ? eng.v[lv].e1 : eng.v[lv].g; if (lvl > 0.003) { v3circle(x + w + 8, Ye(clamp01(lvl)), 3.5); rgba(V3C.cyan, 1); g.fill(); dirty = true; } }
      head('ENV ' + n); legend([['a' + n, 'A', fmt('a' + n, vals['a' + n])], ['d' + n, 'D', fmt('d' + n, vals['d' + n])], ['s' + n, 'S', fmt('s' + n, vals['s' + n])], ['r' + n, 'R', fmt('r' + n, vals['r' + n])]]);
    }
  } else if (kind === 'lfo') { v3LfoTouch(k, head, legend, hotLab);
  } else return false;
  return true;
}
// ---- the deck: WAVETABLE · OSC · SUB · FILTER, then the three envelopes ------------------------------------------------------
function v3Deck() {
  var T0 = V3TOP, t = Math.round(vals.tab), sm = Math.round(vals.subm);
  // WAVETABLE: the table (opens the browser), LOAD WAV, CHARACTER, UPPER
  v3title(24, 258, T0 + 12, 'WAVETABLE');
  var ht = v3hov('t:open'); R.push({ id: 't:open', kind: 'button', x: 24, y: T0 + 30, w: 234, h: 38 });
  v3lcd(24, T0 + 30, 234, 38); if (ht > 0.01 || wtb) { rr(24.5, T0 + 26.5, 233, 37, 3); rgba(V3C.amber, 0.5 * Math.max(ht, wtb ? 1 : 0)); g.set_line_width(1); g.stroke(); }
  glowOn(V3C.amber, 2.8, 0.85); text(fit((spec.tab.e[t] || '').toUpperCase(), 160, F3B, 17, 1.6), 38, T0 + 55, F3B, 17, V3C.amber, 1, 0, 1.6); glowOff();
  text((t + 1) + ' / 33', 246, T0 + 54, F3NM, 12, V3C.amber, 0.6, 1, 0);
  v3btn('b:wav', 24, T0 + 80, 234, 30, 'LOAD WAV', false, { noLed: true });
  text('CHARACTER', 24, T0 + 132, F3B, 11, V3C.dim, 1, 0, 1.2);
  v3seg('sw:chr', 'chr', 24, T0 + 140, 234, 30, ['CLEAN', '8-BIT', 'RAW'], 6);
  v3btn('sw:upper', 24, T0 + 180, 112, 30, 'UPPER', vals.upper > 0.5, { kind: 'toggle', extra: 'upper' });
  var upNow = -1; for (var uv = 0; uv < Q.VOICES; uv++) { var ue = eng.v[uv]; if (vlevel(ue) > 0.003 && wrapPos(ue.wo) >= 64) upNow = Math.max(upNow, wrapPos(ue.wo)); }
  if (vals.upper > 0.5 && upNow >= 0) { text('▸ ' + pad3(Math.round(upNow)), 146, T0 + 200, F3N, 13, hx('#1f8f9a'), 1, 0, 0); dirty = true; }   // a voice reading the upper half, now

  // OSC
  v3title(296, 430, T0 + 12, 'OSC'); v3lcd(442, T0 - 2, 78, 26); v3wave(446, T0 + 1, 70, 20, t, shown.oscw);
  v3knob('oscw', 342, T0 + 92, 32, 'WAVE', T0 + 150); v3knob('e1w', 462, T0 + 70, 19, 'ENV 1 › WAVE', T0 + 101); v3knob('osclv', 462, T0 + 162, 19, 'LEVEL', T0 + 193);

  // SUB
  v3title(558, 676, T0 + 12, 'SUB'); v3lcd(688, T0 - 2, 78, 26); if (sm > 0) v3wave(692, T0 + 1, 70, 20, t, sm === 1 ? shown.oscw + shown.subw : shown.subw); else hline(692, 762, T0 + 11, V3C.amber, 0.35);
  v3seg('sw:subm', 'subm', 558, T0 + 34, 208, 30, ['OFF', 'OFFSET', 'DIRECT'], 6);
  v3knob('subw', 594, T0 + 132, 20, sm === 2 ? 'WAVE' : 'OFFSET', T0 + 170, { dim: !sm }); v3knob('subdet', 662, T0 + 132, 20, 'DETUNE', T0 + 170, { dim: !sm }); v3knob('sublv', 730, T0 + 132, 20, 'LEVEL', T0 + 170, { dim: !sm });

  // FILTER: its response in the small display, the set cutoff amber, where a voice is now cyan
  v3title(802, 974, T0 + 12, 'FILTER'); v3lcd(986, T0 - 2, 90, 26);
  var fx = 990, fy = T0 + 1, fw = 82, fh = 20, fpts = [], slope = Math.round(vals.slope);
  for (var i = 0; i <= 60; i++) { var f = 20 * Math.pow(1000, i / 60), dbv = Math.max(-48, Math.min(18, v3filtDb(f, shown.cut, shown.res, slope))); fpts.push([fx + fw * i / 60, fy + 4 + (fh - 8) * (18 - dbv) / 66]); }
  v3path(fpts); glowOn(V3C.amber, 2.8, 0.8); rgba(V3C.amber, 1); g.set_line_width(1.4); g.stroke(); glowOff();
  var fdot = function (hz0, col) { var xc = fx + fw * Math.log(Math.max(20, Math.min(20000, hz0)) / 20) / Math.log(1000); v3circle(xc, fy + 4 + (fh - 8) * (18 - Math.max(-48, Math.min(18, v3filtDb(hz0, shown.cut, shown.res, slope)))) / 66, 2.6); rgba(col, 1); g.fill(); };
  fdot(v3cutHz(shown.cut), V3C.amber); var lv = leadVoice(); if (lv >= 0 && eng.v[lv].fc > 0) { fdot(eng.v[lv].fc, V3C.cyan); dirty = true; }
  v3knob('cut', 852, T0 + 96, 30, 'CUTOFF', T0 + 152); v3knob('res', 950, T0 + 70, 17, 'EMPHASIS', T0 + 102); v3knob('e1f', 1036, T0 + 70, 17, 'ENV 1 › FILT', T0 + 102); v3knob('rcomp', 950, T0 + 162, 15, 'COMP', T0 + 192);
  v3seg('sw:slope', 'slope', 1000, T0 + 149, 72, 26, ['24', '12'], 4, { noLed: true }); text('SLOPE', 1036, T0 + 192, F3S, 11, V3C.label, 1, 0.5, 0.9);
  // the envelopes: a click on a display opens the editor
  var EY = V3EY;
  [[1, 'ENV 1', 'WAVE + FILTER'], [2, 'ENV 2', 'AMP'], [3, 'ENV 3', 'PITCH']].forEach(function (c, ci) {
    var n = c[0], x = 24 + ci * (V3EW + 24), kw = V3EW / 4;
    v3title(x, x + V3EW - (n === 2 ? 140 : 0), EY + 6, c[1], c[2]);
    if (n === 2) v3seg('sw:vlin', 'vlin', x + V3EW - 132, EY - 8, 132, 22, ['CURVE', 'LINEAR'], 4, { noLed: true });
    var id = 'env:' + n, he = v3hov(id); R.push({ id: id, kind: 'envcard', n: n, x: x, y: EY + 20, w: V3EW, h: 62 });
    v3lcd(x, EY + 20, V3EW, 62); if (he > 0.01) { rr(x + 0.5, EY + 20.5, V3EW - 1, 61, 3); rgba(V3C.amber, 0.5 * he); g.set_line_width(1); g.stroke(); text('EDIT ›', x + V3EW - 10, EY + 34, F3B, 11, V3C.amber, he, 1, 1); }
    v3envLcd(n, x + 12, EY + 27, V3EW - 24, 48);
    var ks = n === 3 ? [['a3', 'ATTACK'], ['d3', 'DECAY'], ['e3a', 'AMOUNT']] : [['a' + n, 'A'], ['d' + n, 'D'], ['s' + n, 'S'], ['r' + n, 'R']];
    ks.forEach(function (q, j) { v3knob(q[0], x + kw * (j + 0.5), EY + 112, 15, q[1], EY + 146); });
    if (n === 3) {   // where ENV 3 goes: ‹ › step it, a click on the name lists them
      v3stepper('e3s', 'e3d', x + kw * 3 + 4, EY + 97, kw - 8, 30, V3E3D, spec.e3d.e);
      text('DEST', x + kw * 3.5, EY + 146, F3S, 11, V3C.label, 1, 0.5, 0.9);
    }
  });
}
/** an envelope in its small display: one honest time axis, the sustain as a band; where a voice is now in cyan */
function v3envLcd(n, x, y, w, h) {
  var G = envGeom(n, x, w), e = G.e, lv = leadVoice();
  if (n === 3) {
    var amt = vals.e3a / 100, mid = y + h / 2, Y3 = function (l) { return mid - (h / 2 - 4) * l; };
    hline(x, x + w, mid, hx('#8a6a2a'), 0.5);
    v3path([[x, Y3(0)], [G.xa, Y3(amt)], [G.xd, Y3(0)]]); g.close_path(); rgba(V3C.amber, 0.14); g.fill();
    v3path([[x, Y3(0)], [G.xa, Y3(amt)], [G.xd, Y3(0)]]); glowOn(V3C.amber, 2.8, 0.8); rgba(V3C.amber, 1); g.set_line_width(1.8); g.set_line_join('round'); g.stroke(); glowOff();
    if (lv >= 0 && eng.v[lv].e3 > 0.003) { v3circle(x + w + 4, Y3(amt * clamp01(eng.v[lv].e3)), 3); glowOn(V3C.cyan, 3, 0.9); rgba(V3C.cyan, 1); g.fill(); glowOff(); dirty = true; }
    return;
  }
  var Y = function (l) { return y + h - (h - 4) * l - 2; }, sus = e.hold ? 1 : envSus(n, e);
  var EP = [[x, Y(0)], [G.xa, Y(1)], [G.xd, Y(sus)], [G.xk, Y(sus)], [G.xr, Y(e.rhold ? sus : 0)]];
  fillBox(G.xd, y + 2, G.xk - G.xd, h - 4, 2, V3C.cyan, 0.09);
  v3path(EP); g.line_to(G.xr, y + h); g.line_to(x, y + h); g.close_path(); vgrad(y, y + h, [[0, V3C.amber, 0.32], [1, V3C.amber, 0.02]]); g.fill();
  v3path(EP); glowOn(V3C.amber, 2.8, 0.8); rgba(V3C.amber, 1); g.set_line_width(1.8); g.set_line_join('round'); g.stroke(); glowOff();
  EP.slice(1).forEach(function (q) { v3circle(q[0], q[1], 2.4); rgba(V3C.lcd, 1); g.fill_preserve(); rgba(V3C.amber, 1); g.set_line_width(1.3); g.stroke(); });
  if (lv >= 0) { var lvl = n === 1 ? eng.v[lv].e1 : eng.v[lv].g; if (lvl > 0.003) { v3circle(x + w + 4, Y(clamp01(lvl)), 3); glowOn(V3C.cyan, 3, 0.9); rgba(V3C.cyan, 1); g.fill(); glowOff(); dirty = true; } }
}

// ---- the page, and what the screen's picture is told ---------------------------------------------------------------------------
function v3SoundPage() { v3Page(v3Screen, v3Deck); }
/** every paint: the picture is shown on SOUND only (and not for an empty USER table), and told the state */
function v3Picture() {
  if (typeof W8GL === 'undefined') return;
  if (!v3glTried && page === 0) { v3glTried = true; try { W8GL.init(STS_SHIM.canvas); } catch (e) { W8GL.ok = false; } }
  if (!W8GL.ok) return;
  var t = Math.round(vals.tab), show = page === 0 && !(t === 32 && !userTab);
  W8GL.setVisible(show); if (!show) return;
  var vs = []; for (var i = 0; i < Q.VOICES; i++) vs.push([eng.v[i].wo, vlevel(eng.v[i])]);
  var sm = Math.round(vals.subm);
  W8GL.update({ rom: ROMRAW, tab: t, base: shown.oscw, chr: Math.round(vals.chr), upper: vals.upper > 0.5 ? 1 : 0, voices: vs, view: wtView,
    subVis: sm > 0 ? V3A.subVis : 0, subPos: sm === 1 ? vals.oscw + vals.subw : vals.subw, dim: V3A.dim });
}