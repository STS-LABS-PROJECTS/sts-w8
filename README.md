<div align="center">

<img src="docs/banner.png" alt="STS-W8 — Eight-voice 8-bit wavetable synthesizer" width="100%">

<p>
<a href="https://github.com/STS-LABS-PROJECTS/sts-w8/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/STS-LABS-PROJECTS/sts-w8?style=flat-square&label=release&color=ffb300&labelColor=15191c"></a>
<a href="LICENSE"><img alt="Licence: GPL-3.0-or-later" src="https://img.shields.io/badge/license-GPL--3.0--or--later-ffb300?style=flat-square&labelColor=15191c"></a>
<img alt="Formats: VST3 and CLAP" src="https://img.shields.io/badge/formats-VST3%20%C2%B7%20CLAP-ffb300?style=flat-square&labelColor=15191c">
<img alt="Windows 10 / 11, 64-bit" src="https://img.shields.io/badge/Windows-10%20%2F%2011%20%C2%B7%2064--bit-ffb300?style=flat-square&labelColor=15191c">
<a href="https://github.com/STS-LABS-PROJECTS/sts-w8/releases"><img alt="Downloads" src="https://img.shields.io/github/downloads/STS-LABS-PROJECTS/sts-w8/total?style=flat-square&color=ffb300&labelColor=15191c"></a>
</p>

<b>
<a href="https://github.com/STS-LABS-PROJECTS/sts-w8/releases/latest">Download</a> ·
<a href="#install">Install</a> ·
<a href="#quick-start">Quick start</a> ·
<a href="#sound-engine">Sound engine</a> ·
<a href="docs/PARAMETERS.md">Parameters</a> ·
<a href="docs/PRESETS.md">Presets</a> ·
<a href="#build-from-source">Build</a>
</b>

</div>

<br>

An eight-voice wavetable synthesizer with an 8-bit heart: 32 built-in wavetables you sweep through by envelope, LFO, key, velocity or wheel, a sub oscillator, a resonant filter and a 3D view of the table as it plays. Load your own single-cycle WAV as a wavetable.

**STS-W8** is a free, open-source VST3 / CLAP instrument for Windows by **STS LABS by Stereotape Syndicate** — the full
source, the interface and the build scripts are all here.

<p align="center"><img src="docs/screenshot.png" alt="STS-W8's interface" width="100%"></p>

## Highlights

- 32 wavetables of 128 waves each (made by our own recipes, quantised to 8 bits), plus one user table from LOAD WAV
- Clean, 8-bit or raw character; upper wavetable switch; sub oscillator (offset or direct)
- Resonant low-pass (24 or 12 dB) with emphasis compensation
- Three envelopes (wave + filter, amp, pitch) and an LFO; modulation from key, velocity, mod wheel, aftertouch and bend to waves, filter, loudness and pitch
- A 3D wavetable display (WebGL)

## At a glance

| **Type** | Eight-voice 8-bit wavetable synthesizer |
|:--|:--|
| **Voices** | 8 — poly or mono with legato; hold, glide |
| **Sound sources** | OSC and SUB table oscillators over 32 built-in wavetables of 128 waves, plus one of your own (LOAD WAV) |
| **Character** | Clean, 8-bit or raw |
| **Filter** | Resonant low-pass, 24 or 12 dB, with emphasis compensation |
| **Envelopes & modulation** | Three envelopes (waves + filter, amp, pitch), an LFO, and key, velocity, wheel, aftertouch, bend and LFO to waves, filter, loudness and pitch |
| **Display** | A 3D view of the wavetable as it plays (WebGL) |
| **Factory sounds** | 40 in 3 banks, plus a User bank of your own |
| **Parameters** | 71, all automatable; the whole state is saved with your project |
| **Formats** | VST3 and CLAP — Windows 10 / 11, 64-bit |
| **Interface** | Scalable 75 – 200 %, undo / redo, tooltips, a preset browser with search |
| **Licence** | Free and open source — GPL-3.0-or-later |

