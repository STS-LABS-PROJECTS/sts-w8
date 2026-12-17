// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The parameter table (order = the host's parameter ids: append, never reorder). ui/params.json lists the same
// parameters for the interface: change both together.
#pragma once

enum EParam {
  kTab = 0, kOscw, kUpper, kChr, kSubm, kSubw, kSubdet, kOsclv, kSublv, kE1w, kCut, kRes, kE1f, kSlope, kRcomp, kA1, kD1, kS1, kR1, kA2, kD2, kS2, kR2, kA3, kD3, kE3a, kE3d, kVlin, kLfow, kLfor, kLfod, kLfos, kMwl, kMKeyW, kMKeyF, kMKeyL, kMKeyPo, kMKeyPs, kMVelW, kMVelF, kMVelL, kMVelPo, kMVelPs, kMModW, kMModF, kMModL, kMModPo, kMModPs, kMTchW, kMTchF, kMTchL, kMTchPo, kMTchPs, kMBndW, kMBndF, kMBndL, kMBndPo, kMBndPs, kMLfoW, kMLfoF, kMLfoL, kMLfoPo, kMLfoPs, kVmode, kPvoices, kLegato, kHold, kGlide, kBendv, kVol, kTune,
  kNumParams
};

struct W8ParamSpec { const char* key; const char* name; const char* shortName; double min, max, init;
  int nEnum; const char* const* enumLabels; const char* unit; const char* gen; double scale, off; };

static const char* const kE0[] = { "Bright Sweep", "Hollow", "Pulse Width", "Sync Saw", "Sync Square", "Resonant Low", "Resonant Band", "Vowels", "Choir", "Talk", "Drawbars", "Harmonic Walk", "Odd Even", "Comb", "Bells", "FM One", "FM Two", "Metal", "Fold", "Drive", "Bend", "Bits", "Steps", "Noise Bank", "Strings", "Brass", "Pluck", "Keys", "Bass", "Double Saw", "Ring", "Shapes", "User" };
static const char* const kE1[] = { "Off", "On" };
static const char* const kE2[] = { "Clean", "8-Bit", "Raw" };
static const char* const kE3[] = { "Off", "Offset", "Direct" };
static const char* const kE4[] = { "24 dB", "12 dB" };
static const char* const kE5[] = { "OSC Pitch", "SUB Pitch", "Both Pitch", "SUB Wave" };
static const char* const kE6[] = { "Curve", "Linear" };
static const char* const kE7[] = { "Triangle", "Ramp Down", "Ramp Up", "Square" };
static const char* const kE8[] = { "Free", "Key" };
static const char* const kE9[] = { "Mono", "Poly" };

