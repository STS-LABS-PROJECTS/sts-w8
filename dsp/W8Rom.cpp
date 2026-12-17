// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
#include "W8Rom.h"
#include "W8Params.h"
#include "W8RomData.h"
#include <cmath>
#include <cstring>
#include <mutex>

namespace w8rom
{
static const double TAU = 6.283185307179586;
static std::vector<double> gShared;
static std::once_flag gOnce;

// one wave: its raw samples (as the device's Float32Array holds them) and the seven copies, each value rounded to a
// float as the device's buffer~ stores it
static void waveBlock(const float* raw, double* dst)
{
  static double SIN[128], COS[128]; static bool init = false;
  if (!init) { for (int i = 0; i < 128; i++) { SIN[i] = std::sin(TAU * i / 128); COS[i] = std::cos(TAU * i / 128); } init = true; }
  bool any = false;
  for (int i = 0; i < 128; i++) { dst[i] = raw[i]; if (raw[i] != 0) any = true; }
  if (!any) { std::memset(dst + 128, 0, sizeof(double) * (kW8RomBlock - 128)); return; }
  double a[kW8RomH + 1], b[kW8RomH + 1];
  for (int k = 1; k <= kW8RomH; k++) { double s = 0, c = 0; for (int i = 0; i < 128; i++) { const int j = (k * i) & 127; s += (double) raw[i] * SIN[j]; c += (double) raw[i] * COS[j]; } a[k] = (2 * s) / 128; b[k] = (2 * c) / 128; }
  for (int L = 0; L < 7; L++)
  {
    const int N = kW8LvN[L], H = kW8LvH[L]; double* o = dst + kW8LvOff[L];
    std::vector<double> ts(N), tc(N); for (int i = 0; i < N; i++) { ts[i] = std::sin(TAU * i / N); tc[i] = std::cos(TAU * i / N); }
    for (int i = 0; i < N; i++) { double y = 0; for (int k = 1; k <= H; k++) { const int j = (k * i) % N; y += a[k] * ts[j] + b[k] * tc[j]; } o[i] = (double) (float) y; }
  }
}
void tableBlocks(const signed char* tab, double* out)
{
  float raw[128];
  for (int p = 0; p < kW8RomWaves; p++) { for (int i = 0; i < 128; i++) raw[i] = (float) (tab[p * 128 + i] / 127.0); waveBlock(raw, out + (size_t) p * kW8RomBlock); }
}
const double* shared()
{
  std::call_once(gOnce, [] {
    gShared.assign((size_t) kW8RomTables * kW8RomWaves * kW8RomBlock, 0.0);
    for (int t = 0; t < kW8RomUser; t++) tableBlocks(kW8RomRaw + (size_t) t * kTab, gShared.data() + (size_t) t * kW8RomWaves * kW8RomBlock);
  });
  return gShared.data();
}
size_t sharedLen() { return (size_t) kW8RomTables * kW8RomWaves * kW8RomBlock; }
void basics(signed char* out) { std::memcpy(out, kW8RomRaw + 60 * 128, 4 * 128); }

// ---- WAV --------------------------------------------------------------------------------------------------
static unsigned u16(const unsigned char* p) { return p[0] | (p[1] << 8); }
static unsigned u32(const unsigned char* p) { return p[0] | (p[1] << 8) | (p[2] << 16) | ((unsigned) p[3] << 24); }
bool decodeWav(const std::vector<unsigned char>& b, std::vector<double>& x, std::string& why)
{
  if (b.size() < 12 || std::memcmp(b.data(), "RIFF", 4) || std::memcmp(b.data() + 8, "WAVE", 4)) { why = "not a WAV file"; return false; }
  int fmt = 0, ch = 0, bits = 0; size_t at = 12, dataAt = 0, dataLen = 0;
  while (at + 8 <= b.size())
  {
    const unsigned len = u32(&b[at + 4]); const size_t body = at + 8;
    if (!std::memcmp(&b[at], "fmt ", 4) && body + 16 <= b.size()) { fmt = u16(&b[body]); ch = u16(&b[body + 2]); bits = u16(&b[body + 14]); if (fmt == 0xFFFE && len >= 26 && body + 26 <= b.size()) fmt = u16(&b[body + 24]); }
    else if (!std::memcmp(&b[at], "data", 4)) { dataAt = body; dataLen = std::min<size_t>(len, b.size() - body); }
    at = body + len + (len & 1);
  }
  if (!dataAt || ch < 1) { why = "no audio in that file"; return false; }
  const int bytes = bits / 8; if (!((fmt == 1 && bytes >= 1 && bytes <= 4) || (fmt == 3 && bits == 32))) { why = "unsupported WAV format"; return false; }
  const size_t frame = (size_t) bytes * ch, n = dataLen / frame; x.resize(n);
  for (size_t i = 0; i < n; i++)
  {
    const unsigned char* p = &b[dataAt + i * frame];
    if (fmt == 3) { float f; std::memcpy(&f, p, 4); x[i] = f; }
    else if (bytes == 1) x[i] = (p[0] - 128) / 128.0;
    else if (bytes == 2) x[i] = (short) u16(p) / 32768.0;
    else if (bytes == 3) { int v = p[0] | (p[1] << 8) | (p[2] << 16); if (v & 0x800000) v -= 0x1000000; x[i] = v / 8388608.0; }
    else x[i] = (int) u32(p) / 2147483648.0;
  }
  if (n < 16) { why = "too short for a wave"; return false; }
  return true;
}

// ---- the USER table ---------------------------------------------------------------------------
static bool twice(const std::vector<double>& x, int F)
{
  const size_t frames = x.size() / F; const size_t step = std::max<size_t>(1, frames / 8); const int h = F / 2; double num = 0, den = 0;
  for (size_t f = 0; f < frames; f += step) { const size_t a = f * F; for (int i = 0; i < h; i++) { const double p = x[a + i], q = x[a + h + i]; num += p * q; den += 0.5 * (p * p + q * q); } }
  return den > 1e-9 && num / den > 0.9;
}
static int frameLength(const std::vector<double>& x)
{
  const size_t n = x.size(); const int c[] = { 2048, 1024, 512, 256, 128 }; int F = 0;
  for (int v : c) if (n >= (size_t) v && n % v == 0) { F = v; break; }
  if (!F) return n <= 4096 ? (int) n : 2048;
  while (F > 128 && n % (F / 2) == 0 && twice(x, F)) F /= 2;
  return F;
}
static void resample(const std::vector<double>& x, size_t a, int n, signed char* out)
{
  double s[kW8RomH + 1] = {}, c[kW8RomH + 1] = {}, y[128], pk = 0;
  for (int k = 1; k <= kW8RomH && k < n / 2.0; k++) { double sr = 0, cr = 0; const double w = 2 * 3.141592653589793 * k / n; for (int i = 0; i < n; i++) { sr += x[a + i] * std::sin(w * i); cr += x[a + i] * std::cos(w * i); } s[k] = 2 * sr / n; c[k] = 2 * cr / n; }
  for (int i = 0; i < 128; i++) { double v = 0; for (int k = 1; k <= kW8RomH; k++) { if (s[k] == 0 && c[k] == 0) continue; const double q = 2 * 3.141592653589793 * k * i / 128; v += s[k] * std::sin(q) + c[k] * std::cos(q); } y[i] = v; pk = std::max(pk, std::fabs(v)); }
  for (int i = 0; i < 128; i++) out[i] = pk > 1e-6 ? (signed char) std::floor(y[i] / pk * 127 + 0.5) : 0;
}
bool tableFromSamples(const std::vector<double>& x, std::vector<signed char>& tab, int& frames, int& frame)
{
  if (x.size() < 16) return false;
  frame = frameLength(x); frames = std::max(1, (int) (x.size() / frame));
  tab.assign(kTab, 0); signed char bas[4 * 128]; basics(bas); int j = 0;
  for (int p = 0; p < 128; p++)
  {
    if (p >= 60 && p <= 63) { std::memcpy(&tab[p * 128], bas + (p - 60) * 128, 128); continue; }
    const int f = frames == 1 ? 0 : (int) std::floor(j * (frames - 1) / 123.0 + 0.5); j++;
    resample(x, (size_t) f * frame, frame, &tab[p * 128]);
  }
  return true;
}
std::vector<int> pack(const std::vector<signed char>& tab)
{
  std::vector<int> out; for (size_t i = 0; i < tab.size(); i += 3)
  { const int a = tab[i] + 127, b = i + 1 < tab.size() ? tab[i + 1] + 127 : 0, c = i + 2 < tab.size() ? tab[i + 2] + 127 : 0; out.push_back(a + 256 * b + 65536 * c); }
  return out;
}
bool unpack(const std::vector<int>& list, std::vector<signed char>& tab)
{
  if (list.size() < (size_t) (kTab + 2) / 3) return false;
  tab.assign(kTab, 0);
  for (size_t i = 0; i < list.size() && i * 3 < (size_t) kTab; i++)
    for (int k = 0; k < 3 && i * 3 + k < (size_t) kTab; k++) tab[i * 3 + k] = (signed char) std::max(-127, std::min(127, ((list[i] >> (8 * k)) & 255) - 127));
  return true;
}
}
