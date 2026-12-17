# Contributing to STS-W8

Thank you for helping. Bugs, ports, sounds and documentation are all welcome.

## Reporting a bug

Open an [issue](https://github.com/STS-LABS-PROJECTS/sts-w8/issues/new/choose) with: your Windows version, your host and its version, VST3 or CLAP,
the STS-W8 version (the **?** panel shows it), what you did, what you expected and what happened. A project or a preset
that shows the problem helps a lot.

## Working on the code

1. Build it: [README → Build from source](README.md#build-from-source).
2. Make your change on a branch.
3. Run `node test/smoke.mjs`. It renders every scenario in `test/scenarios/` and compares it with `test/expected.json`.
4. Open a pull request that says what changed and why.

### The rules that keep projects loading and sounds intact

- **The sound is a contract.** A refactor must leave `node test/smoke.mjs` passing. If a change is *meant* to change the
  sound, regenerate `test/expected.json` with your build in the same pull request and explain it.
- **Parameter order is the parameter id.** In `dsp/W8Params.h`, add new parameters at the end and never reorder or
  remove one — saved projects and automation depend on the order. Keep `ui/params.json` in step.
- **Presets are sounds only**.
- **No allocation in the audio thread**; no locks, no file access there either.
- **No new dependencies** without a good reason: the interface is plain JavaScript (no framework, no bundler, no npm
  packages) and the plug-in builds with iPlug2, the plug-in SDKs and the Windows SDK only.
- New files carry the same header as the others (`SPDX-License-Identifier: GPL-3.0-or-later`).

## Style

- C++17, formatted like the code around it; no exceptions in the audio path.
- JavaScript as in `ui/src/`: plain functions on a 2D canvas, no framework.
- Comments say *why*; names say *what*.

## Licence of contributions

By contributing you agree that your work is released under the project's licence, GPL-3.0-or-later with the GSAP
permission in [LICENSE-EXCEPTION.md](LICENSE-EXCEPTION.md).
