// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The voice engine: written first in GenExpr for the instrument's Max for Live version and translated to C++; this is
// now its source. tools/w8-render.cpp renders it without a host (see the README).
#include "W8Gen.h"
#include <cstring>
#include <cmath>
#include <algorithm>

static inline double gx_min(double a, double b) { return a < b ? a : (b < a ? b : a); }
static inline double gx_max(double a, double b) { return a > b ? a : (b > a ? b : a); }
static inline double gx_sign(double x) { return x > 0 ? 1.0 : x < 0 ? -1.0 : x; }
static inline double gx_clamp(double x, double a, double b) { return x < a ? a : x > b ? b : x; }
static inline double gx_mix(double a, double b, double t) { return a + (b - a) * t; }
static inline double gx_fract(double x) { return x - std::floor(x); }
static inline double gx_fixdenorm(double x) { return std::fabs(x) < 1e-30 ? 0.0 : x; }
static inline double gx_fixnan(double x) { return std::isfinite(x) ? x : 0.0; }
static inline double gx_peek(const GxBuf& b, double i, double c = 0)
{
  const double fi = std::floor(i), fc = std::floor(c);
  if (!b.data || fi < 0 || fi >= b.len || fc < 0 || fc >= b.ch) return 0.0;
  return b.data[(int) fc * b.len + (int) fi];
}
static inline void gx_poke(GxBuf& b, double v, double i, double c = 0)
{
  const double fi = std::floor(i), fc = std::floor(c);
  if (!b.data || fi < 0 || fi >= b.len || fc < 0 || fc >= b.ch) return;
  b.data[(int) fc * b.len + (int) fi] = v;
}
static inline double gx_dim(const GxBuf& b) { return b.data ? b.len : 0; }
static inline double gx_channels(const GxBuf& b) { return b.data ? b.ch : 0; }

static double f_wrapw(double v_x, double v_up)
{
  double v_r = 0;
v_r = gx_clamp(v_x, (0.0), (63.0));
if ((((v_up) > ((0.5))) ? 1.0 : 0.0)) {
v_r = (v_x - ((128.0) * std::floor((v_x / (128.0)))));
}
return v_r;
return 0;
}

static double f_lvn(double v_l)
{
return ((((((v_l) < ((0.5))) ? 1.0 : 0.0)) ? ((256.0)) : (((((((v_l) < ((1.5))) ? 1.0 : 0.0)) ? ((128.0)) : (((((((v_l) < ((2.5))) ? 1.0 : 0.0)) ? ((64.0)) : (((((((v_l) < ((3.5))) ? 1.0 : 0.0)) ? ((32.0)) : (((((((v_l) < ((4.5))) ? 1.0 : 0.0)) ? ((32.0)) : (((((((v_l) < ((5.5))) ? 1.0 : 0.0)) ? ((32.0)) : ((32.0)))))))))))))))))));
return 0;
}

static double f_lvo(double v_l)
{
return ((((((v_l) < ((0.5))) ? 1.0 : 0.0)) ? ((128.0)) : (((((((v_l) < ((1.5))) ? 1.0 : 0.0)) ? ((384.0)) : (((((((v_l) < ((2.5))) ? 1.0 : 0.0)) ? ((512.0)) : (((((((v_l) < ((3.5))) ? 1.0 : 0.0)) ? ((576.0)) : (((((((v_l) < ((4.5))) ? 1.0 : 0.0)) ? ((608.0)) : (((((((v_l) < ((5.5))) ? 1.0 : 0.0)) ? ((640.0)) : ((672.0)))))))))))))))))));
return 0;
}

static double f_softlim(double v_x)
{
  double v_a = 0;
v_a = std::fabs(v_x);
return (((((v_a) <= ((0.7))) ? 1.0 : 0.0)) ? (v_x) : ((((((((v_x) > ((0.0))) ? 1.0 : 0.0)) ? ((1.0)) : ((-(1.0))))) * (((0.7) + ((0.3) * std::tanh((((v_a - (0.7))) / (0.3)))))))));
return 0;
}

static const char* const kParamNames[72] = { "tab", "upper", "chr", "oscw", "subw", "subm", "subdet", "osclv", "sublv", "e1w", "e1f", "cut", "res", "slope", "rcomp", "a1", "d1", "s1", "r1", "a2", "d2", "s2", "r2", "a3", "d3", "e3a", "e3d", "vlin", "lfow", "lfor", "lfod", "lfos", "mwl", "m_key_w", "m_key_f", "m_key_l", "m_key_po", "m_key_ps", "m_vel_w", "m_vel_f", "m_vel_l", "m_vel_po", "m_vel_ps", "m_mod_w", "m_mod_f", "m_mod_l", "m_mod_po", "m_mod_ps", "m_tch_w", "m_tch_f", "m_tch_l", "m_tch_po", "m_tch_ps", "m_bnd_w", "m_bnd_f", "m_bnd_l", "m_bnd_po", "m_bnd_ps", "m_lfo_w", "m_lfo_f", "m_lfo_l", "m_lfo_po", "m_lfo_ps", "glide", "legato", "tune", "bend", "bendv", "vol", "voices", "wheel", "touch" };
static const double kParamMin[72] = { 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -1, -1, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -1, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 0.0, 0.0, -1, -1, 0.0, 0.0, 1.0, 0.0, 0.0 };
static const double kParamMax[72] = { 32.0, 1.0, 2.0, 63.0, 63.0, 2.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 3.0, 1.0, 3.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 12.0, 4.0, 8.0, 1.0, 1.0 };

W8Gen::W8Gen()
{
  s_vs.assign((size_t) 248 * 1, 0.0); b_vs.data = s_vs.data(); b_vs.len = 248; b_vs.ch = 1;
  s_firl.assign((size_t) 94 * 1, 0.0); b_firl.data = s_firl.data(); b_firl.len = 94; b_firl.ch = 1;
  s_fqal.assign((size_t) 30 * 1, 0.0); b_fqal.data = s_fqal.data(); b_fqal.len = 30; b_fqal.ch = 1;
}

void W8Gen::reset(double fs)
{
  fs_ = fs; ns_ = 2463534242u;
  g_tab = 0.0;
  g_upper = 1.0;
  g_chr = 1.0;
  g_oscw = 40.0;
  g_subw = 0.0;
  g_subm = 0.0;
  g_subdet = 0.0;
  g_osclv = 1.0;
  g_sublv = 1.0;
  g_e1w = 0.0;
  g_e1f = 0.0;
  g_cut = 1.0;
  g_res = 0.0;
  g_slope = 0.0;
  g_rcomp = 0.0;
  g_a1 = 0.0;
  g_d1 = 0.5;
  g_s1 = 0.0;
  g_r1 = 0.3;
  g_a2 = 0.0;
  g_d2 = 0.5;
  g_s2 = 1.0;
  g_r2 = 0.25;
  g_a3 = 0.0;
  g_d3 = 0.3;
  g_e3a = 0.0;
  g_e3d = 0.0;
  g_vlin = 0.0;
  g_lfow = 0.0;
  g_lfor = 0.45;
  g_lfod = 0.0;
  g_lfos = 0.0;
  g_mwl = 0.0;
  g_m_key_w = 0.0;
  g_m_key_f = 0.0;
  g_m_key_l = 0.0;
  g_m_key_po = 0.0;
  g_m_key_ps = 0.0;
  g_m_vel_w = 0.0;
  g_m_vel_f = 0.0;
  g_m_vel_l = 0.0;
  g_m_vel_po = 0.0;
  g_m_vel_ps = 0.0;
  g_m_mod_w = 0.0;
  g_m_mod_f = 0.0;
  g_m_mod_l = 0.0;
  g_m_mod_po = 0.0;
  g_m_mod_ps = 0.0;
  g_m_tch_w = 0.0;
  g_m_tch_f = 0.0;
  g_m_tch_l = 0.0;
  g_m_tch_po = 0.0;
  g_m_tch_ps = 0.0;
  g_m_bnd_w = 0.0;
  g_m_bnd_f = 0.0;
  g_m_bnd_l = 0.0;
  g_m_bnd_po = 0.0;
  g_m_bnd_ps = 0.0;
  g_m_lfo_w = 0.0;
  g_m_lfo_f = 0.0;
  g_m_lfo_l = 0.0;
  g_m_lfo_po = 0.0;
  g_m_lfo_ps = 0.0;
  g_glide = 0.0;
  g_legato = 1.0;
  g_tune = 0.0;
  g_bend = 0.0;
  g_bendv = 2.0;
  g_vol = 1.0;
  g_voices = 8.0;
  g_wheel = 0.0;
  g_touch = 0.0;
  g_alive = 0.0;
  g_scpos = 0.0;
  g_inited = 0.0;
  g_firp = 0.0;
  g_fqp = 0.0;
  g_lastk = 0.0;
  g_gph = 0.0;
  g_par = 0.0;
  g_cvc = 0.0;
  g_dcxl = 0.0;
  g_dcyl = 0.0;
  std::fill(s_vs.begin(), s_vs.end(), 0.0);
  std::fill(s_firl.begin(), s_firl.end(), 0.0);
  std::fill(s_fqal.begin(), s_fqal.end(), 0.0);
}

