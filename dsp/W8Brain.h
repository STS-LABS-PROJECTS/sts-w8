// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// What the M4L STS-W8's v8ui brain does that a plugin must do with its editor closed (ui/src/device.js — MONO
// with LEGATO, POLY with POLY VOICES, HOLD — and ui/src/device.js changed / midinote / bend / cc / touch): the eight voices, the
// voice table, the mod wheel and aftertouch. The plugin has no sequencer: every key plays the synth. It owns the buffers
// the engine reads and writes (meter, voice table) and binds the ROM it is given. One thread at a time.
#pragma once
#include "W8Gen.h"
#include "W8Params.h"

class W8Brain
{
public:
  explicit W8Brain(W8Gen& e);
  /** the engine's state as when gen~ compiles, then the brain's bufnames(): every parameter, the voices */
  void reset(double fs);
  void setParam(int idx, double uiValue);         // UI units (key as in ui/params.json)
  void midinote(int n, int v);                    // v = 0: note off
  void bend(double c);                            // −1 … 1
  void cc(int n, int v);
  void touch(int v);                              // channel aftertouch 0 … 127
  /** the ROM the engine reads (the shared one, or the instance's own copy holding its USER table) */
  void bindRom(double* rom, int len);
  void allNotesOff();
  double val(int idx) const { return mVals[idx]; }
  const double* meter() const { return mMeter; }
private:
  struct Key { int n; double v; };
  struct Voice { int note = -1; double vel = 0; int gate = 0; double at = 0, off = 0; };
  void forward(int idx);
  void changed(int idx);
  // ui/src/device.js
  int vmode() const;
  void put(int v, bool attack);
  void start(int v, int note, double vel);
  void stop(int v);
  bool active(int v) const;
  void mode();
  bool poly() const;
  int nvo() const;
  int oldestHeld(int n) const;
  void mono(const Key* k, bool strike);
  void polyOn(int n, double vel);
  void polyOff(int n);
  void down(int n, double vel);
  void up(int n);
  void keyOn(int n, double vel);
  void keyOff(int n);
  void holdChanged();
  void brainReset();
  void allOff();
  void removeKey(int n);
  void setGen(int i, double v) { if (i >= 0) mE.setIndex(i, v); }
  W8Gen& mE;
  double mVals[kNumParams];
  int mGen[kNumParams];
  int gBend = -1, gWheel = -1, gTouch = -1, gVoices = -1;
  Voice mV[kW8Voices]; double mClock = 0;
  Key mKeys[128]; int mNKeys = 0;
  bool mPhys[128];
  double mMeter[kW8MeterBuf] = {}, mVtab[kW8VtabBuf] = {};
};
