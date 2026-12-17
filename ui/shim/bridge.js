// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The Max objects a v8ui face talks to, rebuilt over iPlug2's WebView messages:
//   PATCHER.getnamed('g_cutoff' | 's4_gate').message(type, v)  → host parameter edit (begin / value / end gesture)
//   MaxobjListener                                             ← host values (SPVFD), also echoes of our own edits
//   Buffer('m…')                                               ← the engine's meter + scope (SAMFD tag 1, float32; [10] host tempo)
//   outlet / Task / Dict / LiveAPI / File / post               → plugin stand-ins
/* global STS_PARAMS, IPlugSendMsg */
(function () {
  const MSG_METER = 1, MSG_JSON = 2;
  const byName = {}, byIdx = [];
  STS_PARAMS.forEach((p, idx) => { const o = { name: p.name, idx, min: p.min, max: p.max, step: p.step, value: p.init, listeners: [] }; byName[p.name] = o; byIdx[idx] = o; });
  const norm = (o, v) => (o.max > o.min ? (v - o.min) / (o.max - o.min) : 0);
  // iPlug sends normalized values with 6 decimals: snap back onto the parameter's step (whole indices for enums)
  const snap = (o, v) => { const k = Math.round(v / o.step); return o.step === 1 ? k : Math.round(k * o.step * 1e6) / 1e6; };
  const denorm = (o, n) => snap(o, o.min + n * (o.max - o.min));
  const send = (m) => { if (typeof IPlugSendMsg === 'function') IPlugSendMsg(m); };
  const gestures = new Set();

  function setValue(o, v, fromHost) {
    if (o.value === v) return;
    o.value = v;
    for (const cb of o.listeners) cb({ value: v });
    if (!fromHost) {
      if (!gestures.has(o.idx)) { gestures.add(o.idx); send({ msg: 'BPCFUI', paramIdx: o.idx }); }
      send({ msg: 'SPVFUI', paramIdx: o.idx, value: norm(o, v) });
      if (!window.STS_MOUSE_DOWN) endGestures();   // a click, not a drag: one complete gesture
    }
  }
  function endGestures() { for (const i of gestures) send({ msg: 'EPCFUI', paramIdx: i }); gestures.clear(); }

  function maxObj(o) {
    return { __o: o, getvalueof: () => o.value, message: (type, v) => setValue(o, Math.max(o.min, Math.min(o.max, Number(v))), false) };
  }
  window.PATCHER_STUB = { getnamed: (n) => (byName[n] ? maxObj(byName[n]) : null), filepath: '' };
  window.MaxobjListener = function (obj, cb) { obj.__o.listeners.push(cb); };

  // the engine's view, laid out like the M4L meter buffer (indices from A)
  const meter = new Float64Array(1024), pat = new Float64Array(4096), vtab = new Float64Array(64);   // vtab: STS-J8's voice table (the plugin's C++ brain owns the real one)
  window.Buffer = function (name) { this.d = name === 'm' ? meter : name === 'v' ? vtab : pat; };
  window.Buffer.prototype.peek = function (ch, i, n) { return n === undefined || n === 1 ? this.d[i] : Array.from(this.d.subarray(i, i + n)); };
  window.Buffer.prototype.poke = function (ch, i, v) { (Array.isArray(v) ? v : [v]).forEach((x, k) => { this.d[i + k] = x; }); };
  function onMeter(f) {   // [fc, amp, meg, acap, pitch, acc, gate, fs, ntrig, step, -, -, scope × 512]
    if (window.STS_METER_RAW) {   // STS-MINI / STS-808: the gen~ meter buffer as it is, [31] = host tempo (MINI: then the arpeggio, length + notes)
      const ml = window.STS_METER_LEN || 544, len = Math.min(ml, f.length);   // STS-808: 512, no arpeggio · STS-SQ80: 576 + the arpeggio
      for (let i = 0; i < len; i++) meter[i] = f[i];
      window.STS_HOST_TEMPO = f[window.STS_TEMPO_AT || 31];
      if (f.length > ml) { const n = Math.max(0, Math.min(120, Math.round(f[ml] || 0))); window.STS_ARP = Array.from(f.slice(ml + 1, ml + 1 + n)); }
      return;
    }
    const A = window.A;
    meter[A.M_FC] = f[0]; meter[A.M_AMP] = f[1]; meter[A.M_MEG] = f[2]; meter[A.M_ACAP] = f[3]; meter[A.M_PITCH] = f[4];
    meter[A.M_ACC] = f[5]; meter[A.M_GATE] = f[6]; meter[A.M_FS] = f[7]; meter[A.M_NTRIG] = f[8]; meter[A.METER_STEP] = f[9];
    for (let i = 0; i < A.SCOPE_LEN; i++) meter[A.SCOPE + i] = f[12 + i];
    meter[A.M_SCPOS] = A.SCOPE_LEN - 1;
    window.STS_HOST_TEMPO = f[10];   // the host's tempo (0 = unknown)
  }

  window.Task = function (fn) { this.fn = fn; this.interval = 40; this.id = 0; };
  window.Task.prototype.repeat = function () { clearInterval(this.id); this.id = setInterval(this.fn, this.interval); };
  window.Task.prototype.cancel = function () { clearInterval(this.id); };
  window.post = (...a) => console.log(...a);
  window.LiveAPI = function () { throw new Error('no Live API in the plugin'); };
  window.File = function () { throw new Error('no Max File in the plugin'); };
  window.Dict = function () { this.o = {}; };
  window.Dict.prototype.parse = function (t) { this.o = JSON.parse(t); };
  window.Dict.prototype.stringify = function () { return JSON.stringify(this.o); };
    // files live in the host (C++): the face keeps the texts it has been given, reads them synchronously and sends writes on
  window.STS_FILES = {};
  window.Dict.prototype.import_json = function (path) { const t = STS_FILES['' + path]; if (t === undefined) throw new Error('no file ' + path); this.o = JSON.parse(t); };
  window.Dict.prototype.export_json = function (path) { const t = JSON.stringify(this.o, null, 1); STS_FILES['' + path] = t; request({ t: 'writeFile', path: '' + path, text: t }, (m) => { if (!m.ok && window.STS_BRIDGE.onWriteFail) STS_BRIDGE.onWriteFail(path); }); };
  const outletHandlers = {};
  window.outlet = function (n, ...a) { if (outletHandlers[n]) outletHandlers[n](...a); };   // outlet 0 (gen~ messages) is not needed: params drive the engine

  // ---- iPlug → face ----
  const b64bytes = (s) => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; };
  window.SPVFD = (idx, n) => { const o = byIdx[idx]; if (o) setValue(o, denorm(o, n), true); };
  window.SCVFD = () => {}; window.SCMFD = () => {}; window.SMMFD = () => {}; window.SSMFD = () => {};
  const jsonHandlers = {};
  window.SAMFD = (tag, size, data) => {
    if (!data) return;
    const b = b64bytes(data);
    if (tag === MSG_METER) onMeter(new Float32Array(b.buffer, 0, b.length >> 2));
    else { try { const m = JSON.parse(new TextDecoder().decode(b)); const h = jsonHandlers[m.t || m.id]; if (h) h(m); } catch (e) { console.log('bad message', e); } }
  };
  // a request the host answers by id (file writes, dialogs)
  let nextId = 1; const pending = {};
  function request(obj, cb) { const id = nextId++; pending[id] = cb; sendJson(Object.assign({ id }, obj)); }
  const answer = (m) => { const cb = pending[m.id]; delete pending[m.id]; if (cb) cb(m); };
  jsonHandlers.file = answer; jsonHandlers.dialog = answer;
  function sendJson(obj) { const u = new TextEncoder().encode(JSON.stringify(obj)); let s = ''; for (const x of u) s += String.fromCharCode(x); send({ msg: 'SAMFUI', msgTag: MSG_JSON, ctrlTag: -1, data: btoa(s) }); }

  window.STS_BRIDGE = { endGestures, sendJson, request, onJson: (t, h) => { jsonHandlers[t] = h; }, onOutlet: (n, h) => { outletHandlers[n] = h; }, byName, meter };
  window.addEventListener('mousedown', () => { window.STS_MOUSE_DOWN = true; }, true);
  window.addEventListener('mouseup', () => { window.STS_MOUSE_DOWN = false; });
  // the keys the page passes to the host (its computer MIDI keyboard) come up when the page loses focus
  window.addEventListener('blur', () => sendJson({ t: 'keysUp' }));
})();
