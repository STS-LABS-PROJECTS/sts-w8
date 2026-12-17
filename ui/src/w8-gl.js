// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// STS-W8 face v3 — the screen's image: the wavetable as a lit sculpture in depth (three.js, WebGL), drawn in its own
// canvas UNDER the face's canvas, which leaves the screen's picture area transparent and writes the words, the rail and
// the overlays on top. The waves are the real ROM (the face's ROMRAW); the base frame is the lit amber line, the frames
// after it step back in depth, each sounding voice is a cyan line at its own position (from the engine's meter frame),
// the sub's wave shows while it is being set. Three views (SCULPT · WAVE · SPECTRUM) are camera moves; bloom gives the
// phosphor. The face feeds it with W8GL.update({...}) and reads W8GL.tag (where the lead voice's tag goes). No WebGL →
// W8GL.ok stays false and the face draws its flat fallback.
/* global THREE_W8, gsap */
(function () {
  var api = { ok: false, tag: null, init: init, update: update, setVisible: setVisible, pointer: pointer, frames: 0 };
  window.W8GL = api;
  var X = window.THREE_W8; if (!X) return;
  var THREE = X.THREE;
  // the picture area in face units (the screen minus its rail strip) — the face's SX, SY and the GL width / height
  var SX = 24, SY = 62, GW = 1052, GH = 200;
  var NF = 44, AMP = 0.95, W3 = 10.6, DZ = 0.18, NV = 8;
  var VIEWS = [{ px: -4.27, py: 2.55, pz: 11.02, tx: 0.9, ty: -0.85, tz: -3.19, fov: 17 }, { px: -0.9, py: 0.13, pz: 9.6, tx: -0.9, ty: 0.05, tz: 0, fov: 17 }, { px: -0.9, py: 0.9, pz: 10.4, tx: -0.9, ty: -0.3, tz: -0.2, fov: 17 }];
  var CAM = Object.assign({}, VIEWS[0]), PAR = { x: 0, y: 0 };
  var amberC = new THREE.Color('#ffb600'), cyanC = new THREE.Color('#4dd3df'), screenC = new THREE.Color('#000000');
  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var dur = function (x) { return reduceMQ.matches ? 0 : x; };
  // what the face says (in) and what is drawn (S, eased here at the screen's frame rate)
  var IN = { rom: null, tab: 0, base: 0, chr: 0, upper: 0, voices: [], subVis: 0, subPos: 0, dim: 0, view: 0, visible: true };
  var S = { base: 0, tabA: 0, tabB: 0, tm: 1, step: 0, raw: 0, echo: 0, spec: 0, view: 0, intro: false };
  var VOX = []; for (var vi = 0; vi < NV; vi++) VOX.push({ pos: 0, lvl: 0, on: false, gp: 0, ga: 0 });   // gp / ga: the phosphor's afterglow (a lagging copy that fades)
  var gl = null, canvas = null, zoom = 1, running = false, lastT = 0, geoKey = '', lastPoke = 0, lastDraw = 0;
  // a still screen draws at half rate (the drift is slow); a voice, a change or the pointer brings the full rate back
  function poke() { lastPoke = performance.now(); }

  function fpos(p) {
    if (IN.upper < 0.5) { p = Math.max(0, Math.min(63, p)); var i0 = Math.floor(p); return [i0, Math.min(63, i0 + 1), p - i0]; }
    p = ((p % 128) + 128) % 128; var j0 = Math.floor(p); return [j0, (j0 + 1) % 128, p - j0];
  }
  /** a sample of the shown table at a position (the CLEAN crossfade unless stepped; the table morph; RAW's coarse levels) */
  function waveVal(p, i) {
    var R0 = IN.rom; if (!R0) return 0;
    var f = fpos(p), a = f[0], b = f[1], fx = f[2] * (1 - S.step), A = S.tabB * 16384, B = S.tabA * 16384;
    var v = R0[A + a * 128 + i] + (R0[A + b * 128 + i] - R0[A + a * 128 + i]) * fx;
    if (S.tm < 1) { var u = R0[B + a * 128 + i] + (R0[B + b * 128 + i] - R0[B + a * 128 + i]) * fx; v = u + (v - u) * S.tm; }
    if (S.raw > 0.001) v += (Math.round(v * 12) / 12 - v) * S.raw;
    return v;
  }
  /** one wave as 256 points: smooth (each sample and the midpoint) or stepped (each sample held flat to the next) */
  function fillLine(out, off, p, z) {
    for (var i = 0; i < 128; i++) {
      var y0 = AMP * waveVal(p, i), y1 = AMP * waveVal(p, (i + 1) % 128), x0 = -W3 / 2 + W3 * i / 128, x1 = x0 + W3 / 128;
      out[off] = x0; out[off + 1] = y0; out[off + 2] = z;
      out[off + 3] = x0 + (x1 - x0) * (0.5 + 0.5 * S.step); out[off + 4] = (y0 + y1) / 2 + ((y0 - y1) / 2) * S.step; out[off + 5] = z;
      off += 6;
    }
  }
  function makeLine2(color, width, k) {
    var geo = new X.LineGeometry(); geo.setPositions(new Float32Array(256 * 3));
    var mat = new X.LineMaterial({ color: 0xffffff, linewidth: width, worldUnits: false, transparent: true, depthTest: true });
    mat.color.copy(color).multiplyScalar(k); var line = new X.Line2(geo, mat); line.frustumCulled = false; line.userData.w = width; return { line: line, geo: geo, mat: mat };
  }
  function setLine2(L, pts) {   // the polyline into the segment buffer (start, end per segment)
    var buf = L.geo.attributes.instanceStart.data, arr = buf.array;
    for (var s = 0; s < 255; s++) { var o = s * 6, q = s * 3; arr[o] = pts[q]; arr[o + 1] = pts[q + 1]; arr[o + 2] = pts[q + 2]; arr[o + 3] = pts[q + 3]; arr[o + 4] = pts[q + 4]; arr[o + 5] = pts[q + 5]; }
    buf.needsUpdate = true;
  }

  function init(under) {
    if (gl) return api.ok;
    // no WebGL here (a software-only host, a test browser): say nothing, the face draws its flat picture
    try { var probe = document.createElement('canvas'); if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return false; } catch (e) { return false; }
    canvas = document.createElement('canvas'); canvas.id = 'w8gl';
    Object.assign(canvas.style, { position: 'absolute', left: '0px', top: '0px', zIndex: '0', pointerEvents: 'none', display: 'block' });
    // after the face's canvas in the page (it stays the first canvas: tests and hosts find it), under it by z-index
    if (under && under.parentNode) { under.parentNode.insertBefore(canvas, under.nextSibling); under.style.position = 'relative'; under.style.zIndex = '1'; } else document.body.appendChild(canvas);
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' }); if (!renderer.getContext()) throw new Error('no WebGL'); }
    catch (e) { canvas.remove(); canvas = null; return false; }
    renderer.setClearColor(screenC, 1);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(17, GW / GH, 0.1, 100);
    // the stack's occluding ribbons (each wave hides the ones behind it)
    var ribPos = new Float32Array(NF * 512 * 3), idx = [], j, k;
    for (j = 0; j < NF; j++) for (k = 0; k < 255; k++) { var t0 = j * 512 + k, b0 = j * 512 + 256 + k; idx.push(t0, b0, t0 + 1, t0 + 1, b0, b0 + 1); }
    var ribGeo = new THREE.BufferGeometry(); ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3)); ribGeo.setIndex(idx);
    var ribs = new THREE.Mesh(ribGeo, new THREE.MeshBasicMaterial({ color: screenC, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide })); ribs.frustumCulled = false; scene.add(ribs);
    // the echoes: thin lines, dimmer with depth
    var echoPos = new Float32Array((NF - 1) * 255 * 6), echoCol = new Float32Array((NF - 1) * 255 * 6);
    var echoGeo = new THREE.BufferGeometry(); echoGeo.setAttribute('position', new THREE.BufferAttribute(echoPos, 3)); echoGeo.setAttribute('color', new THREE.BufferAttribute(echoCol, 3));
    var echoes = new THREE.LineSegments(echoGeo, new THREE.LineBasicMaterial({ vertexColors: true })); echoes.frustumCulled = false; scene.add(echoes);
    // the base wave's glow fill
    var fillPos = new Float32Array(512 * 3), fillT = new Float32Array(512), fidx = [];
    for (k = 0; k < 256; k++) { fillT[k] = 1; fillT[256 + k] = 0; } for (k = 0; k < 255; k++) fidx.push(k, 256 + k, k + 1, k + 1, 256 + k, 257 + k);
    var fillGeo = new THREE.BufferGeometry(); fillGeo.setAttribute('position', new THREE.BufferAttribute(fillPos, 3)); fillGeo.setAttribute('aT', new THREE.BufferAttribute(fillT, 1)); fillGeo.setIndex(fidx);
    var fillMat = new THREE.ShaderMaterial({ uniforms: { uC: { value: amberC.clone() }, uO: { value: 0.16 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'attribute float aT; varying float vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uC; uniform float uO; varying float vT; void main(){ float a = vT * vT * vT * vT; gl_FragColor = vec4(uC, uO * a); }' });
    var fill = new THREE.Mesh(fillGeo, fillMat); fill.frustumCulled = false; scene.add(fill);
    // the lines that matter: the base, each voice, the sub
    var base = makeLine2(amberC, 3.2, 2.0); scene.add(base.line);
    var voices = []; for (j = 0; j < NV; j++) { var L = makeLine2(cyanC, 2.2, 2.0); scene.add(L.line); voices.push(L); }
    var ghosts = []; for (j = 0; j < NV; j++) { var Lg = makeLine2(cyanC.clone().lerp(amberC, 0.35), 1.6, 1.2); scene.add(Lg.line); ghosts.push(Lg); }
    var sub = makeLine2(new THREE.Color('#ffe7b3'), 2.2, 1.8); sub.mat.depthTest = false; sub.line.renderOrder = 10; scene.add(sub.line);   // seen through the ribbons while it is set
    // a faint floor grid
    var gp = [], x, z; for (x = -6; x <= 6.01; x += 0.8) gp.push(x, -AMP - 0.3, 1.2, x, -AMP - 0.3, -NF * DZ - 1); for (z = 1.2; z >= -NF * DZ - 1; z -= 0.9) gp.push(-6, -AMP - 0.3, z, 6, -AMP - 0.3, z);
    var gridGeo = new THREE.BufferGeometry(); gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
    var grid = new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: amberC.clone().multiplyScalar(0.12) })); scene.add(grid);
    // the spectrum: 63 bars
    var bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 0.16), new THREE.MeshBasicMaterial({ color: amberC.clone().multiplyScalar(0.85), transparent: true, opacity: 1 }), 63); bars.frustumCulled = false; scene.add(bars);
    var composer = new X.EffectComposer(renderer); composer.addPass(new X.RenderPass(scene, camera));
    var bloom = new X.UnrealBloomPass(new THREE.Vector2(GW, GH), 0.62, 0.22, 0.62); composer.addPass(bloom); composer.addPass(new X.OutputPass());
    gl = { renderer: renderer, composer: composer, scene: scene, camera: camera, ribs: ribs, ribPos: ribPos, echoes: echoes, echoPos: echoPos, echoCol: echoCol, fill: fill, fillPos: fillPos, fillMat: fillMat,
      base: base, voices: voices, ghosts: ghosts, sub: sub, grid: grid, bars: bars, barH: new Float32Array(63), tmp: new Float32Array(256 * 3), m4: new THREE.Matrix4(), v3: new THREE.Vector3() };
    api.ok = true;
    // follow the face's canvas: its size is the window at the interface scale
    var place = function () { var w = under ? under.getBoundingClientRect().width : 1100; zoom = w > 0 ? w / 1100 : 1; layout(); };
    if (window.ResizeObserver && under) new ResizeObserver(place).observe(under); window.addEventListener('resize', place); place();
    // the screen turns on: the waves come in, front to back
    gsap.to(S, { echo: 1, duration: dur(1.4), delay: dur(0.15), ease: 'power2.out' });
    start();
    return true;
  }
  function layout() {
    if (!gl) return;
    var s = Math.min(2.5, (window.devicePixelRatio || 1) * zoom);
    Object.assign(canvas.style, { left: SX * zoom + 'px', top: SY * zoom + 'px', width: GW * zoom + 'px', height: GH * zoom + 'px' });
    gl.renderer.setPixelRatio(s); gl.renderer.setSize(GW, GH, false); gl.composer.setPixelRatio(s); gl.composer.setSize(GW, GH);
    [gl.base, gl.sub].concat(gl.voices, gl.ghosts).forEach(function (L) { L.mat.resolution.set(GW * s, GH * s); L.mat.linewidth = L.line.userData.w * s; });
  }
  function setVisible(v) {
    v = !!v; if (IN.visible === v) return; IN.visible = v;
    if (canvas) canvas.style.visibility = v ? 'visible' : 'hidden';
    if (v) start();
  }
  /** the pointer over the screen (−1 … 1 each way): the view leans toward it; null = it left */
  function pointer(nx, ny) {
    poke();
    if (nx === null) gsap.to(PAR, { x: 0, y: 0, duration: dur(1.2), ease: 'power2.out', overwrite: true });
    else gsap.to(PAR, { x: nx, y: ny, duration: dur(0.6), ease: 'power2.out', overwrite: true });
  }
  /** the face's state, at its own rate: positions are eased here, changes of table / character / view become moves */
  function update(o) {
    if (o.rom) IN.rom = o.rom;
    if (o.tab !== undefined && o.tab !== IN.tab) {
      var from = IN.tab; IN.tab = o.tab;
      if (S.tm < 1) gsap.killTweensOf(S, 'tm');
      poke(); S.tabA = from; S.tabB = o.tab; S.tm = 0; gsap.to(S, { tm: 1, duration: dur(0.6), ease: 'power2.inOut' });
      geoKey = '';
    }
    if (o.chr !== undefined && o.chr !== IN.chr) { IN.chr = o.chr; poke(); gsap.to(S, { step: o.chr > 0 ? 1 : 0, raw: o.chr === 2 ? 1 : 0, duration: dur(0.35), ease: 'power2.out', overwrite: 'auto' }); }
    if (o.view !== undefined && o.view !== IN.view) {
      IN.view = o.view; poke(); gsap.to(CAM, Object.assign({}, VIEWS[o.view], { duration: dur(0.9), ease: 'power3.inOut', overwrite: true }));
      gsap.to(S, { echo: o.view === 0 ? 1 : 0, spec: o.view === 2 ? 1 : 0, duration: dur(o.view === 0 ? 1.1 : 0.6), ease: 'power2.inOut', overwrite: 'auto' });
    }
    ['base', 'upper', 'subVis', 'subPos', 'dim'].forEach(function (k) { if (o[k] !== undefined && o[k] !== IN[k]) { IN[k] = o[k]; poke(); } });
    if (o.tab !== undefined || o.chr !== undefined || o.view !== undefined) { /* the moves above poke through their tweens */ }
    if (o.voices) IN.voices = o.voices;
    if (o.jump) S.base = IN.base;   // a preset: the sculpture moves at once, the knobs sweep
  }

  function start() { if (running || !gl) return; running = true; lastT = performance.now(); requestAnimationFrame(frame); }
  function frame(now) {
    if (!IN.visible || !gl) { running = false; return; }
    var busy = now - lastPoke < 1500 || S.tm < 1 || VOX.some(function (v) { return v.on || v.ga > 0.01; }) || IN.voices.some(function (v) { return v[1] > 0.002; });
    if (!busy && now - lastDraw < 30) { requestAnimationFrame(frame); return; }
    lastDraw = now;
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    // ease the positions toward the face's values (the face draws at 25 fps, the screen at the display's rate)
    var kk = 1 - Math.exp(-dt * 16), d = IN.base - S.base;
    if (Math.abs(d) > 40) S.base = IN.base; else S.base += d * kk;
    for (var i = 0; i < NV; i++) {
      var v = VOX[i], src = IN.voices[i];
      if (src && src[1] > 0.002) { if (!v.on || Math.abs(src[0] - v.pos) > 40) { v.pos = src[0]; v.gp = src[0]; } else v.pos += (src[0] - v.pos) * kk; v.lvl = src[1]; v.on = true; }
      else v.on = false;
      // the afterglow trails the voice (slower) and lights only while it moves; with no sound it fades out — it never pretends
      var lag = 1 - Math.exp(-dt * (reduceMQ.matches ? 60 : 4)), mv = Math.abs(v.pos - v.gp);
      v.gp += (v.pos - v.gp) * lag;
      v.ga = v.on ? Math.min(0.55, mv * 0.5) * Math.min(1, v.lvl * 2.2) : v.ga * Math.exp(-dt * 6);
    }
    draw(now / 1000);
    api.frames++;
    requestAnimationFrame(frame);
  }
  function draw(t) {
    var G = gl, B = S.base, tmp = G.tmp, j, k, dimK = 1 - 0.78 * IN.dim, lineK = (1 - S.spec) * dimK;
    var echoK = function (jj) { return Math.max(0, Math.min(1, (S.echo * (NF + 10) - jj) / 10)); };
    // the stack: rebuilt only when what it shows changes
    var key = [B.toFixed(3), S.tabA, S.tabB, S.tm.toFixed(3), S.step.toFixed(3), S.raw.toFixed(3), IN.upper, S.echo.toFixed(3), lineK.toFixed(3)].join('|');
    if (key !== geoKey) {
      geoKey = key;
      for (j = 0; j < NF; j++) {
        fillLine(tmp, 0, B + j, -j * DZ);
        var rb = j * 512 * 3; for (k = 0; k < 256; k++) { G.ribPos[rb + k * 3] = tmp[k * 3]; G.ribPos[rb + k * 3 + 1] = tmp[k * 3 + 1]; G.ribPos[rb + k * 3 + 2] = tmp[k * 3 + 2]; G.ribPos[rb + (256 + k) * 3] = tmp[k * 3]; G.ribPos[rb + (256 + k) * 3 + 1] = -AMP - 0.28; G.ribPos[rb + (256 + k) * 3 + 2] = tmp[k * 3 + 2]; }
        if (j === 0) continue;
        var eb = (j - 1) * 255 * 6, inten = (0.1 + 0.55 * (1 - j / NF)) * echoK(j) * lineK;
        for (k = 0; k < 255; k++) {
          var o = eb + k * 6; G.echoPos[o] = tmp[k * 3]; G.echoPos[o + 1] = tmp[k * 3 + 1]; G.echoPos[o + 2] = tmp[k * 3 + 2]; G.echoPos[o + 3] = tmp[k * 3 + 3]; G.echoPos[o + 4] = tmp[k * 3 + 4]; G.echoPos[o + 5] = tmp[k * 3 + 5];
          G.echoCol[o] = G.echoCol[o + 3] = amberC.r * inten; G.echoCol[o + 1] = G.echoCol[o + 4] = amberC.g * inten; G.echoCol[o + 2] = G.echoCol[o + 5] = amberC.b * inten;
        }
      }
      G.ribs.geometry.attributes.position.needsUpdate = true; G.echoes.geometry.attributes.position.needsUpdate = true; G.echoes.geometry.attributes.color.needsUpdate = true;
      fillLine(tmp, 0, B, 0); setLine2(G.base, tmp);
      for (k = 0; k < 256; k++) { G.fillPos[k * 3] = tmp[k * 3]; G.fillPos[k * 3 + 1] = tmp[k * 3 + 1]; G.fillPos[k * 3 + 2] = 0.001; G.fillPos[(256 + k) * 3] = tmp[k * 3]; G.fillPos[(256 + k) * 3 + 1] = -AMP - 0.28; G.fillPos[(256 + k) * 3 + 2] = 0.001; }
      G.fill.geometry.attributes.position.needsUpdate = true;
    }
    G.echoes.visible = S.echo > 0.01 && lineK > 0.01; G.ribs.visible = S.echo > 0.02;
    G.base.mat.opacity = lineK; G.base.line.visible = lineK > 0.01; G.fill.visible = lineK > 0.01; G.fillMat.uniforms.uO.value = 0.16 * lineK;
    // the voices: each at its own depth (its position)
    var lead = null;
    VOX.forEach(function (v, i) {
      var Lg = G.ghosts[i]; Lg.line.visible = v.ga > 0.01 && S.spec < 0.95;
      if (Lg.line.visible) { fillLine(tmp, 0, v.gp, -(v.gp - B) * DZ); setLine2(Lg, tmp); Lg.mat.opacity = v.ga * dimK * (1 - S.spec); }
      var L = G.voices[i]; L.line.visible = v.on && S.spec < 0.95; if (!L.line.visible) return;
      fillLine(tmp, 0, v.pos, -(v.pos - B) * DZ); setLine2(L, tmp); L.mat.opacity = Math.min(1, v.lvl * 2.2) * dimK * (1 - S.spec);
      if (!lead || v.lvl > lead.lvl) lead = v;
    });
    // the sub, while it is being set
    G.sub.line.visible = IN.subVis > 0.01;
    if (G.sub.line.visible) { fillLine(tmp, 0, IN.subPos, -(IN.subPos - B) * DZ); setLine2(G.sub, tmp); G.sub.mat.opacity = IN.subVis; }
    // the spectrum
    G.bars.visible = S.spec > 0.01;
    if (G.bars.visible) {
      var wv = [], mx = 1e-9, mags = [], i2; for (i2 = 0; i2 < 128; i2++) wv.push(waveVal(B, i2));
      for (k = 1; k <= 63; k++) { var re = 0, im = 0; for (i2 = 0; i2 < 128; i2++) { var a = 2 * Math.PI * k * i2 / 128; re += wv[i2] * Math.cos(a); im += wv[i2] * Math.sin(a); } var mg = Math.hypot(re, im); mags.push(mg); mx = Math.max(mx, mg); }
      for (k = 0; k < 63; k++) {
        var db = 20 * Math.log10(Math.max(mags[k] / mx, 1e-4)), target = Math.max(0.02, (db + 60) / 60) * 1.9 * Math.max(0, Math.min(1, S.spec * 1.6 - k / 63 * 0.6));
        G.barH[k] += (target - G.barH[k]) * 0.25; var x = -W3 / 2 + W3 * (k + 0.5) / 63;
        G.m4.makeScale(W3 / 63 * 0.46, Math.max(0.001, G.barH[k]), 1); G.m4.setPosition(x, -AMP - 0.3 + G.barH[k] / 2, 0); G.bars.setMatrixAt(k, G.m4);
      }
      G.bars.instanceMatrix.needsUpdate = true; G.bars.material.opacity = Math.min(1, S.spec * 1.4) * dimK;
    }
    G.grid.material.color.copy(amberC).multiplyScalar(0.12 * (1 - 0.6 * IN.dim) * (IN.view === 1 ? Math.max(0, S.echo) : 1));
    // the camera: the view, the pointer's lean, a slow drift (still when the system asks for less motion)
    var c = G.camera, drift = reduceMQ.matches ? 0 : 1, pk = IN.view === 0 && !reduceMQ.matches ? 1 : 0.25;
    c.position.set(CAM.px + PAR.x * 1.1 * pk + Math.sin(t * 0.13) * 0.35 * drift, CAM.py - PAR.y * 0.55 * pk + Math.sin(t * 0.09) * 0.12 * drift, CAM.pz);
    c.lookAt(CAM.tx, CAM.ty, CAM.tz); if (c.fov !== CAM.fov) { c.fov = CAM.fov; c.updateProjectionMatrix(); }
    G.composer.render();
    // the lead voice's tag, for the face (face units)
    if (lead && IN.view !== 2 && IN.dim < 0.5) {
      var kx = 40, tx = -W3 / 2 + W3 * kx / 128, ty = AMP * waveVal(lead.pos, kx), p3 = G.v3.set(tx, ty, -(lead.pos - B) * DZ).project(c);
      api.tag = { x: SX + (p3.x + 1) / 2 * GW, y: SY + (1 - p3.y) / 2 * GH, pos: lead.pos, lvl: lead.lvl };
    } else api.tag = null;
  }
})();