const char* W8Gen::paramName(int i) { return i >= 0 && i < kNumParams ? kParamNames[i] : nullptr; }
int W8Gen::paramIndex(const char* name) const { for (int i = 0; i < kNumParams; i++) if (!std::strcmp(name, kParamNames[i])) return i; return -1; }
void W8Gen::setIndex(int i, double v)
{
  if (i < 0 || i >= kNumParams) return;
  v = v < kParamMin[i] ? kParamMin[i] : v > kParamMax[i] ? kParamMax[i] : v;   // Math.min(max, Math.max(min, v))
  switch (i) { case 0: g_tab = v; break; case 1: g_upper = v; break; case 2: g_chr = v; break; case 3: g_oscw = v; break; case 4: g_subw = v; break; case 5: g_subm = v; break; case 6: g_subdet = v; break; case 7: g_osclv = v; break; case 8: g_sublv = v; break; case 9: g_e1w = v; break; case 10: g_e1f = v; break; case 11: g_cut = v; break; case 12: g_res = v; break; case 13: g_slope = v; break; case 14: g_rcomp = v; break; case 15: g_a1 = v; break; case 16: g_d1 = v; break; case 17: g_s1 = v; break; case 18: g_r1 = v; break; case 19: g_a2 = v; break; case 20: g_d2 = v; break; case 21: g_s2 = v; break; case 22: g_r2 = v; break; case 23: g_a3 = v; break; case 24: g_d3 = v; break; case 25: g_e3a = v; break; case 26: g_e3d = v; break; case 27: g_vlin = v; break; case 28: g_lfow = v; break; case 29: g_lfor = v; break; case 30: g_lfod = v; break; case 31: g_lfos = v; break; case 32: g_mwl = v; break; case 33: g_m_key_w = v; break; case 34: g_m_key_f = v; break; case 35: g_m_key_l = v; break; case 36: g_m_key_po = v; break; case 37: g_m_key_ps = v; break; case 38: g_m_vel_w = v; break; case 39: g_m_vel_f = v; break; case 40: g_m_vel_l = v; break; case 41: g_m_vel_po = v; break; case 42: g_m_vel_ps = v; break; case 43: g_m_mod_w = v; break; case 44: g_m_mod_f = v; break; case 45: g_m_mod_l = v; break; case 46: g_m_mod_po = v; break; case 47: g_m_mod_ps = v; break; case 48: g_m_tch_w = v; break; case 49: g_m_tch_f = v; break; case 50: g_m_tch_l = v; break; case 51: g_m_tch_po = v; break; case 52: g_m_tch_ps = v; break; case 53: g_m_bnd_w = v; break; case 54: g_m_bnd_f = v; break; case 55: g_m_bnd_l = v; break; case 56: g_m_bnd_po = v; break; case 57: g_m_bnd_ps = v; break; case 58: g_m_lfo_w = v; break; case 59: g_m_lfo_f = v; break; case 60: g_m_lfo_l = v; break; case 61: g_m_lfo_po = v; break; case 62: g_m_lfo_ps = v; break; case 63: g_glide = v; break; case 64: g_legato = v; break; case 65: g_tune = v; break; case 66: g_bend = v; break; case 67: g_bendv = v; break; case 68: g_vol = v; break; case 69: g_voices = v; break; case 70: g_wheel = v; break; case 71: g_touch = v; break; default: break; }
}
double W8Gen::getIndex(int i) const { switch (i) { case 0: return g_tab; case 1: return g_upper; case 2: return g_chr; case 3: return g_oscw; case 4: return g_subw; case 5: return g_subm; case 6: return g_subdet; case 7: return g_osclv; case 8: return g_sublv; case 9: return g_e1w; case 10: return g_e1f; case 11: return g_cut; case 12: return g_res; case 13: return g_slope; case 14: return g_rcomp; case 15: return g_a1; case 16: return g_d1; case 17: return g_s1; case 18: return g_r1; case 19: return g_a2; case 20: return g_d2; case 21: return g_s2; case 22: return g_r2; case 23: return g_a3; case 24: return g_d3; case 25: return g_e3a; case 26: return g_e3d; case 27: return g_vlin; case 28: return g_lfow; case 29: return g_lfor; case 30: return g_lfod; case 31: return g_lfos; case 32: return g_mwl; case 33: return g_m_key_w; case 34: return g_m_key_f; case 35: return g_m_key_l; case 36: return g_m_key_po; case 37: return g_m_key_ps; case 38: return g_m_vel_w; case 39: return g_m_vel_f; case 40: return g_m_vel_l; case 41: return g_m_vel_po; case 42: return g_m_vel_ps; case 43: return g_m_mod_w; case 44: return g_m_mod_f; case 45: return g_m_mod_l; case 46: return g_m_mod_po; case 47: return g_m_mod_ps; case 48: return g_m_tch_w; case 49: return g_m_tch_f; case 50: return g_m_tch_l; case 51: return g_m_tch_po; case 52: return g_m_tch_ps; case 53: return g_m_bnd_w; case 54: return g_m_bnd_f; case 55: return g_m_bnd_l; case 56: return g_m_bnd_po; case 57: return g_m_bnd_ps; case 58: return g_m_lfo_w; case 59: return g_m_lfo_f; case 60: return g_m_lfo_l; case 61: return g_m_lfo_po; case 62: return g_m_lfo_ps; case 63: return g_glide; case 64: return g_legato; case 65: return g_tune; case 66: return g_bend; case 67: return g_bendv; case 68: return g_vol; case 69: return g_voices; case 70: return g_wheel; case 71: return g_touch; default: return 0; } }
bool W8Gen::set(const char* name, double v) { const int i = paramIndex(name); if (i < 0) return false; setIndex(i, v); return true; }
bool W8Gen::bind(const char* name, double* data, int len, int ch)
{
  if (!std::strcmp(name, "meter")) { b_meter.data = data; b_meter.len = len; b_meter.ch = ch; return true; }
  if (!std::strcmp(name, "vtab")) { b_vtab.data = data; b_vtab.len = len; b_vtab.ch = ch; return true; }
  if (!std::strcmp(name, "rom")) { b_rom.data = data; b_rom.len = len; b_rom.ch = ch; return true; }
  return false;
}
GxBuf* W8Gen::data(const char* name)
{
  if (!std::strcmp(name, "vs")) return &b_vs;
  if (!std::strcmp(name, "firl")) return &b_firl;
  if (!std::strcmp(name, "fqal")) return &b_fqal;
  return nullptr;
}