## Sound engine

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#121518","primaryColor":"#181c20","primaryTextColor":"#f1ede4","primaryBorderColor":"#ffb300","lineColor":"#ffb300","secondaryColor":"#181c20","tertiaryColor":"#121518","clusterBkg":"#0f1215","clusterBorder":"#3a4048","edgeLabelBackground":"#121518","fontSize":"14px"}}}%%
flowchart LR
  ROM[("32 wavetables + yours<br/>128 waves each")] -.-> OSC & SUB
  OSC["OSC<br/>table oscillator"] --> M["Mixer"]
  SUB["SUB<br/>offset · direct"] --> M
  M --> F["Low-pass<br/>24 / 12 dB"] --> VCA["VCA"] --> OUT(["Output"]):::io
  E1["ENV 1"]:::mod -.->|"waves"| OSC
  E1 -.-> F
  E2["ENV 2"]:::mod -.-> VCA
  E3["ENV 3"]:::mod -.->|"pitch"| OSC
  classDef mod fill:#121518,stroke:#5d6570,color:#c9c4ba,stroke-dasharray:4 3
  classDef io fill:#ffb300,stroke:#ffb300,color:#111111
```

<sub>Solid lines carry the sound; dashed lines are modulation.</sub>

`dsp/W8Gen.cpp` holds the whole sound, computed sample by sample.
It was written in GenExpr (the gen~ language) for the instrument's Max for Live version and translated to C++ by our own translator.
The C++ is now the source: edit it directly, and `node test/smoke.mjs` tells you whether the sound moved.

## Presets

40 factory sounds in 3 banks:

| Bank | Sounds | A few of them |
|:--|--:|:--|
| Bass, Leads & Keys | 16 | Gargle Bass · Round Sub Bass · Steel Pluck Bass · Fold Growl Bass |
| Synths, Pads & Strings | 12 | Talking Chords · Brass Wave · Ring Stab · Drive Stab |
| Bells, Arps & Textures | 12 | Glass Bell · Metal Chime · Stepped Arp · Sync Arp |

The full list is in [docs/PRESETS.md](docs/PRESETS.md). The save button keeps a sound in your **User** bank;
**LOAD** imports a bank (`.json`) as a bank of its own and **EXPORT** saves the bank on show, so sounds travel between
computers and people.

## Install

**You need:** Windows 10 or 11 (64-bit), a host that loads VST3 or CLAP instruments (tested in Ableton Live and REAPER), and
the Microsoft Edge WebView2 Runtime — already part of Windows 11; on Windows 10 get it from
[Microsoft](https://developer.microsoft.com/microsoft-edge/webview2/) if the plug-in window stays empty.

1. Download `STS-W8-<version>-win64.zip` from [Releases](https://github.com/STS-LABS-PROJECTS/sts-w8/releases) and unzip it.
2. **VST3:** copy the `STS-W8.vst3` folder into `C:\Program Files\Common Files\VST3\`.
3. **CLAP:** copy `STS-W8.clap` **and** the `STS-W8-web` folder, side by side, into `C:\Program Files\Common Files\CLAP\`
   (or, without admin rights, `%LOCALAPPDATA%\Programs\Common\CLAP\`). The plug-in loads its interface from that folder.
4. Rescan plug-ins in your host and put **STS-W8** on an instrument / MIDI track.

Your files — the User bank, imported banks — live in `Documents\STS LABS\STS-W8\`.
To uninstall, delete what you copied (and that folder, if you want your sounds gone too).

<details>
<summary><b>Troubleshooting</b></summary>

<br>

| Problem | Fix |
|:--|:--|
| The window opens empty or white | Install the [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) (Evergreen), then reopen the plug-in. |
| The host does not list STS-W8 | Check the folder (step 2 or 3), then rescan. For CLAP, `STS-W8-web` must sit next to `STS-W8.clap`. |
| A new build will not install | Close the host first: Windows keeps a loaded plug-in file locked. |
| My computer keyboard stops playing the host | It should not: keys the plug-in does not use go on to the host while its window has focus. Click the host's window and try again, and tell us in an issue. |
| macOS or Linux? | Not yet: the editor uses WebView2 and Windows file dialogs. The engine and the interface are portable — ports are welcome. |

</details>

## Quick start

1. **Play.** Load STS-W8 on an instrument track and play it from a MIDI keyboard or your host's computer keyboard.
2. **Browse.** Step through the sounds with **‹ ›** in the header, or click the sound's name to open the browser (search, categories, every bank).
3. **Shape.** Drag any knob; the five controls on the band are shortcuts to the parameters you use most (right-click one to choose).
4. **Keep it.** The save button stores your sound in the User bank under a name.
5. **Learn.** The **?** button shows every shortcut and the interface scale.

| To… | Do this |
|:--|:--|
| Fine adjustment | Shift + drag |
| Back to default | double-click a control |
| Type a value | click the value under a knob |
| More options | right-click a control |
| Undo · redo | Ctrl+Z · Ctrl+Shift+Z (or Ctrl+Y) |
| Close a panel | Esc |

## Build from source

### What you need

| Tool | Notes |
|:--|:--|
| Windows 10 / 11, 64-bit | the plug-in code is Windows-only for now (WebView2 editor, Windows file dialogs) |
| [Visual Studio 2022](https://visualstudio.microsoft.com/downloads/) | Community or Build Tools, with the **Desktop development with C++** workload |
| [CMake](https://cmake.org/download/) 3.14+ | the one inside Visual Studio works |
| [Git](https://git-scm.com/download/win) | to clone the code and its submodule |
| [Node.js](https://nodejs.org) 18+ | builds the interface (`ui/` → `web/`); no npm packages are needed |

### 1 · Get the code

```powershell
git clone --recursive https://github.com/STS-LABS-PROJECTS/sts-w8.git
cd sts-w8
```

[iPlug2](https://iplug2.github.io), the plug-in framework, comes in as a submodule at `external/iPlug2`
(cloned without `--recursive`? run `git submodule update --init`).

### 2 · Get the plug-in SDKs (once)

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup.ps1
```