static const W8ParamSpec kW8Params[kNumParams] = {
  { "tab", "Wavetable", "Table", 0.0, 32.0, 0.0, 33, kE0, "enum", "tab", 1.0, 0.0 },
  { "oscw", "OSC Wave", "OSC Wave", 0.0, 63.0, 40.0, 0, nullptr, "int", "oscw", 1.0, 0.0 },
  { "upper", "Upper Wavetable", "Upper", 0.0, 1.0, 1.0, 2, kE1, "enum", "upper", 1.0, 0.0 },
  { "chr", "Character", "Character", 0.0, 2.0, 1.0, 3, kE2, "enum", "chr", 1.0, 0.0 },
  { "subm", "SUB Mode", "SUB Mode", 0.0, 2.0, 0.0, 3, kE3, "enum", "subm", 1.0, 0.0 },
  { "subw", "SUB Wave", "SUB Wave", 0.0, 63.0, 0.0, 0, nullptr, "int", "subw", 1.0, 0.0 },
  { "subdet", "SUB Detune", "SUB Detune", 0.0, 100.0, 0.0, 0, nullptr, "pct", "subdet", 0.01, 0.0 },
  { "osclv", "OSC Level", "OSC Level", 0.0, 100.0, 100.0, 0, nullptr, "pct", "osclv", 0.01, 0.0 },
  { "sublv", "SUB Level", "SUB Level", 0.0, 100.0, 100.0, 0, nullptr, "pct", "sublv", 0.01, 0.0 },
  { "e1w", "ENV1 > Waves", "Env1>Waves", -100.0, 100.0, 0.0, 0, nullptr, "pct", "e1w", 0.01, 0.0 },
  { "cut", "Cutoff", "Cutoff", 0.0, 100.0, 100.0, 0, nullptr, "pct", "cut", 0.01, 0.0 },
  { "res", "Emphasis", "Emphasis", 0.0, 100.0, 0.0, 0, nullptr, "pct", "res", 0.01, 0.0 },
  { "e1f", "ENV1 > Filter", "Env1>Filter", -100.0, 100.0, 0.0, 0, nullptr, "pct", "e1f", 0.01, 0.0 },
  { "slope", "Filter Slope", "Slope", 0.0, 1.0, 0.0, 2, kE4, "enum", "slope", 1.0, 0.0 },
  { "rcomp", "Emphasis Compensation", "Emph Comp", 0.0, 100.0, 0.0, 0, nullptr, "pct", "rcomp", 0.01, 0.0 },
  { "a1", "ENV1 Attack", "Env1 A", 0.0, 100.0, 0.0, 0, nullptr, "pct", "a1", 0.01, 0.0 },
  { "d1", "ENV1 Decay", "Env1 D", 0.0, 100.0, 50.0, 0, nullptr, "pct", "d1", 0.01, 0.0 },
  { "s1", "ENV1 Sustain", "Env1 S", 0.0, 100.0, 0.0, 0, nullptr, "pct", "s1", 0.01, 0.0 },
  { "r1", "ENV1 Release", "Env1 R", 0.0, 100.0, 30.0, 0, nullptr, "pct", "r1", 0.01, 0.0 },
  { "a2", "ENV2 Attack", "Env2 A", 0.0, 100.0, 0.0, 0, nullptr, "pct", "a2", 0.01, 0.0 },
  { "d2", "ENV2 Decay", "Env2 D", 0.0, 100.0, 50.0, 0, nullptr, "pct", "d2", 0.01, 0.0 },
  { "s2", "ENV2 Sustain", "Env2 S", 0.0, 100.0, 100.0, 0, nullptr, "pct", "s2", 0.01, 0.0 },
  { "r2", "ENV2 Release", "Env2 R", 0.0, 100.0, 25.0, 0, nullptr, "pct", "r2", 0.01, 0.0 },
  { "a3", "ENV3 Attack", "Env3 A", 0.0, 100.0, 0.0, 0, nullptr, "pct", "a3", 0.01, 0.0 },
  { "d3", "ENV3 Decay", "Env3 D", 0.0, 100.0, 30.0, 0, nullptr, "pct", "d3", 0.01, 0.0 },
  { "e3a", "ENV3 Amount", "Env3 Amt", -100.0, 100.0, 0.0, 0, nullptr, "pct", "e3a", 0.01, 0.0 },
  { "e3d", "ENV3 Destination", "Env3 Dest", 0.0, 3.0, 0.0, 4, kE5, "enum", "e3d", 1.0, 0.0 },
  { "vlin", "VCA Law", "VCA Law", 0.0, 1.0, 0.0, 2, kE6, "enum", "vlin", 1.0, 0.0 },
  { "lfow", "LFO Wave", "LFO Wave", 0.0, 3.0, 0.0, 4, kE7, "enum", "lfow", 1.0, 0.0 },
  { "lfor", "LFO Rate", "LFO Rate", 0.0, 100.0, 45.0, 0, nullptr, "pct", "lfor", 0.01, 0.0 },
  { "lfod", "LFO Delay", "LFO Delay", 0.0, 100.0, 0.0, 0, nullptr, "pct", "lfod", 0.01, 0.0 },
  { "lfos", "LFO Sync", "LFO Sync", 0.0, 1.0, 0.0, 2, kE8, "enum", "lfos", 1.0, 0.0 },
  { "mwl", "Wheel > LFO Amount", "Wheel>LFO", 0.0, 100.0, 0.0, 0, nullptr, "pct", "mwl", 0.01, 0.0 },
  { "m_key_w", "Key > Waves", "Key>Waves", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_key_w", 0.01, 0.0 },
  { "m_key_f", "Key > Filter", "Key>Filter", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_key_f", 0.01, 0.0 },
  { "m_key_l", "Key > Loudness", "Key>Loudne", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_key_l", 0.01, 0.0 },
  { "m_key_po", "Key > OSC Pitch", "Key>OPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_key_po", 0.01, 0.0 },
  { "m_key_ps", "Key > SUB Pitch", "Key>SPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_key_ps", 0.01, 0.0 },
  { "m_vel_w", "Velocity > Waves", "Veloc>Waves", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_vel_w", 0.01, 0.0 },
  { "m_vel_f", "Velocity > Filter", "Veloc>Filter", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_vel_f", 0.01, 0.0 },
  { "m_vel_l", "Velocity > Loudness", "Veloc>Loudne", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_vel_l", 0.01, 0.0 },
  { "m_vel_po", "Velocity > OSC Pitch", "Veloc>OPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_vel_po", 0.01, 0.0 },
  { "m_vel_ps", "Velocity > SUB Pitch", "Veloc>SPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_vel_ps", 0.01, 0.0 },
  { "m_mod_w", "Mod Wheel > Waves", "Mod W>Waves", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_mod_w", 0.01, 0.0 },
  { "m_mod_f", "Mod Wheel > Filter", "Mod W>Filter", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_mod_f", 0.01, 0.0 },
  { "m_mod_l", "Mod Wheel > Loudness", "Mod W>Loudne", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_mod_l", 0.01, 0.0 },
  { "m_mod_po", "Mod Wheel > OSC Pitch", "Mod W>OPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_mod_po", 0.01, 0.0 },
  { "m_mod_ps", "Mod Wheel > SUB Pitch", "Mod W>SPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_mod_ps", 0.01, 0.0 },
  { "m_tch_w", "Touch > Waves", "Touch>Waves", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_tch_w", 0.01, 0.0 },
  { "m_tch_f", "Touch > Filter", "Touch>Filter", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_tch_f", 0.01, 0.0 },
  { "m_tch_l", "Touch > Loudness", "Touch>Loudne", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_tch_l", 0.01, 0.0 },
  { "m_tch_po", "Touch > OSC Pitch", "Touch>OPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_tch_po", 0.01, 0.0 },
  { "m_tch_ps", "Touch > SUB Pitch", "Touch>SPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_tch_ps", 0.01, 0.0 },
  { "m_bnd_w", "Bend > Waves", "Bend>Waves", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_bnd_w", 0.01, 0.0 },
  { "m_bnd_f", "Bend > Filter", "Bend>Filter", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_bnd_f", 0.01, 0.0 },
  { "m_bnd_l", "Bend > Loudness", "Bend>Loudne", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_bnd_l", 0.01, 0.0 },
  { "m_bnd_po", "Bend > OSC Pitch", "Bend>OPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_bnd_po", 0.01, 0.0 },
  { "m_bnd_ps", "Bend > SUB Pitch", "Bend>SPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_bnd_ps", 0.01, 0.0 },
  { "m_lfo_w", "LFO > Waves", "LFO>Waves", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_lfo_w", 0.01, 0.0 },
  { "m_lfo_f", "LFO > Filter", "LFO>Filter", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_lfo_f", 0.01, 0.0 },
  { "m_lfo_l", "LFO > Loudness", "LFO>Loudne", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_lfo_l", 0.01, 0.0 },
  { "m_lfo_po", "LFO > OSC Pitch", "LFO>OPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_lfo_po", 0.01, 0.0 },
  { "m_lfo_ps", "LFO > SUB Pitch", "LFO>SPitch", -100.0, 100.0, 0.0, 0, nullptr, "pct", "m_lfo_ps", 0.01, 0.0 },
  { "vmode", "Voice Mode", "Mode", 0.0, 1.0, 1.0, 2, kE9, "enum", nullptr, 1.0, 0.0 },
  { "pvoices", "Poly Voices", "Voices", 2.0, 8.0, 8.0, 0, nullptr, "int", nullptr, 1.0, 0.0 },
  { "legato", "Legato", "Legato", 0.0, 1.0, 1.0, 2, kE1, "enum", "legato", 1.0, 0.0 },
  { "hold", "Hold", "Hold", 0.0, 1.0, 0.0, 2, kE1, "enum", nullptr, 1.0, 0.0 },
  { "glide", "Glide", "Glide", 0.0, 100.0, 0.0, 0, nullptr, "pct", "glide", 0.01, 0.0 },
  { "bendv", "Bend Range", "Bend", 0.0, 12.0, 2.0, 0, nullptr, "int", "bendv", 1.0, 0.0 },
  { "vol", "Volume", "Volume", 0.0, 100.0, 25.0, 0, nullptr, "pct", "vol", 0.04, 0.0 },
  { "tune", "Master Tune", "Tune", -100.0, 100.0, 0.0, 0, nullptr, "pct", "tune", 0.01, 0.0 },
};

// the older plugin (with the sequencer): its parameter count, and where each of its parameters is now (−1: gone)
constexpr int kW8LegacyParams = 161;
static const int kW8LegacyMap[kW8LegacyParams] = { 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1 };

constexpr int kW8MeterLen = 640;
constexpr int kW8Voices = 8, kW8VtStride = 5, kW8MVoice = 0, kW8MVStride = 8;
constexpr int kW8RomTables = 33, kW8RomUser = 32, kW8RomWaves = 128, kW8RomLen = 128, kW8RomBlock = 704, kW8RomH = 63;
constexpr int kW8LvOff[7] = { 128, 384, 512, 576, 608, 640, 672 }, kW8LvN[7] = { 256, 128, 64, 32, 32, 32, 32 }, kW8LvH[7] = { 63, 32, 16, 8, 4, 2, 1 };
constexpr int kW8MeterBuf = 1024, kW8VtabBuf = 64;