void W8Gen::tick(const double* in_, double* out_)
{
  for (int k = 0; k < kNumOut; k++) out_[k] = 0;
  double v_fs = 0, v_osn = 0, v_fi = 0, v_wsl = 0, v_xcs = 0, v_q = 0, v_nv = 0, v_cm = 0, v_raw = 0, v_tb8 = 0, v_upr = 0, v_sm = 0, v_gsub = 0, v_gosc = 0, v_sdc = 0, v_e3dst = 0, v_ka1 = 0, v_ka2 = 0, v_ka3 = 0, v_kd1 = 0, v_kd2 = 0, v_kd3 = 0, v_kr1 = 0, v_kr2 = 0, v_gsec = 0, v_kgl = 0, v_lhz = 0, v_p_gph = 0, v_lw = 0, v_ldel = 0, v_lsc = 0, v_p_cvc = 0, v_cvup = 0, v_src_mod = 0, v_src_tch = 0, v_src_bnd = 0, v_p_par = 0, v_mix0 = 0, v_mix1 = 0, v_mix2 = 0, v_mix3 = 0, v_nact = 0, v_lk = 0, v_kk = 0, v_vb = 0, v_tvb = 0, v_vnote = 0, v_vvel = 0, v_vgate = 0, v_vtrig = 0, v_ltr0 = 0, v_gon0 = 0, v_act0 = 0, v_vpar = 0, v_act1 = 0, v_vrl = 0, v_vtg = 0, v_vpit = 0, v_vvl = 0, v_vtv = 0, v_e1 = 0, v_st1 = 0, v_e2 = 0, v_st2 = 0, v_e3 = 0, v_st3 = 0, v_vlp = 0, v_lp = 0, v_lv = 0, v_lfade = 0, v_src_lfo = 0, v_src_key = 0, v_src_vel = 0, v_pbs = 0, v_pe3 = 0, v_po = 0, v_ps = 0, v_fo = 0, v_fsb = 0, v_dto = 0, v_dts = 0, v_two = 0, v_tws = 0, v_cc = 0, v_hw1 = 0, v_fcz = 0, v_fcp = 0, v_flg = 0, v_fG = 0, v_ccl = 0, v_fk = 0, v_fcomp = 0, v_ga = 0, v_mvl = 0, v_avl = 0, v_gvel = 0, v_gmat = 0, v_gv = 0, v_lvo1 = 0, v_lvs1 = 0, v_ph1 = 0, v_ph2 = 0, v_w1 = 0, v_w2 = 0, v_wo1 = 0, v_wo2 = 0, v_xc1 = 0, v_xc2 = 0, v_z1 = 0, v_z2 = 0, v_z3 = 0, v_z4 = 0, v_yfb = 0, v_ya = 0, v_yb = 0, v_yc = 0, v_yd = 0, v_os = 0, v_nw1 = 0, v_nw2 = 0, v_dw1 = 0, v_dw2 = 0, v_xowa = 0, v_xoxf = 0, v_xowb = 0, v_xoba = 0, v_xobb = 0, v_xoN = 0, v_xox = 0, v_xoi1 = 0, v_xofr = 0, v_xoi0 = 0, v_xoi2 = 0, v_xoi3 = 0, v_xoa0 = 0, v_xoa1 = 0, v_xoa2 = 0, v_xoa3 = 0, v_xob0 = 0, v_xob1 = 0, v_xob2 = 0, v_xob3 = 0, v_xoy0 = 0, v_xoy1 = 0, v_xoy2 = 0, v_xoy3 = 0, v_xoc1 = 0, v_xoc2 = 0, v_xoc3 = 0, v_xoo = 0, v_xqwa = 0, v_xqxf = 0, v_xqwb = 0, v_xqba = 0, v_xqbb = 0, v_xqN = 0, v_xqx = 0, v_xqi1 = 0, v_xqfr = 0, v_xqi0 = 0, v_xqi2 = 0, v_xqi3 = 0, v_xqa0 = 0, v_xqa1 = 0, v_xqa2 = 0, v_xqa3 = 0, v_xqb0 = 0, v_xqb1 = 0, v_xqb2 = 0, v_xqb3 = 0, v_xqy0 = 0, v_xqy1 = 0, v_xqy2 = 0, v_xqy3 = 0, v_xqc1 = 0, v_xqc2 = 0, v_xqc3 = 0, v_xqo = 0, v_xswa = 0, v_xsxf = 0, v_xswb = 0, v_xsba = 0, v_xsbb = 0, v_xsN = 0, v_xsx = 0, v_xsi1 = 0, v_xsfr = 0, v_xsi0 = 0, v_xsi2 = 0, v_xsi3 = 0, v_xsa0 = 0, v_xsa1 = 0, v_xsa2 = 0, v_xsa3 = 0, v_xsb0 = 0, v_xsb1 = 0, v_xsb2 = 0, v_xsb3 = 0, v_xsy0 = 0, v_xsy1 = 0, v_xsy2 = 0, v_xsy3 = 0, v_xsc1 = 0, v_xsc2 = 0, v_xsc3 = 0, v_xso = 0, v_xrwa = 0, v_xrxf = 0, v_xrwb = 0, v_xrba = 0, v_xrbb = 0, v_xrN = 0, v_xrx = 0, v_xri1 = 0, v_xrfr = 0, v_xri0 = 0, v_xri2 = 0, v_xri3 = 0, v_xra0 = 0, v_xra1 = 0, v_xra2 = 0, v_xra3 = 0, v_xrb0 = 0, v_xrb1 = 0, v_xrb2 = 0, v_xrb3 = 0, v_xry0 = 0, v_xry1 = 0, v_xry2 = 0, v_xry3 = 0, v_xrc1 = 0, v_xrc2 = 0, v_xrc3 = 0, v_xro = 0, v_dac = 0, v_xin = 0, v_fu = 0, v_fv = 0, v_fy1 = 0, v_fy2 = 0, v_fy3 = 0, v_fy4 = 0, v_yv = 0, v_mb = 0, v_qa = 0, v_qs = 0, v_h0 = 0, v_qs2 = 0, v_h1 = 0, v_dq0 = 0, v_dq1 = 0, v_pa = 0, v_start = 0, v_so = 0, v_hg = 0, v_ha1 = 0, v_ha2 = 0, v_ha3 = 0, v_hv3 = 0, v_hv1 = 0, v_hv2 = 0, v_p_sc = 0;
if ((((g_alive) < ((0.5))) ? 1.0 : 0.0)) {
v_fs = fs_;
v_osn = (((((v_fs) < ((60000.0))) ? 1.0 : 0.0)) ? ((4.0)) : (((((((v_fs) < ((120000.0))) ? 1.0 : 0.0)) ? ((2.0)) : ((1.0))))));
v_fi = (v_fs * v_osn);
v_wsl = ((1.0) - std::exp(((-(1.0)) / (((0.005) * v_fi)))));
v_xcs = ((1.0) / (((0.003) * v_fi)));
if ((((g_inited) < ((0.5))) ? 1.0 : 0.0)) {
for (v_q = (0.0); (((v_q) < ((8.0))) ? 1.0 : 0.0); v_q += (1.0)) {
gx_poke(b_vs, (0.0), ((v_q * (31.0)) + (5.0)), (0.0));
}
g_inited = (1.0);
}
v_nv = gx_clamp(std::floor((g_voices + (0.5))), (1.0), (8.0));
v_cm = std::floor((g_chr + (0.5)));
v_raw = (((((v_cm) > ((1.5))) ? 1.0 : 0.0)) ? ((1.0)) : ((0.0)));
v_tb8 = (gx_clamp(std::floor((g_tab + (0.5))), (0.0), (32.0)) * (128.0));
v_upr = g_upper;
v_sm = std::floor((g_subm + (0.5)));
v_gsub = (((((v_sm) > ((0.5))) ? 1.0 : 0.0)) ? (g_sublv) : ((0.0)));
v_gosc = g_osclv;
v_sdc = (((((2400.0) * g_subdet) * g_subdet) * g_subdet) / (100.0));
v_e3dst = std::floor((g_e3d + (0.5)));
v_ka1 = ((1.0) - std::exp(((-(1.6094379124341003)) / ((((0.002) * std::pow((1500.0), g_a1)) * v_fs)))));
v_ka2 = ((1.0) - std::exp(((-(1.6094379124341003)) / ((((0.002) * std::pow((1500.0), g_a2)) * v_fs)))));
v_ka3 = ((1.0) - std::exp(((-(1.6094379124341003)) / ((((0.002) * std::pow((1500.0), g_a3)) * v_fs)))));
v_kd1 = (((((g_d1) >= ((0.995))) ? 1.0 : 0.0)) ? ((0.0)) : (((1.0) - std::exp(((-(4.6)) / ((((0.02) * std::pow((400.0), g_d1)) * v_fs)))))));
v_kd2 = (((((g_d2) >= ((0.995))) ? 1.0 : 0.0)) ? ((0.0)) : (((1.0) - std::exp(((-(4.6)) / ((((0.02) * std::pow((400.0), g_d2)) * v_fs)))))));
v_kd3 = ((1.0) - std::exp(((-(4.6)) / ((((0.02) * std::pow((400.0), g_d3)) * v_fs)))));
v_kr1 = (((((g_r1) >= ((0.995))) ? 1.0 : 0.0)) ? ((0.0)) : (((1.0) - std::exp(((-(4.6)) / ((((0.02) * std::pow((400.0), g_r1)) * v_fs)))))));
v_kr2 = (((((g_r2) >= ((0.995))) ? 1.0 : 0.0)) ? ((0.0)) : (((1.0) - std::exp(((-(4.6)) / ((((0.02) * std::pow((400.0), g_r2)) * v_fs)))))));
v_gsec = ((((1.5) * g_glide) * g_glide) / (2.3));
v_kgl = (((((v_gsec) <= ((0.0002))) ? 1.0 : 0.0)) ? ((1.0)) : (((1.0) - std::exp(((-(1.0)) / ((v_gsec * v_fs)))))));
v_lhz = ((0.3) * std::pow((40.0), g_lfor));
v_p_gph = (g_gph + (v_lhz / v_fs));
v_p_gph = (v_p_gph - std::floor(v_p_gph));
g_gph = v_p_gph;
v_lw = std::floor((g_lfow + (0.5)));
v_ldel = (((4.0) * g_lfod) * g_lfod);
v_lsc = (((1.0) - g_mwl) + (g_mwl * g_wheel));
v_p_cvc = (g_cvc + (1.0));
if ((((v_p_cvc) >= ((v_fs / (750.0)))) ? 1.0 : 0.0)) {
v_p_cvc = (0.0);
}
g_cvc = v_p_cvc;
v_cvup = (((((((((v_raw) < ((0.5))) ? 1.0 : 0.0)) || ((((v_p_cvc) < ((0.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0))) ? ((1.0)) : ((0.0)));
v_src_mod = g_wheel;
v_src_tch = g_touch;
v_src_bnd = g_bend;
v_p_par = g_par;
v_mix0 = (0.0);
v_mix1 = (0.0);
v_mix2 = (0.0);
v_mix3 = (0.0);
v_nact = (0.0);
v_lk = g_lastk;
for (v_kk = (0.0); (((v_kk) < ((8.0))) ? 1.0 : 0.0); v_kk += (1.0)) {
v_vb = (v_kk * (31.0));
v_tvb = (v_kk * (5.0));
v_vnote = gx_peek(b_vtab, v_tvb, (0.0));
v_vvel = gx_peek(b_vtab, (v_tvb + (1.0)), (0.0));
v_vgate = gx_peek(b_vtab, (v_tvb + (2.0)), (0.0));
v_vtrig = gx_peek(b_vtab, (v_tvb + (3.0)), (0.0));
v_ltr0 = gx_peek(b_vs, (v_vb + (1.0)), (0.0));
v_gon0 = gx_peek(b_vs, (v_vb + (0.0)), (0.0));
v_act0 = gx_peek(b_vs, (v_vb + (5.0)), (0.0));
v_vpar = v_p_par;
if ((((v_kk) < (v_nv)) ? 1.0 : 0.0)) {
if ((((v_vtrig) != (v_ltr0)) ? 1.0 : 0.0)) {
gx_poke(b_vs, v_vtrig, (v_vb + (1.0)), (0.0));
gx_poke(b_vs, v_vvel, (v_vb + (4.0)), (0.0));
gx_poke(b_vs, (1.0), (v_vb + (0.0)), (0.0));
gx_poke(b_vs, v_vnote, (v_vb + (2.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (6.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (7.0)), (0.0));
if (((((((g_glide) <= ((0.0))) ? 1.0 : 0.0)) || ((((v_act0) < ((0.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
gx_poke(b_vs, v_vnote, (v_vb + (3.0)), (0.0));
}
if ((((v_act0) < ((0.5))) ? 1.0 : 0.0)) {
gx_poke(b_vs, gx_fract((((0.6180339887) * v_kk) + (0.37))), (v_vb + (8.0)), (0.0));
gx_poke(b_vs, gx_fract((((0.7548776662) * v_kk) + (0.11))), (v_vb + (9.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (12.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (14.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (16.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (19.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (20.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (21.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (22.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (23.0)), (0.0));
gx_poke(b_vs, (-(1.0)), (v_vb + (24.0)), (0.0));
}
gx_poke(b_vs, (1.0), (v_vb + (13.0)), (0.0));
gx_poke(b_vs, (1.0), (v_vb + (15.0)), (0.0));
gx_poke(b_vs, (1.0), (v_vb + (17.0)), (0.0));
gx_poke(b_vs, (0.0), (v_vb + (18.0)), (0.0));
gx_poke(b_vs, (1.0), (v_vb + (5.0)), (0.0));
v_lk = v_kk;
} else if (((((((v_vgate) < ((0.5))) ? 1.0 : 0.0)) && ((((v_gon0) > ((0.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
gx_poke(b_vs, (0.0), (v_vb + (0.0)), (0.0));
gx_poke(b_vs, (1.0), (v_vb + (7.0)), (0.0));
gx_poke(b_vs, (4.0), (v_vb + (13.0)), (0.0));
gx_poke(b_vs, (4.0), (v_vb + (15.0)), (0.0));
} else if (((((((v_vgate) > ((0.5))) ? 1.0 : 0.0)) && ((((v_gon0) > ((0.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
gx_poke(b_vs, v_vnote, (v_vb + (2.0)), (0.0));
if ((((g_legato) < ((0.5))) ? 1.0 : 0.0)) {
gx_poke(b_vs, v_vnote, (v_vb + (3.0)), (0.0));
}
}
}
v_act1 = gx_peek(b_vs, (v_vb + (5.0)), (0.0));
if ((((v_act1) > ((0.5))) ? 1.0 : 0.0)) {
v_nact = (v_nact + (1.0));
v_vrl = gx_peek(b_vs, (v_vb + (7.0)), (0.0));
v_vtg = gx_peek(b_vs, (v_vb + (2.0)), (0.0));
v_vpit = gx_peek(b_vs, (v_vb + (3.0)), (0.0));
v_vvl = gx_peek(b_vs, (v_vb + (4.0)), (0.0));
v_vtv = gx_peek(b_vs, (v_vb + (6.0)), (0.0));
v_vpit = (v_vpit + (((v_vtg - v_vpit)) * v_kgl));
gx_poke(b_vs, v_vpit, (v_vb + (3.0)), (0.0));
gx_poke(b_vs, (v_vtv + ((1.0) / v_fs)), (v_vb + (6.0)), (0.0));
v_e1 = gx_peek(b_vs, (v_vb + (12.0)), (0.0));
v_st1 = gx_peek(b_vs, (v_vb + (13.0)), (0.0));
v_e2 = gx_peek(b_vs, (v_vb + (14.0)), (0.0));
v_st2 = gx_peek(b_vs, (v_vb + (15.0)), (0.0));
v_e3 = gx_peek(b_vs, (v_vb + (16.0)), (0.0));
v_st3 = gx_peek(b_vs, (v_vb + (17.0)), (0.0));
if (((((((v_st1) > ((0.5))) ? 1.0 : 0.0)) && ((((v_st1) < ((1.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
v_e1 = (v_e1 + ((((1.25) - v_e1)) * v_ka1));
if ((((v_e1) >= ((1.0))) ? 1.0 : 0.0)) {
v_e1 = (1.0);
v_st1 = (2.0);
}
} else if (((((((v_st1) > ((1.5))) ? 1.0 : 0.0)) && ((((v_st1) < ((2.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
v_e1 = (v_e1 + ((((g_s1 - (0.08)) - v_e1)) * v_kd1));
if ((((v_e1) <= (g_s1)) ? 1.0 : 0.0)) {
v_e1 = g_s1;
v_st1 = (3.0);
}
} else if ((((v_st1) > ((3.5))) ? 1.0 : 0.0)) {
v_e1 = (v_e1 + ((((-(0.05)) - v_e1)) * v_kr1));
if ((((v_e1) <= ((0.0))) ? 1.0 : 0.0)) {
v_e1 = (0.0);
v_st1 = (0.0);
}
}
if (((((((v_st2) > ((0.5))) ? 1.0 : 0.0)) && ((((v_st2) < ((1.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
v_e2 = (v_e2 + ((((1.25) - v_e2)) * v_ka2));
if ((((v_e2) >= ((1.0))) ? 1.0 : 0.0)) {
v_e2 = (1.0);
v_st2 = (2.0);
}
} else if (((((((v_st2) > ((1.5))) ? 1.0 : 0.0)) && ((((v_st2) < ((2.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
v_e2 = (v_e2 + ((((g_s2 - (0.08)) - v_e2)) * v_kd2));
if ((((v_e2) <= (g_s2)) ? 1.0 : 0.0)) {
v_e2 = g_s2;
v_st2 = (3.0);
}
} else if ((((v_st2) > ((3.5))) ? 1.0 : 0.0)) {
v_e2 = (v_e2 + ((((-(0.05)) - v_e2)) * v_kr2));
if ((((v_e2) <= ((0.0))) ? 1.0 : 0.0)) {
v_e2 = (0.0);
v_st2 = (0.0);
}
}
if (((((((v_st3) > ((0.5))) ? 1.0 : 0.0)) && ((((v_st3) < ((1.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
v_e3 = (v_e3 + ((((1.25) - v_e3)) * v_ka3));
if ((((v_e3) >= ((1.0))) ? 1.0 : 0.0)) {
v_e3 = (1.0);
v_st3 = (2.0);
}
} else if ((((v_st3) > ((1.5))) ? 1.0 : 0.0)) {
v_e3 = (v_e3 + ((((-(0.05)) - v_e3)) * v_kd3));
if ((((v_e3) <= ((0.0))) ? 1.0 : 0.0)) {
v_e3 = (0.0);
v_st3 = (0.0);
}
}
gx_poke(b_vs, v_e1, (v_vb + (12.0)), (0.0));
gx_poke(b_vs, v_st1, (v_vb + (13.0)), (0.0));
gx_poke(b_vs, v_e2, (v_vb + (14.0)), (0.0));
gx_poke(b_vs, v_st2, (v_vb + (15.0)), (0.0));
gx_poke(b_vs, v_e3, (v_vb + (16.0)), (0.0));
gx_poke(b_vs, v_st3, (v_vb + (17.0)), (0.0));
if (((((((v_vrl) > ((0.5))) ? 1.0 : 0.0)) && ((((v_st2) < ((0.5))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
gx_poke(b_vs, (0.0), (v_vb + (5.0)), (0.0));
}
v_vlp = (gx_peek(b_vs, (v_vb + (18.0)), (0.0)) + (v_lhz / v_fs));
v_vlp = (v_vlp - std::floor(v_vlp));
gx_poke(b_vs, v_vlp, (v_vb + (18.0)), (0.0));
v_lp = (((((g_lfos) > ((0.5))) ? 1.0 : 0.0)) ? (v_vlp) : (v_p_gph));
v_lv = (((((v_lw) < ((0.5))) ? 1.0 : 0.0)) ? (((1.0) - ((4.0) * std::fabs((v_lp - (0.5)))))) : (((((((v_lw) < ((1.5))) ? 1.0 : 0.0)) ? (((1.0) - ((2.0) * v_lp))) : (((((((v_lw) < ((2.5))) ? 1.0 : 0.0)) ? ((((2.0) * v_lp) - (1.0))) : (((((((v_lp) < ((0.5))) ? 1.0 : 0.0)) ? ((1.0)) : ((0.0))))))))))));
v_lfade = (((((v_ldel) <= ((0.001))) ? 1.0 : 0.0)) ? ((1.0)) : (gx_clamp((v_vtv / v_ldel), (0.0), (1.0))));
v_src_lfo = ((v_lv * v_lfade) * v_lsc);
v_src_key = (((v_vtg - (60.0))) / (60.0));
v_src_vel = v_vvl;
v_pbs = ((v_vpit + g_tune) + (g_bend * g_bendv));
v_pe3 = ((v_e3 * g_e3a) * (24.0));
v_po = ((v_pbs + ((12.0) * (((((((g_m_key_po * v_src_key) + (g_m_vel_po * v_src_vel)) + (g_m_mod_po * v_src_mod)) + (g_m_tch_po * v_src_tch)) + (g_m_bnd_po * v_src_bnd)) + (g_m_lfo_po * v_src_lfo))))) + (((((((((v_e3dst) == ((0.0))) ? 1.0 : 0.0)) || ((((v_e3dst) == ((2.0))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) ? (v_pe3) : ((0.0)))));
v_ps = (((v_pbs + v_sdc) + ((12.0) * (((((((g_m_key_ps * v_src_key) + (g_m_vel_ps * v_src_vel)) + (g_m_mod_ps * v_src_mod)) + (g_m_tch_ps * v_src_tch)) + (g_m_bnd_ps * v_src_bnd)) + (g_m_lfo_ps * v_src_lfo))))) + (((((((((v_e3dst) == ((1.0))) ? 1.0 : 0.0)) || ((((v_e3dst) == ((2.0))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) ? (v_pe3) : ((0.0)))));
v_fo = ((440.0) * std::pow((2.0), (((v_po - (69.0))) / (12.0))));
v_fsb = ((440.0) * std::pow((2.0), (((v_ps - (69.0))) / (12.0))));
v_dto = gx_min((v_fo / v_fi), (0.45));
v_dts = gx_min((v_fsb / v_fi), (0.45));
v_dto = (((((v_raw) > ((0.5))) ? 1.0 : 0.0)) ? ((std::floor((v_dto * (16777216.0))) / (16777216.0))) : (v_dto));
v_dts = (((((v_raw) > ((0.5))) ? 1.0 : 0.0)) ? ((std::floor((v_dts * (16777216.0))) / (16777216.0))) : (v_dts));
v_two = (g_oscw + ((64.0) * ((((((((g_e1w * v_e1) + (g_m_key_w * v_src_key)) + (g_m_vel_w * v_src_vel)) + (g_m_mod_w * v_src_mod)) + (g_m_tch_w * v_src_tch)) + (g_m_bnd_w * v_src_bnd)) + (g_m_lfo_w * v_src_lfo)))));
v_tws = ((((((((v_sm) < ((1.5))) ? 1.0 : 0.0)) ? (v_two) : ((0.0)))) + g_subw) + ((((((v_e3dst) == ((3.0))) ? 1.0 : 0.0)) ? ((((64.0) * g_e3a) * v_e3)) : ((0.0)))));
v_two = f_wrapw(v_two, v_upr);
v_tws = f_wrapw(v_tws, v_upr);
v_cc = ((g_cut + (g_e1f * v_e1)) + ((0.45454545454545453) * (((((((g_m_key_f * v_src_key) + (g_m_vel_f * v_src_vel)) + (g_m_mod_f * v_src_mod)) + (g_m_tch_f * v_src_tch)) + (g_m_bnd_f * v_src_bnd)) + (g_m_lfo_f * v_src_lfo)))));
v_hw1 = gx_peek(b_vs, (v_vb + (24.0)), (0.0));
if (((((((v_cvup) > ((0.5))) ? 1.0 : 0.0)) || ((((v_hw1) < ((0.0))) ? 1.0 : 0.0))) ? 1.0 : 0.0)) {
gx_poke(b_vs, v_two, (v_vb + (24.0)), (0.0));
gx_poke(b_vs, v_tws, (v_vb + (25.0)), (0.0));
gx_poke(b_vs, v_cc, (v_vb + (26.0)), (0.0));
}
v_two = gx_peek(b_vs, (v_vb + (24.0)), (0.0));
v_tws = gx_peek(b_vs, (v_vb + (25.0)), (0.0));
v_cc = gx_peek(b_vs, (v_vb + (26.0)), (0.0));
v_fcz = ((10.0) * std::pow((2.0), ((11.0) * gx_clamp(v_cc, (0.0), (1.05)))));
v_fcp = gx_min((v_fcz * (2.2989592227534716)), ((0.45) * v_fi));
v_flg = std::tan(((3.141592653589793 * v_fcp) / v_fi));
v_fG = (v_flg / (((1.0) + v_flg)));
v_ccl = gx_clamp((((v_cc - (0.3))) / (0.4)), (0.0), (1.0));
v_fk = (g_res * (((0.9) + ((((3.0) * v_ccl) * v_ccl) * (((3.0) - ((2.0) * v_ccl)))))));
v_fcomp = ((((1.0) + ((g_rcomp * v_fk) * (0.75)))) * (2.0));
v_ga = (((((g_vlin) > ((0.5))) ? 1.0 : 0.0)) ? (gx_max(v_e2, (0.0))) : (((((((v_e2) <= ((0.0))) ? 1.0 : 0.0)) ? ((0.0)) : (gx_max((0.0), (((std::pow((10.0), ((-(3.0000000000000000)) * std::pow(((1.0) - gx_min(v_e2, (1.0))), (1.6)))) - (0.0010000000000000000))) / (0.99900000000000000))))))));
v_mvl = g_m_vel_l;
v_avl = std::fabs(v_mvl);
v_gvel = (((1.0) - v_avl) + (v_avl * ((((((v_mvl) >= ((0.0))) ? 1.0 : 0.0)) ? (std::pow(v_vvl, (3.3))) : (std::pow(((1.0) - v_vvl), (3.3)))))));
v_gmat = gx_clamp(((((((1.0) + (g_m_key_l * v_src_key)) + (g_m_mod_l * v_src_mod)) + (g_m_tch_l * v_src_tch)) + (g_m_bnd_l * v_src_bnd)) + (g_m_lfo_l * v_src_lfo)), (0.0), (2.0));
v_gv = (((v_ga * v_gvel) * v_gmat) * (0.25));
v_lvo1 = gx_clamp(std::ceil(std::log2(gx_max((((64.0) * v_fo) / (((0.25) * v_fi))), (0.000001)))), (0.0), (6.0));
v_lvs1 = gx_clamp(std::ceil(std::log2(gx_max((((64.0) * v_fsb) / (((0.25) * v_fi))), (0.000001)))), (0.0), (6.0));
v_ph1 = gx_peek(b_vs, (v_vb + (8.0)), (0.0));
v_ph2 = gx_peek(b_vs, (v_vb + (9.0)), (0.0));
v_w1 = gx_peek(b_vs, (v_vb + (10.0)), (0.0));
v_w2 = gx_peek(b_vs, (v_vb + (11.0)), (0.0));
v_wo1 = gx_peek(b_vs, (v_vb + (27.0)), (0.0));
v_wo2 = gx_peek(b_vs, (v_vb + (28.0)), (0.0));
v_xc1 = gx_peek(b_vs, (v_vb + (29.0)), (0.0));
v_xc2 = gx_peek(b_vs, (v_vb + (30.0)), (0.0));
v_z1 = gx_peek(b_vs, (v_vb + (19.0)), (0.0));
v_z2 = gx_peek(b_vs, (v_vb + (20.0)), (0.0));
v_z3 = gx_peek(b_vs, (v_vb + (21.0)), (0.0));
v_z4 = gx_peek(b_vs, (v_vb + (22.0)), (0.0));
v_yfb = gx_peek(b_vs, (v_vb + (23.0)), (0.0));
if ((((v_act0) < ((0.5))) ? 1.0 : 0.0)) {
v_w1 = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (v_two) : (std::floor(v_two)));
v_w2 = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (v_tws) : (std::floor(v_tws)));
v_xc1 = (0.0);
v_xc2 = (0.0);
}
v_ya = (0.0);
v_yb = (0.0);
v_yc = (0.0);
v_yd = (0.0);
for (v_os = (0.0); (((v_os) < (v_osn)) ? 1.0 : 0.0); v_os += (1.0)) {
v_ph1 = (v_ph1 + v_dto);
if ((((v_ph1) >= ((1.0))) ? 1.0 : 0.0)) {
v_ph1 = (v_ph1 - std::floor(v_ph1));
if ((((v_cm) > ((0.5))) ? 1.0 : 0.0)) {
v_nw1 = std::floor(v_two);
if ((((v_nw1) != (std::floor(v_w1))) ? 1.0 : 0.0)) {
v_wo1 = std::floor(v_w1);
v_xc1 = (1.0);
}
v_w1 = v_nw1;
}
}
v_ph2 = (v_ph2 + v_dts);
if ((((v_ph2) >= ((1.0))) ? 1.0 : 0.0)) {
v_ph2 = (v_ph2 - std::floor(v_ph2));
if ((((v_cm) > ((0.5))) ? 1.0 : 0.0)) {
v_nw2 = std::floor(v_tws);
if ((((v_nw2) != (std::floor(v_w2))) ? 1.0 : 0.0)) {
v_wo2 = std::floor(v_w2);
v_xc2 = (1.0);
}
v_w2 = v_nw2;
}
}
if ((((v_cm) < ((0.5))) ? 1.0 : 0.0)) {
v_dw1 = (v_two - v_w1);
v_w1 = (((((std::fabs(v_dw1)) > ((32.0))) ? 1.0 : 0.0)) ? (v_two) : ((v_w1 + (v_dw1 * v_wsl))));
v_dw2 = (v_tws - v_w2);
v_w2 = (((((std::fabs(v_dw2)) > ((32.0))) ? 1.0 : 0.0)) ? (v_tws) : ((v_w2 + (v_dw2 * v_wsl))));
}
v_xowa = std::floor(v_w1);
v_xoxf = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? ((v_w1 - v_xowa)) : ((0.0)));
v_xowb = f_wrapw((v_xowa + (1.0)), v_upr);
v_xoba = (((v_tb8 + v_xowa)) * (704.0));
v_xobb = (((((v_xoxf) > ((0.0))) ? 1.0 : 0.0)) ? ((((v_tb8 + v_xowb)) * (704.0))) : (v_xoba));
v_xoN = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvn(v_lvo1)) : ((128.0)));
v_xoba = (v_xoba + ((((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvo(v_lvo1)) : ((0.0)))));
v_xobb = (v_xobb + ((((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvo(v_lvo1)) : ((0.0)))));
v_xox = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? ((v_ph1 * v_xoN)) : (std::floor((v_ph1 * (128.0)))));
v_xoi1 = std::floor(v_xox);
v_xofr = (v_xox - v_xoi1);
v_xoi0 = (((((v_xoi1) < ((0.5))) ? 1.0 : 0.0)) ? (((v_xoi1 + v_xoN) - (1.0))) : ((v_xoi1 - (1.0))));
v_xoi2 = ((((((v_xoi1 + (1.0))) >= (v_xoN)) ? 1.0 : 0.0)) ? (((v_xoi1 + (1.0)) - v_xoN)) : ((v_xoi1 + (1.0))));
v_xoi3 = ((((((v_xoi1 + (2.0))) >= (v_xoN)) ? 1.0 : 0.0)) ? (((v_xoi1 + (2.0)) - v_xoN)) : ((v_xoi1 + (2.0))));
v_xoa0 = gx_peek(b_rom, (v_xoba + v_xoi0), (0.0));
v_xoa1 = gx_peek(b_rom, (v_xoba + v_xoi1), (0.0));
v_xoa2 = gx_peek(b_rom, (v_xoba + v_xoi2), (0.0));
v_xoa3 = gx_peek(b_rom, (v_xoba + v_xoi3), (0.0));
v_xob0 = gx_peek(b_rom, (v_xobb + v_xoi0), (0.0));
v_xob1 = gx_peek(b_rom, (v_xobb + v_xoi1), (0.0));
v_xob2 = gx_peek(b_rom, (v_xobb + v_xoi2), (0.0));
v_xob3 = gx_peek(b_rom, (v_xobb + v_xoi3), (0.0));
v_xoy0 = (v_xoa0 + (((v_xob0 - v_xoa0)) * v_xoxf));
v_xoy1 = (v_xoa1 + (((v_xob1 - v_xoa1)) * v_xoxf));
v_xoy2 = (v_xoa2 + (((v_xob2 - v_xoa2)) * v_xoxf));
v_xoy3 = (v_xoa3 + (((v_xob3 - v_xoa3)) * v_xoxf));
v_xoc1 = ((0.5) * ((v_xoy2 - v_xoy0)));
v_xoc2 = (((v_xoy0 - ((2.5) * v_xoy1)) + ((2.0) * v_xoy2)) - ((0.5) * v_xoy3));
v_xoc3 = (((0.5) * ((v_xoy3 - v_xoy0))) + ((1.5) * ((v_xoy1 - v_xoy2))));
v_xoo = ((((((((v_xoc3 * v_xofr) + v_xoc2)) * v_xofr) + v_xoc1)) * v_xofr) + v_xoy1);
if ((((v_xc1) > ((0.0))) ? 1.0 : 0.0)) {
v_xqwa = std::floor(v_wo1);
v_xqxf = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? ((v_wo1 - v_xqwa)) : ((0.0)));
v_xqwb = f_wrapw((v_xqwa + (1.0)), v_upr);
v_xqba = (((v_tb8 + v_xqwa)) * (704.0));
v_xqbb = (((((v_xqxf) > ((0.0))) ? 1.0 : 0.0)) ? ((((v_tb8 + v_xqwb)) * (704.0))) : (v_xqba));
v_xqN = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvn(v_lvo1)) : ((128.0)));
v_xqba = (v_xqba + ((((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvo(v_lvo1)) : ((0.0)))));
v_xqbb = (v_xqbb + ((((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvo(v_lvo1)) : ((0.0)))));
v_xqx = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? ((v_ph1 * v_xqN)) : (std::floor((v_ph1 * (128.0)))));
v_xqi1 = std::floor(v_xqx);
v_xqfr = (v_xqx - v_xqi1);
v_xqi0 = (((((v_xqi1) < ((0.5))) ? 1.0 : 0.0)) ? (((v_xqi1 + v_xqN) - (1.0))) : ((v_xqi1 - (1.0))));
v_xqi2 = ((((((v_xqi1 + (1.0))) >= (v_xqN)) ? 1.0 : 0.0)) ? (((v_xqi1 + (1.0)) - v_xqN)) : ((v_xqi1 + (1.0))));
v_xqi3 = ((((((v_xqi1 + (2.0))) >= (v_xqN)) ? 1.0 : 0.0)) ? (((v_xqi1 + (2.0)) - v_xqN)) : ((v_xqi1 + (2.0))));
v_xqa0 = gx_peek(b_rom, (v_xqba + v_xqi0), (0.0));
v_xqa1 = gx_peek(b_rom, (v_xqba + v_xqi1), (0.0));
v_xqa2 = gx_peek(b_rom, (v_xqba + v_xqi2), (0.0));
v_xqa3 = gx_peek(b_rom, (v_xqba + v_xqi3), (0.0));
v_xqb0 = gx_peek(b_rom, (v_xqbb + v_xqi0), (0.0));
v_xqb1 = gx_peek(b_rom, (v_xqbb + v_xqi1), (0.0));
v_xqb2 = gx_peek(b_rom, (v_xqbb + v_xqi2), (0.0));
v_xqb3 = gx_peek(b_rom, (v_xqbb + v_xqi3), (0.0));
v_xqy0 = (v_xqa0 + (((v_xqb0 - v_xqa0)) * v_xqxf));
v_xqy1 = (v_xqa1 + (((v_xqb1 - v_xqa1)) * v_xqxf));
v_xqy2 = (v_xqa2 + (((v_xqb2 - v_xqa2)) * v_xqxf));
v_xqy3 = (v_xqa3 + (((v_xqb3 - v_xqa3)) * v_xqxf));
v_xqc1 = ((0.5) * ((v_xqy2 - v_xqy0)));
v_xqc2 = (((v_xqy0 - ((2.5) * v_xqy1)) + ((2.0) * v_xqy2)) - ((0.5) * v_xqy3));
v_xqc3 = (((0.5) * ((v_xqy3 - v_xqy0))) + ((1.5) * ((v_xqy1 - v_xqy2))));
v_xqo = ((((((((v_xqc3 * v_xqfr) + v_xqc2)) * v_xqfr) + v_xqc1)) * v_xqfr) + v_xqy1);
v_xoo = (v_xoo + (((v_xqo - v_xoo)) * v_xc1));
v_xc1 = gx_max((0.0), (v_xc1 - v_xcs));
}
v_xswa = std::floor(v_w2);
v_xsxf = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? ((v_w2 - v_xswa)) : ((0.0)));
v_xswb = f_wrapw((v_xswa + (1.0)), v_upr);
v_xsba = (((v_tb8 + v_xswa)) * (704.0));
v_xsbb = (((((v_xsxf) > ((0.0))) ? 1.0 : 0.0)) ? ((((v_tb8 + v_xswb)) * (704.0))) : (v_xsba));
v_xsN = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvn(v_lvs1)) : ((128.0)));
v_xsba = (v_xsba + ((((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvo(v_lvs1)) : ((0.0)))));
v_xsbb = (v_xsbb + ((((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvo(v_lvs1)) : ((0.0)))));
v_xsx = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? ((v_ph2 * v_xsN)) : (std::floor((v_ph2 * (128.0)))));
v_xsi1 = std::floor(v_xsx);
v_xsfr = (v_xsx - v_xsi1);
v_xsi0 = (((((v_xsi1) < ((0.5))) ? 1.0 : 0.0)) ? (((v_xsi1 + v_xsN) - (1.0))) : ((v_xsi1 - (1.0))));
v_xsi2 = ((((((v_xsi1 + (1.0))) >= (v_xsN)) ? 1.0 : 0.0)) ? (((v_xsi1 + (1.0)) - v_xsN)) : ((v_xsi1 + (1.0))));
v_xsi3 = ((((((v_xsi1 + (2.0))) >= (v_xsN)) ? 1.0 : 0.0)) ? (((v_xsi1 + (2.0)) - v_xsN)) : ((v_xsi1 + (2.0))));
v_xsa0 = gx_peek(b_rom, (v_xsba + v_xsi0), (0.0));
v_xsa1 = gx_peek(b_rom, (v_xsba + v_xsi1), (0.0));
v_xsa2 = gx_peek(b_rom, (v_xsba + v_xsi2), (0.0));
v_xsa3 = gx_peek(b_rom, (v_xsba + v_xsi3), (0.0));
v_xsb0 = gx_peek(b_rom, (v_xsbb + v_xsi0), (0.0));
v_xsb1 = gx_peek(b_rom, (v_xsbb + v_xsi1), (0.0));
v_xsb2 = gx_peek(b_rom, (v_xsbb + v_xsi2), (0.0));
v_xsb3 = gx_peek(b_rom, (v_xsbb + v_xsi3), (0.0));
v_xsy0 = (v_xsa0 + (((v_xsb0 - v_xsa0)) * v_xsxf));
v_xsy1 = (v_xsa1 + (((v_xsb1 - v_xsa1)) * v_xsxf));
v_xsy2 = (v_xsa2 + (((v_xsb2 - v_xsa2)) * v_xsxf));
v_xsy3 = (v_xsa3 + (((v_xsb3 - v_xsa3)) * v_xsxf));
v_xsc1 = ((0.5) * ((v_xsy2 - v_xsy0)));
v_xsc2 = (((v_xsy0 - ((2.5) * v_xsy1)) + ((2.0) * v_xsy2)) - ((0.5) * v_xsy3));
v_xsc3 = (((0.5) * ((v_xsy3 - v_xsy0))) + ((1.5) * ((v_xsy1 - v_xsy2))));
v_xso = ((((((((v_xsc3 * v_xsfr) + v_xsc2)) * v_xsfr) + v_xsc1)) * v_xsfr) + v_xsy1);
if ((((v_xc2) > ((0.0))) ? 1.0 : 0.0)) {
v_xrwa = std::floor(v_wo2);
v_xrxf = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? ((v_wo2 - v_xrwa)) : ((0.0)));
v_xrwb = f_wrapw((v_xrwa + (1.0)), v_upr);
v_xrba = (((v_tb8 + v_xrwa)) * (704.0));
v_xrbb = (((((v_xrxf) > ((0.0))) ? 1.0 : 0.0)) ? ((((v_tb8 + v_xrwb)) * (704.0))) : (v_xrba));
v_xrN = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvn(v_lvs1)) : ((128.0)));
v_xrba = (v_xrba + ((((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvo(v_lvs1)) : ((0.0)))));
v_xrbb = (v_xrbb + ((((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? (f_lvo(v_lvs1)) : ((0.0)))));
v_xrx = (((((v_cm) < ((0.5))) ? 1.0 : 0.0)) ? ((v_ph2 * v_xrN)) : (std::floor((v_ph2 * (128.0)))));
v_xri1 = std::floor(v_xrx);
v_xrfr = (v_xrx - v_xri1);
v_xri0 = (((((v_xri1) < ((0.5))) ? 1.0 : 0.0)) ? (((v_xri1 + v_xrN) - (1.0))) : ((v_xri1 - (1.0))));
v_xri2 = ((((((v_xri1 + (1.0))) >= (v_xrN)) ? 1.0 : 0.0)) ? (((v_xri1 + (1.0)) - v_xrN)) : ((v_xri1 + (1.0))));
v_xri3 = ((((((v_xri1 + (2.0))) >= (v_xrN)) ? 1.0 : 0.0)) ? (((v_xri1 + (2.0)) - v_xrN)) : ((v_xri1 + (2.0))));
v_xra0 = gx_peek(b_rom, (v_xrba + v_xri0), (0.0));
v_xra1 = gx_peek(b_rom, (v_xrba + v_xri1), (0.0));
v_xra2 = gx_peek(b_rom, (v_xrba + v_xri2), (0.0));
v_xra3 = gx_peek(b_rom, (v_xrba + v_xri3), (0.0));
v_xrb0 = gx_peek(b_rom, (v_xrbb + v_xri0), (0.0));
v_xrb1 = gx_peek(b_rom, (v_xrbb + v_xri1), (0.0));
v_xrb2 = gx_peek(b_rom, (v_xrbb + v_xri2), (0.0));
v_xrb3 = gx_peek(b_rom, (v_xrbb + v_xri3), (0.0));
v_xry0 = (v_xra0 + (((v_xrb0 - v_xra0)) * v_xrxf));
v_xry1 = (v_xra1 + (((v_xrb1 - v_xra1)) * v_xrxf));
v_xry2 = (v_xra2 + (((v_xrb2 - v_xra2)) * v_xrxf));
v_xry3 = (v_xra3 + (((v_xrb3 - v_xra3)) * v_xrxf));
v_xrc1 = ((0.5) * ((v_xry2 - v_xry0)));
v_xrc2 = (((v_xry0 - ((2.5) * v_xry1)) + ((2.0) * v_xry2)) - ((0.5) * v_xry3));
v_xrc3 = (((0.5) * ((v_xry3 - v_xry0))) + ((1.5) * ((v_xry1 - v_xry2))));
v_xro = ((((((((v_xrc3 * v_xrfr) + v_xrc2)) * v_xrfr) + v_xrc1)) * v_xrfr) + v_xry1);
v_xso = (v_xso + (((v_xro - v_xso)) * v_xc2));
v_xc2 = gx_max((0.0), (v_xc2 - v_xcs));
}
v_vpar = ((1.0) - v_vpar);
v_dac = (((((v_vpar) > ((0.5))) ? 1.0 : 0.0)) ? ((v_xoo * v_gosc)) : ((v_xso * v_gsub)));
v_dac = (std::floor(((v_dac * (127.0)) + (0.5))) / (127.0));
v_xin = (((((v_raw) > ((0.5))) ? 1.0 : 0.0)) ? (((2.0) * v_dac)) : (((v_xoo * v_gosc) + (v_xso * v_gsub))));
v_fu = std::tanh((((0.5) * v_xin) - (v_fk * v_yfb)));
v_fv = (((v_fu - v_z1)) * v_fG);
v_fy1 = (v_fv + v_z1);
v_z1 = (v_fy1 + v_fv);
v_fv = (((v_fy1 - v_z2)) * v_fG);
v_fy2 = (v_fv + v_z2);
v_z2 = (v_fy2 + v_fv);
v_fv = (((v_fy2 - v_z3)) * v_fG);
v_fy3 = (v_fv + v_z3);
v_z3 = (v_fy3 + v_fv);
v_fv = (((v_fy3 - v_z4)) * v_fG);
v_fy4 = (v_fv + v_z4);
v_z4 = (v_fy4 + v_fv);
v_yfb = v_fy4;
v_yv = ((((((((g_slope) > ((0.5))) ? 1.0 : 0.0)) ? (v_fy2) : (v_fy4))) * v_fcomp) * v_gv);
if ((((v_os) < ((0.5))) ? 1.0 : 0.0)) {
v_ya = v_yv;
} else if ((((v_os) < ((1.5))) ? 1.0 : 0.0)) {
v_yb = v_yv;
} else if ((((v_os) < ((2.5))) ? 1.0 : 0.0)) {
v_yc = v_yv;
} else {
v_yd = v_yv;
}
}
gx_poke(b_vs, v_ph1, (v_vb + (8.0)), (0.0));
gx_poke(b_vs, v_ph2, (v_vb + (9.0)), (0.0));
gx_poke(b_vs, v_w1, (v_vb + (10.0)), (0.0));
gx_poke(b_vs, v_w2, (v_vb + (11.0)), (0.0));
gx_poke(b_vs, v_wo1, (v_vb + (27.0)), (0.0));
gx_poke(b_vs, v_wo2, (v_vb + (28.0)), (0.0));
gx_poke(b_vs, v_xc1, (v_vb + (29.0)), (0.0));
gx_poke(b_vs, v_xc2, (v_vb + (30.0)), (0.0));
gx_poke(b_vs, v_z1, (v_vb + (19.0)), (0.0));
gx_poke(b_vs, v_z2, (v_vb + (20.0)), (0.0));
gx_poke(b_vs, v_z3, (v_vb + (21.0)), (0.0));
gx_poke(b_vs, v_z4, (v_vb + (22.0)), (0.0));
gx_poke(b_vs, v_yfb, (v_vb + (23.0)), (0.0));
v_mix0 = (v_mix0 + v_ya);
v_mix1 = (v_mix1 + v_yb);
v_mix2 = (v_mix2 + v_yc);
v_mix3 = (v_mix3 + v_yd);
v_mb = ((0.0) + (v_kk * (8.0)));
gx_poke(b_meter, (v_gv / (0.25)), v_mb, (0.0));
gx_poke(b_meter, v_e1, (v_mb + (1.0)), (0.0));
gx_poke(b_meter, v_e3, (v_mb + (2.0)), (0.0));
gx_poke(b_meter, v_w1, (v_mb + (3.0)), (0.0));
gx_poke(b_meter, v_w2, (v_mb + (4.0)), (0.0));
gx_poke(b_meter, v_fo, (v_mb + (5.0)), (0.0));
gx_poke(b_meter, v_fcz, (v_mb + (6.0)), (0.0));
gx_poke(b_meter, v_src_lfo, (v_mb + (7.0)), (0.0));
} else {
v_mb = ((0.0) + (v_kk * (8.0)));
gx_poke(b_meter, (0.0), v_mb, (0.0));
}
}
g_par = ((((((std::fmod(v_osn, (2.0)))) > ((0.5))) ? 1.0 : 0.0)) ? (((1.0) - v_p_par)) : (v_p_par));
g_lastk = v_lk;
v_qa = std::fmod(((g_fqp + (1.0))), (15.0));
gx_poke(b_fqal, v_mix0, v_qa, (0.0));
gx_poke(b_fqal, v_mix0, (v_qa + (15.0)), (0.0));
v_qa = std::fmod(((v_qa + (1.0))), (15.0));
gx_poke(b_fqal, v_mix1, v_qa, (0.0));
gx_poke(b_fqal, v_mix1, (v_qa + (15.0)), (0.0));
v_qs = (v_qa + (1.0));
v_h0 = (((((((((0.0057584616084250233) * gx_peek(b_fqal, (v_qs + (2.0)), (0.0))) + ((-(0.048720975300308715)) * gx_peek(b_fqal, (v_qs + (4.0)), (0.0)))) + ((0.29296174238082340) * gx_peek(b_fqal, (v_qs + (6.0)), (0.0)))) + ((0.50000154262212038) * gx_peek(b_fqal, (v_qs + (7.0)), (0.0)))) + ((0.29296174238082345) * gx_peek(b_fqal, (v_qs + (8.0)), (0.0)))) + ((-(0.048720975300308743)) * gx_peek(b_fqal, (v_qs + (10.0)), (0.0)))) + ((0.0057584616084250285) * gx_peek(b_fqal, (v_qs + (12.0)), (0.0)))));
v_qa = std::fmod(((v_qa + (1.0))), (15.0));
gx_poke(b_fqal, v_mix2, v_qa, (0.0));
gx_poke(b_fqal, v_mix2, (v_qa + (15.0)), (0.0));
v_qa = std::fmod(((v_qa + (1.0))), (15.0));
gx_poke(b_fqal, v_mix3, v_qa, (0.0));
gx_poke(b_fqal, v_mix3, (v_qa + (15.0)), (0.0));
v_qs2 = (v_qa + (1.0));
v_h1 = (((((((((0.0057584616084250233) * gx_peek(b_fqal, (v_qs2 + (2.0)), (0.0))) + ((-(0.048720975300308715)) * gx_peek(b_fqal, (v_qs2 + (4.0)), (0.0)))) + ((0.29296174238082340) * gx_peek(b_fqal, (v_qs2 + (6.0)), (0.0)))) + ((0.50000154262212038) * gx_peek(b_fqal, (v_qs2 + (7.0)), (0.0)))) + ((0.29296174238082345) * gx_peek(b_fqal, (v_qs2 + (8.0)), (0.0)))) + ((-(0.048720975300308743)) * gx_peek(b_fqal, (v_qs2 + (10.0)), (0.0)))) + ((0.0057584616084250285) * gx_peek(b_fqal, (v_qs2 + (12.0)), (0.0)))));
g_fqp = v_qa;
v_dq0 = (((((v_osn) > ((2.5))) ? 1.0 : 0.0)) ? (v_h0) : (v_mix0));
v_dq1 = (((((v_osn) > ((2.5))) ? 1.0 : 0.0)) ? (v_h1) : (v_mix1));
v_pa = std::fmod(((g_firp + (1.0))), (47.0));
gx_poke(b_firl, v_dq0, v_pa, (0.0));
gx_poke(b_firl, v_dq0, (v_pa + (47.0)), (0.0));
v_pa = std::fmod(((v_pa + (1.0))), (47.0));
gx_poke(b_firl, v_dq1, v_pa, (0.0));
gx_poke(b_firl, v_dq1, (v_pa + (47.0)), (0.0));
g_firp = v_pa;
v_start = (v_pa + (1.0));
v_so = ((((((((((((((((((((((((0.00010451055827103651) * gx_peek(b_firl, (v_start + (2.0)), (0.0))) + ((-(0.00049581885120414968)) * gx_peek(b_firl, (v_start + (4.0)), (0.0)))) + ((0.0013718065034654988) * gx_peek(b_firl, (v_start + (6.0)), (0.0)))) + ((-(0.0030522379666525598)) * gx_peek(b_firl, (v_start + (8.0)), (0.0)))) + ((0.0059963595749628236) * gx_peek(b_firl, (v_start + (10.0)), (0.0)))) + ((-(0.010847625757932812)) * gx_peek(b_firl, (v_start + (12.0)), (0.0)))) + ((0.018581654022125804) * gx_peek(b_firl, (v_start + (14.0)), (0.0)))) + ((-(0.030992063476643916)) * gx_peek(b_firl, (v_start + (16.0)), (0.0)))) + ((0.052465979242486326) * gx_peek(b_firl, (v_start + (18.0)), (0.0)))) + ((-(0.099016831949696085)) * gx_peek(b_firl, (v_start + (20.0)), (0.0)))) + ((0.31588379840625153) * gx_peek(b_firl, (v_start + (22.0)), (0.0)))) + ((0.50000093938913315) * gx_peek(b_firl, (v_start + (23.0)), (0.0)))) + ((0.31588379840625158) * gx_peek(b_firl, (v_start + (24.0)), (0.0)))) + ((-(0.099016831949696071)) * gx_peek(b_firl, (v_start + (26.0)), (0.0)))) + ((0.052465979242486339) * gx_peek(b_firl, (v_start + (28.0)), (0.0)))) + ((-(0.030992063476643916)) * gx_peek(b_firl, (v_start + (30.0)), (0.0)))) + ((0.018581654022125808) * gx_peek(b_firl, (v_start + (32.0)), (0.0)))) + ((-(0.010847625757932808)) * gx_peek(b_firl, (v_start + (34.0)), (0.0)))) + ((0.0059963595749628271) * gx_peek(b_firl, (v_start + (36.0)), (0.0)))) + ((-(0.0030522379666525637)) * gx_peek(b_firl, (v_start + (38.0)), (0.0)))) + ((0.0013718065034654980) * gx_peek(b_firl, (v_start + (40.0)), (0.0)))) + ((-(0.00049581885120414968)) * gx_peek(b_firl, (v_start + (42.0)), (0.0)))) + ((0.00010451055827103799) * gx_peek(b_firl, (v_start + (44.0)), (0.0))));
v_so = (((((v_osn) < ((1.5))) ? 1.0 : 0.0)) ? (v_mix0) : (v_so));
v_so = ((v_so * g_vol) * g_vol);
v_hg = std::tan(((3.141592653589793 * (18.0)) / v_fs));
v_ha1 = ((1.0) / (((1.0) + (v_hg * ((v_hg + 1.4142135623730951))))));
v_ha2 = (v_hg * v_ha1);
v_ha3 = (v_hg * v_ha2);
v_hv3 = (v_so - g_dcyl);
v_hv1 = ((v_ha1 * g_dcxl) + (v_ha2 * v_hv3));
v_hv2 = ((g_dcyl + (v_ha2 * g_dcxl)) + (v_ha3 * v_hv3));
g_dcxl = (((2.0) * v_hv1) - g_dcxl);
g_dcyl = (((2.0) * v_hv2) - g_dcyl);
v_so = ((v_so - (1.4142135623730951 * v_hv1)) - v_hv2);
out_[0] = f_softlim(v_so);
out_[1] = f_softlim(v_so);
v_p_sc = std::fmod(((g_scpos + (1.0))), (512.0));
g_scpos = v_p_sc;
gx_poke(b_meter, v_so, ((128.0) + v_p_sc), (0.0));
gx_poke(b_meter, v_p_sc, (102.0), (0.0));
gx_poke(b_meter, v_fs, (100.0), (0.0));
gx_poke(b_meter, v_nact, (101.0), (0.0));
gx_poke(b_meter, v_lk, (105.0), (0.0));
g_alive = (0.0);
}
}
