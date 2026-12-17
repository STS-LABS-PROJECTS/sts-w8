// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The voice engine: written first in GenExpr for the instrument's Max for Live version and translated to C++; this is
// now its source. tools/w8-render.cpp renders it without a host (see the README).
#pragma once
#include <vector>
#include <cmath>
#include <algorithm>

/** a buffer the engine reads and writes: channels × length, channel-major (Buffer: bound by the owner; Data: owned) */
struct GxBuf { double* data = nullptr; int len = 0; int ch = 1; };

class W8Gen
{
public:
  static constexpr int kNumIn = 1, kNumOut = 2, kNumParams = 72;
  W8Gen();
  /** all state as when gen~ compiles: Params to their defaults, Histories to their initial values, Data to zero, the noise seed */
  void reset(double fs);
  /** sets a Param by name (clamped as gen~ does); false if unknown */
  bool set(const char* name, double v);
  int paramIndex(const char* name) const;          // -1 if unknown
  void setIndex(int i, double v);                  // clamped
  double getIndex(int i) const;
  static const char* paramName(int i);
  /** binds a Buffer (by its gen~ name) to memory the owner keeps; false if unknown */
  bool bind(const char* name, double* data, int len, int ch = 1);
  GxBuf* data(const char* name);                   // a Data, or nullptr
  void tick(const double* in_, double* out_);

  double fs_ = 48000;
  double g_tab = 0.0;
  double g_upper = 1.0;
  double g_chr = 1.0;
  double g_oscw = 40.0;
  double g_subw = 0.0;
  double g_subm = 0.0;
  double g_subdet = 0.0;
  double g_osclv = 1.0;
  double g_sublv = 1.0;
  double g_e1w = 0.0;
  double g_e1f = 0.0;
  double g_cut = 1.0;
  double g_res = 0.0;
  double g_slope = 0.0;
  double g_rcomp = 0.0;
  double g_a1 = 0.0;
  double g_d1 = 0.5;
  double g_s1 = 0.0;
  double g_r1 = 0.3;
  double g_a2 = 0.0;
  double g_d2 = 0.5;
  double g_s2 = 1.0;
  double g_r2 = 0.25;
  double g_a3 = 0.0;
  double g_d3 = 0.3;
  double g_e3a = 0.0;
  double g_e3d = 0.0;
  double g_vlin = 0.0;
  double g_lfow = 0.0;
  double g_lfor = 0.45;
  double g_lfod = 0.0;
  double g_lfos = 0.0;
  double g_mwl = 0.0;
  double g_m_key_w = 0.0;
  double g_m_key_f = 0.0;
  double g_m_key_l = 0.0;
  double g_m_key_po = 0.0;
  double g_m_key_ps = 0.0;
  double g_m_vel_w = 0.0;
  double g_m_vel_f = 0.0;
  double g_m_vel_l = 0.0;
  double g_m_vel_po = 0.0;
  double g_m_vel_ps = 0.0;
  double g_m_mod_w = 0.0;
  double g_m_mod_f = 0.0;
  double g_m_mod_l = 0.0;
  double g_m_mod_po = 0.0;
  double g_m_mod_ps = 0.0;
  double g_m_tch_w = 0.0;
  double g_m_tch_f = 0.0;
  double g_m_tch_l = 0.0;
  double g_m_tch_po = 0.0;
  double g_m_tch_ps = 0.0;
  double g_m_bnd_w = 0.0;
  double g_m_bnd_f = 0.0;
  double g_m_bnd_l = 0.0;
  double g_m_bnd_po = 0.0;
  double g_m_bnd_ps = 0.0;
  double g_m_lfo_w = 0.0;
  double g_m_lfo_f = 0.0;
  double g_m_lfo_l = 0.0;
  double g_m_lfo_po = 0.0;
  double g_m_lfo_ps = 0.0;
  double g_glide = 0.0;
  double g_legato = 1.0;
  double g_tune = 0.0;
  double g_bend = 0.0;
  double g_bendv = 2.0;
  double g_vol = 1.0;
  double g_voices = 8.0;
  double g_wheel = 0.0;
  double g_touch = 0.0;
  double g_alive = 0.0;
  double g_scpos = 0.0;
  double g_inited = 0.0;
  double g_firp = 0.0;
  double g_fqp = 0.0;
  double g_lastk = 0.0;
  double g_gph = 0.0;
  double g_par = 0.0;
  double g_cvc = 0.0;
  double g_dcxl = 0.0;
  double g_dcyl = 0.0;
  std::vector<double> s_vs; GxBuf b_vs;
  std::vector<double> s_firl; GxBuf b_firl;
  std::vector<double> s_fqal; GxBuf b_fqal;
  GxBuf b_meter;
  GxBuf b_vtab;
  GxBuf b_rom;
private:
  unsigned int ns_ = 2463534242u;
  double noise_() { ns_ ^= ns_ << 13; ns_ ^= ns_ >> 17; ns_ ^= ns_ << 5; return ns_ / 2147483648.0 - 1.0; }
};