This clones the [VST3 SDK](https://steinbergmedia.github.io/vst3_dev_portal/) (`v3.8.1_build_84`) and the
[CLAP SDK](https://github.com/free-audio/clap) (`1.2.10`) with clap-helpers into `external\iPlug2\Dependencies\IPlug\`.
The [WebView2 SDK](https://developer.microsoft.com/microsoft-edge/webview2/) and WIL are downloaded by CMake the first time it configures.

### 3 · Build

```powershell
powershell -ExecutionPolicy Bypass -File scripts\build.ps1
```

It builds the interface, then the VST3, the CLAP and the command-line renderer, in Release. You get, in `build\out\`:

| File | What it is |
|:--|:--|
| `STS-W8.vst3\` | the VST3 bundle (the interface is inside, in `Contents\Resources\web`) |
| `STS-W8.clap` + `STS-W8-web\` | the CLAP plug-in and its interface |
| `w8-render.exe` | the engine alone, for tests (see below) |

<details>
<summary>Step by step, without the script</summary>

<br>

```powershell
node ui/build.mjs
cmake -S . -B build -G "Visual Studio 17 2022" -A x64 -DIGRAPHICS_RENDERER=GL2 -DIPLUG_DEPLOY_PLUGINS=OFF
cmake --build build --config Release --target STS-W8-vst3
cmake --build build --config Release --target STS-W8-clap
cmake --build build --config Release --target w8-render
```

Build the targets one after the other, not in parallel: the VST3 and CLAP targets share intermediate files.
Already have iPlug2 with its SDKs somewhere else? Add `-DIPLUG2_DIR=C:/path/to/iPlug2` to the configure line
(or `-IPlug2Dir C:\path\to\iPlug2` to `build.ps1`).

</details>

### 4 · Install your build

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install.ps1
```

Copies the CLAP (and its `STS-W8-web` folder) to `%LOCALAPPDATA%\Programs\Common\CLAP\STS LABS\` and the VST3 to
`C:\Program Files\Common Files\VST3\STS LABS\` (Windows asks for admin rights for this one). Close your host first.

### 5 · Test

```powershell
node test/smoke.mjs
```

Renders the 22 scenarios in `test/scenarios/` with `build\out\w8-render.exe` and compares each one with
`test/expected.json` (length, RMS and peak, within 0.01 dB). If it passes, the sound did not move.

<details>
<summary>The scenario format and the renderer</summary>

<br>

A scenario is a small JSON file — sample rate, length, parameter settings (by key, in the parameter's own units: see
`dsp/W8Params.h`) and timed events, e.g. `test/scenarios/8bit-top.json`:

```json
{
  "fs": 48000,
  "seconds": 0.8,
  "settings": {"chr":1,"oscw":63},
  "events": [
    {"t":0.05,"on":108,"vel":100},
    {"t":0.65,"off":108}
  ]
}
```

Events (`t` in seconds): `on` with `vel` (note on), `off` (note off), `bend` (0–16383, 8192 = centre), `cc` (`[number, value]`), `touch` (aftertouch, 0–127), `set` (`{ "parameter": value }`), `tempo` (BPM). Also: `transport` (the host's play state: `playing`, `bpm`, `startPpq`, `loop`, `stopAt`), `utab` (a user wavetable).
Run the tool by hand with `w8-render.exe <scenario.json> <out.f64>`: it writes raw little-endian float64 samples
(layout at the top of `tools/w8-render.cpp`), handy for comparing builds or plotting.

</details>

## How it works

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#181c20","primaryTextColor":"#f1ede4","primaryBorderColor":"#ffb300","lineColor":"#ffb300","edgeLabelBackground":"#121518","fontSize":"14px"}}}%%
flowchart LR
  HOST(["Your host<br/>VST3 · CLAP"]) <-->|"audio · MIDI · parameters · state"| PLUG["STSW8.cpp<br/>iPlug2"]
  PLUG --> BRAIN["W8Brain<br/>notes → voices"]
  BRAIN --> ENG["W8Gen<br/>the sound"]
  PLUG <-->|"message bridge"| UI["Interface<br/>WebView2 · web/"]
  ENG -.->|"meters · scope"| UI
```

- **Plug-in** — `STSW8.cpp` on [iPlug2](https://iplug2.github.io): parameters, MIDI, state and the editor window.
  The editor is a WebView2 page (`web/`) that talks to the plug-in through iPlug2's message bridge (`ui/shim/bridge.js`).
- **Engine** — `dsp/W8Gen.cpp`: the sound, sample by sample (see [Sound engine](#sound-engine)).
- **Note handling** — `dsp/W8Brain.cpp`: the note stack or the voice allocation, pitch bend and the mod wheel — what the plug-in must do while its editor is closed.
- **Parameters** — `dsp/W8Params.h`: the host's parameter list. Its order *is* the parameter ids: add at the end, never
  reorder, or saved projects will load wrong. `ui/params.json` lists the same parameters for the interface.
  Reference: [docs/PARAMETERS.md](docs/PARAMETERS.md).
- **Interface** — plain JavaScript on a 2D canvas, no framework and no bundler: `ui/src/` holds the device's code and the
  STS plug-in layer (the 3D wavetable view uses three.js); motion is GSAP. `node ui/build.mjs` writes `web/`.

## Further reading

A few good places to learn how sounds like these are made:

- [Digital Audio Resampling](https://ccrma.stanford.edu/~jos/resample/) — Julius O. Smith III, CCRMA
- [Antialiasing Oscillators in Subtractive Synthesis](https://doi.org/10.1109/MSP.2007.323276) — V. Välimäki, A. Huovilainen — IEEE Signal Processing Magazine, 2007
- [The Art of VA Filter Design](https://www.dsprelated.com/showabstract/3910.php) — Vadim Zavalishin (free book)
- [Synth Secrets (series)](https://www.soundonsound.com/series/synth-secrets) — Gordon Reid, Sound On Sound, 1999–2004

Building plug-ins: [iPlug2](https://iplug2.github.io) · [VST3 developer portal](https://steinbergmedia.github.io/vst3_dev_portal/) ·
[CLAP](https://github.com/free-audio/clap) · [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/).

## Project layout

```
STSW8.cpp / .h            the plug-in (iPlug2)
config.h                  name, ids, version, channels
dsp/                      W8Brain, W8Gen, W8Params, W8Rom, W8RomData
shared/                   saved-state format, Windows helpers (file dialogs, keys)
ui/src/                   the interface source
ui/shim/                  the bridge between the interface and the plug-in
ui/vendor/                third-party scripts (with licences)
ui/fonts/                 fonts (with licences)
ui/build.mjs              builds web/ from ui/
tools/w8-render.cpp       the engine on the command line
test/                     scenarios, expected numbers, smoke test
resources/                icon and Windows version info
scripts/                  setup, build and install (PowerShell)
docs/                     banner, screenshot, parameter and preset references
```

## The STS LABS line

STS-W8 is one of sixteen instruments, each in its own repository and all free:

| Instrument | Family | What it is |
|:--|:--|:--|
| [STS-ACID](https://github.com/STS-LABS-PROJECTS/sts-acid) | Bass & mono | Acid bassline synthesizer with a 16-step sequencer |
| [STS-MINI](https://github.com/STS-LABS-PROJECTS/sts-mini) | Bass & mono | Three-oscillator monophonic synthesizer |
| [STS-S101](https://github.com/STS-LABS-PROJECTS/sts-s101) | Bass & mono | One-oscillator monophonic bass and lead synthesizer |
| [STS-M20](https://github.com/STS-LABS-PROJECTS/sts-m20) | Bass & mono | Semi-modular monophonic synthesizer with a patch bay |
| [STS-SQ80](https://github.com/STS-LABS-PROJECTS/sts-sq80) | Polysynths | Eight-voice hybrid synthesizer: digital waves, analog-style filter |
| [STS-J8](https://github.com/STS-LABS-PROJECTS/sts-j8) | Polysynths | Eight-voice two-layer polysynth |
| [STS-P5](https://github.com/STS-LABS-PROJECTS/sts-p5) | Polysynths | Eight-voice polysynth with poly-mod |
| [STS-J106](https://github.com/STS-LABS-PROJECTS/sts-j106) | Polysynths | Six-voice polysynth with one oscillator per voice and a stereo chorus |
| [STS-AJ](https://github.com/STS-LABS-PROJECTS/sts-aj) | Polysynths | Six-voice polysynth with a four-stage envelope and chord memory |
| **STS-W8** (this one) | Polysynths | Eight-voice 8-bit wavetable synthesizer |
| [STS-DXV](https://github.com/STS-LABS-PROJECTS/sts-dxv) | FM & digital | Six-operator FM synthesizer |
| [STS-TX8](https://github.com/STS-LABS-PROJECTS/sts-tx8) | FM & digital | Four-operator FM synthesizer with eight waveforms |
| [STS-CZ1](https://github.com/STS-LABS-PROJECTS/sts-cz1) | FM & digital | Phase-distortion polysynth |
| [STS-259](https://github.com/STS-LABS-PROJECTS/sts-259) | Complex oscillator | Complex-oscillator synthesizer with a wavefolder |
| [STS-808](https://github.com/STS-LABS-PROJECTS/sts-808) | Drum machines | Analog-style drum machine with a step sequencer and a groove generator |
| [STS-909](https://github.com/STS-LABS-PROJECTS/sts-909) | Drum machines | Hybrid drum machine with a step sequencer and a groove generator |

## Contributing

Issues and pull requests are welcome — bugs, ports, sounds, documentation. Start with
[CONTRIBUTING.md](CONTRIBUTING.md); the one rule that matters most: keep `node test/smoke.mjs` passing, and if a change
is *meant* to change the sound, update `test/expected.json` in the same pull request and say why.

## License

STS-W8 is free software: you can redistribute it and/or modify it under the terms of the **GNU General Public License,
version 3 or later** ([LICENSE](LICENSE)), with an additional permission to combine it with GSAP
([LICENSE-EXCEPTION.md](LICENSE-EXCEPTION.md)). Third-party components and their licences:
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Copyright © 2026 STS LABS by Stereotape Syndicate.

VST is a registered trademark of Steinberg Media Technologies GmbH. All other trademarks are the property of their
respective owners.

<br>

<div align="center"><sub><b>STS LABS</b> by Stereotape Syndicate · made for people who make music</sub></div>
