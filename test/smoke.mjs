// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// node test/smoke.mjs [path\to\w8-render.exe] — renders every scenario in test/scenarios with the command-line renderer
// (default build/out/w8-render.exe) and compares it with test/expected.json: the same number of samples, finite, and
// RMS and peak within 0.01 dB (a different compiler may round a little differently; a real change of sound moves more).
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const exe = process.argv[2] || join(root, 'build', 'out', 'w8-render.exe');
const expected = JSON.parse(readFileSync(join(here, 'expected.json'), 'utf8'));
const tmp = mkdtempSync(join(tmpdir(), 'w8-render-'));
const close = (a, b) => Math.abs(a - b) <= 1e-9 || Math.abs(20 * Math.log10(a / b)) <= 0.01;

let failed = 0;
for (const f of readdirSync(join(here, 'scenarios')).filter((f) => f.endsWith('.json')).sort()) {
  const out = join(tmp, f.replace(/\.json$/, '.f64'));
  execFileSync(exe, [join(here, 'scenarios', f), out], { stdio: ['ignore', 'ignore', 'inherit'] });
  const b = readFileSync(out), x = new Float64Array(b.buffer, b.byteOffset, b.byteLength / 8);
  let s = 0, peak = 0, finite = true;
  for (const v of x) { if (!Number.isFinite(v)) finite = false; s += v * v; peak = Math.max(peak, Math.abs(v)); }
  const rms = Math.sqrt(s / Math.max(1, x.length)), e = expected[f];
  const ok = finite && e && x.length === e.samples && close(rms, e.rms) && close(peak, e.peak);
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${f.padEnd(28)} rms ${rms.toExponential(4)}${e ? ` (expected ${e.rms.toExponential(4)})` : ' (no expected value)'}${finite ? '' : ' NOT FINITE'}`);
}
rmSync(tmp, { recursive: true, force: true });
console.log(failed ? `${failed} scenario(s) failed` : 'all scenarios match');
process.exit(failed ? 1 : 0);
