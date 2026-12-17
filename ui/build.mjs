// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// Builds the plugin's interface, web/, from ui/: the instrument's panel code (ui/src/device.js), the plugin layer and
// the instrument's pages (ui/src/*.js, in FACE.files order), the canvas shim and the host bridge (ui/shim/), the fonts
// (ui/fonts/) and the libraries (ui/vendor/). No packages needed: Node.js 18 or newer.
//   node ui/build.mjs          → web/   (CMake runs it before every plugin build)
import { mkdirSync, writeFileSync, copyFileSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = here('../web/');
const HEADER = '// STS-W8 — STS LABS by Stereotape Syndicate\n// Copyright (C) 2026 STS LABS by Stereotape Syndicate\n// SPDX-License-Identifier: GPL-3.0-or-later\n// Built by ui/build.mjs from ui/ — edit the files there, not this one.\n';

/** this instrument's interface: its files, the host messages it adds and the layout of the engine's meter frame */
const FACE = {
  "id": "w8",
  "name": "STS-W8",
  "files": [
    "acid-pro.js",
    "sts-pro.js",
    "w8-pro.js",
    "sts-v3-kit.js",
    "w8-v3.js",
    "w8-v3-pages.js",
    "sts-v3-panels.js"
  ],
  "seq": false,
  "meterLen": 640,
  "tempoAt": 110,
  "accent": "#ffb300",
  "bufs": [
    "m",
    "v"
  ],
  "api": "utab: utab",
  "outlets": "    else if (cmd === 'wav') STS_BRIDGE.request({ t: 'dialog', kind: 'openWav' }, function (m) {\n      if (!m.path) { if (m.error) { ui.say(m.error); STS_SHIM.redraw(); } return; }\n      ui.utab.apply(null, m.v || []); ui.setVal('tab', 32);\n      ui.say('USER · ' + m.frames + ' wave' + (m.frames > 1 ? 's' : '') + ' of ' + m.frame + ' · ' + String(m.path).replace(/^.*[\\\\\\/]/, '')); STS_SHIM.redraw();\n    });\n    else if (cmd === 'utable') STS_BRIDGE.sendJson({ t: 'utable', v: Array.isArray(v) ? v : Array.prototype.slice.call(arguments, 1) });   // a preset brought its USER table",
  "files_": "    if (m.utab) ui.utab.apply(null, m.utab);   // the project's USER table, drawn",
  "json": "  STS_BRIDGE.onJson('utab', function (m) { ui.utab.apply(null, m.v || []); STS_SHIM.redraw(); });",
  "gl": {
    "file": "w8-gl.js",
    "lib": "three-w8.min.js"
  },
  "win": [
    1100,
    864
  ],
  "fontFiles": [
    "Manrope.ttf",
    "OFL-Manrope.txt",
    "BarlowSemiCondensed-Medium.ttf",
    "BarlowSemiCondensed-SemiBold.ttf",
    "BarlowSemiCondensed-Bold.ttf",
    "OFL-BarlowSemiCondensed.txt",
    "Barlow-Regular.ttf",
    "Barlow-Medium.ttf",
    "OFL-Barlow.txt",
    "STSNumerals-Medium.ttf",
    "STSNumerals-SemiBold.ttf",
    "OFL-STSNumerals.txt"
  ],
  "fontCss": "@font-face{font-family:STSDisp;src:url(fonts/BarlowSemiCondensed-Medium.ttf);font-weight:500}\n@font-face{font-family:STSDisp;src:url(fonts/BarlowSemiCondensed-SemiBold.ttf);font-weight:600}\n@font-face{font-family:STSDisp;src:url(fonts/BarlowSemiCondensed-Bold.ttf);font-weight:700}\n@font-face{font-family:STSText;src:url(fonts/Barlow-Regular.ttf);font-weight:400}\n@font-face{font-family:STSText;src:url(fonts/Barlow-Medium.ttf);font-weight:500}\n@font-face{font-family:STSMono;src:url(fonts/STSNumerals-Medium.ttf);font-weight:500}\n@font-face{font-family:STSMono;src:url(fonts/STSNumerals-SemiBold.ttf);font-weight:600}",
  "fontMap": {
    "STS Title": [
      "STSDisp",
      700,
      1.06,
      0
    ],
    "STS Label": [
      "STSDisp",
      600,
      1.08,
      0
    ],
    "STS Label Semi": [
      "STSDisp",
      500,
      1.08,
      0
    ],
    "STS Label Med": [
      "STSText",
      400,
      1.04,
      0
    ],
    "STS Text": [
      "STSText",
      400,
      1.04,
      0
    ],
    "STS Mono": [
      "STSMono",
      500,
      1.1,
      0
    ],
    "STS Mono Semi": [
      "STSMono",
      600,
      1.1,
      0
    ],
    "V3 Bold": [
      "STSDisp",
      700,
      1,
      0
    ],
    "V3 Semi": [
      "STSDisp",
      600,
      1,
      0
    ],
    "V3 Med": [
      "STSDisp",
      500,
      1,
      0
    ],
    "V3 Num": [
      "STSMono",
      600,
      1,
      0
    ],
    "V3 Num Med": [
      "STSMono",
      500,
      1,
      0
    ]
  },
  "fontLoad": [
    "500 10px Manrope",
    "500 10px STSDisp",
    "600 10px STSDisp",
    "700 10px STSDisp",
    "400 10px STSText",
    "500 10px STSText",
    "500 10px STSMono",
    "600 10px STSMono"
  ]
};

const params = JSON.parse(readFileSync(here('./params.json'), 'utf8'));   // plugin order, the face's names and UI units
const seq = FACE.seq !== false;
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const face = readFileSync(here('./src/device.js'), 'utf8').replace(/<\/script>/gi, '<\\/script>');
const pro = FACE.files.map((f) => readFileSync(here(`./src/${f}`), 'utf8')).join('\n');
writeFileSync(`${OUT}params.js`, `${HEADER}var HOST_KIND = 'plugin';\nvar STS_METER_RAW = ${FACE.meterRaw !== false};\nvar STS_METER_LEN = ${FACE.meterLen}, STS_TEMPO_AT = ${FACE.tempoAt};\nvar STS_PARAMS = ${JSON.stringify(params)};\n`);
const js = `${HEADER}window.STS = (function () {
  var jsthis = { patcher: PATCHER_STUB };${FACE.pre ? '\n' + FACE.pre : ''}
  var ui = (function (mgraphics, Buffer, MaxobjListener, Task, outlet, post, Dict, LiveAPI, File) {
    var box = { message: function () {} }, patcher = this.patcher, max = {}, sketch = {}, jsarguments = [], inlets, outlets, STS_SEQ = ${seq};
${face}
${pro}
    window.A = ${FACE.globalA || 'M'};
    return { bufnames: bufnames, paint: paint, onclick: proOnclick, ondrag: proOndrag, ondblclick: ondblclick, onidle: proOnidle, onidleout: onidleout, onwheel: proOnwheel, onright: proOnright, onkey: proOnkey,
      regions: regions, vals: vals, banks: banks, uiGet: proUiGet, uiSet: proUiSet, filesArrived: proFilesArrived, exportName: proExportName, say: say, savename: savename, loadbank: loadbank, exportbank: exportbank, saveAsk: saveAsk, setVal: setVal,${seq ? ` steps: steps, gen: gen, patternNotes: patternNotes, namingPattern: function () { return namingPattern; }, recNotes: recNotes, rec: function () { return rec; },` : ''}${FACE.api ? `\n      ${FACE.api},` : ''}
      engineView: function () { return ${FACE.view || `{ step: ${seq ? 'seqCur' : -1}, fc: ${FACE.fc || 0}, scope: scope, voices: eng.v }`}; } };
  }).call(jsthis, mgraphics, Buffer, MaxobjListener, Task, outlet, post, Dict, LiveAPI, ${FACE.file || 'File'});
  // plugin-only controls the face asks for through outlet 1
  // the interface scale is the user's, not the project's: kept in the WebView's storage, applied when the window opens
  var store = function (k, v) { try { if (v === undefined) return window.localStorage.getItem(k); window.localStorage.setItem(k, v); } catch (e) { return null; } };
  var setZoom = function (z) { STS_SHIM.setZoom(z); STS_BRIDGE.sendJson({ t: 'zoom', z: z }); store('sts-${FACE.id}-zoom', String(z)); };
  // the naming box sits on the field it names (the preset's or the pattern's), wherever the page drew it
  var boxOf = function (id, d) { var q = ui.regions().filter(function (r) { return r.id === id; })[0]; return q ? [q.x, q.y, q.w, q.h] : d; };
  STS_BRIDGE.onOutlet(1, function (cmd, v) {
    if (cmd === 'zoom') setZoom(v);
    else if (cmd === 'name') {   // the disk: name the sound (or the pattern) in a box over its name
      var u = ui.uiGet(), naming = ${seq ? 'ui.namingPattern()' : 'false'}, cur = naming ? (u.patName || '') : u.presetName, b = naming ? boxOf('pt:name', [74, 802, 200, 32]) : boxOf('p:name', [300, 14, 312, 32]);
      STS_SHIM.editText(b[0], b[1], b[2], b[3], naming ? cur.replace(/ ~$/, '') : (cur === 'Init' || cur === 'Project' ? '' : cur), function (t) { ui.saveAsk(t); STS_SHIM.redraw(); });
    } else if (cmd === 'open') STS_BRIDGE.request({ t: 'dialog', kind: 'open' }, function (m) { if (!m.path) return; STS_FILES[m.path] = m.text; ui.loadbank(m.path); STS_SHIM.redraw(); });
    else if (cmd === 'export') STS_BRIDGE.request({ t: 'dialog', kind: 'save', name: ui.exportName() + '.json' }, function (m) { if (m.path) { ui.exportbank(m.path); STS_SHIM.redraw(); } });${FACE.outlets ? '\n' + FACE.outlets : ''}
  });
  STS_BRIDGE.onWriteFail = function () { ui.say('Could not write that file'); STS_SHIM.redraw(); };
  // the host's answer to 'hello': the presets folder, the files there (User bank, its imports) and the saved UI state
  STS_BRIDGE.onJson('files', function (m) {
    PATCHER_STUB.filepath = m.dir + '${FACE.name}';
    Object.keys(m.files || {}).forEach(function (k) { STS_FILES[k] = m.files[k]; });${FACE.files_ ? '\n' + FACE.files_ : ''}
    var st = null; try { st = m.ui ? JSON.parse(m.ui) : null; } catch (e) { st = null; }
    ui.filesArrived(st); STS_SHIM.redraw();
  });${FACE.json ? '\n' + FACE.json : ''}
${seq ? `  STS_BRIDGE.onJson('recNotes', function (m) { ui.recNotes(m.v || []); STS_SHIM.redraw(); });
` : ''}  STS_BRIDGE.onJson('uiState', function (m) { try { ui.uiSet(JSON.parse(m.json)); STS_SHIM.redraw(); } catch (e) { } });
  STS_BRIDGE.onJson('zoom', function (m) { var mine = +store('sts-${FACE.id}-zoom'); if (mine && mine !== m.z) setZoom(mine); else STS_SHIM.setZoom(m.z); });
  var ready = Promise.all(${JSON.stringify(FACE.fontLoad)}.map(function (f) { return document.fonts.load(f); })).then(function () {
    ui.bufnames(${FACE.bufs.map((b) => `'${b}'`).join(', ')}); STS_SHIM.attach(ui); STS_BRIDGE.sendJson({ t: 'hello' });
  });
  return { ui: ui, ready: ready, zoom: STS_SHIM.zoom, minFontPx: STS_SHIM.minFontPx, engineView: ui.engineView };
})();
`;
writeFileSync(`${OUT}${FACE.id}.js`, js);
['mg-shim.js', 'bridge.js', ...(seq ? ['smf.js'] : [])].forEach((f) => copyFileSync(here(`./shim/${f}`), `${OUT}${f}`));
if (FACE.gl) copyFileSync(here(`./src/${FACE.gl.file}`), `${OUT}${FACE.gl.file}`);
const libs = ['gsap.min.js', 'LICENSE-gsap.txt', ...(FACE.gl ? [FACE.gl.lib, 'LICENSE-three.txt'] : [])];
mkdirSync(`${OUT}lib`); libs.forEach((f) => copyFileSync(here(`./vendor/${f}`), `${OUT}lib/${f}`));
mkdirSync(`${OUT}fonts`); FACE.fontFiles.forEach((f) => copyFileSync(here(`./fonts/${f}`), `${OUT}fonts/${f}`));
writeFileSync(`${OUT}index.html`, `<!doctype html>
<html><head><meta charset="utf-8"><title>${FACE.name}</title>
<!-- ${FACE.name} · STS LABS by Stereotape Syndicate · GPL-3.0-or-later · built by ui/build.mjs -->
<style>@font-face{font-family:Manrope;src:url(fonts/Manrope.ttf);font-weight:200 800}
${FACE.fontCss}
html,body{margin:0;padding:0;background:#0d1013;overflow:hidden;user-select:none;-webkit-user-select:none}canvas{display:block}</style>
</head><body>
<script>var STS_FACE_W = ${FACE.win[0]}, STS_FACE_H = ${FACE.win[1]}, STS_FONT_MAP = ${JSON.stringify(FACE.fontMap)}, STS_EDIT_ACCENT = '${FACE.accent}';</script>
<script src="lib/gsap.min.js"></script>
${FACE.gl ? `<script src="lib/${FACE.gl.lib}"></script>\n` : ''}<script src="params.js"></script>
<script src="mg-shim.js"></script>
<script src="bridge.js"></script>
${seq ? '<script src="smf.js"></script>\n' : ''}${FACE.gl ? `<script src="${FACE.gl.file}"></script>\n` : ''}<script src="${FACE.id}.js"></script>
</body></html>
`);
console.log(`wrote ${OUT}`);
