// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The parameters in a plugin's state chunk, for the plugins without a sequencer: the chunk starts
// with a tag and the parameter count, then the parameters. A chunk without the tag is the older plugin's — its
// parameters in its own order, the sequencer's and the 80 steps among them — and is read through the product's map
// (kXLegacyMap: where each older parameter is now, −1 = gone), so projects saved with it keep their sound.
#pragma once
#include "IPlugStructs.h"
#include <algorithm>
#include <vector>

namespace sts {

constexpr int kStateTag = 0x30535453;   // "STS0"

template <class Plug> bool PutParams(const Plug& plug, iplug::IByteChunk& chunk)
{
  int tag = kStateTag, n = plug.NParams();
  chunk.Put(&tag); chunk.Put(&n);
  return plug.SerializeParams(chunk);
}

/** reads the parameters at pos (either format); returns the position after them, or < 0 */
template <class Plug> int GetParams(Plug& plug, const iplug::IByteChunk& chunk, int pos, int legacyN, const int* legacyMap)
{
  const int now = plug.NParams();
  std::vector<double> v(now);
  for (int i = 0; i < now; i++) v[i] = plug.GetParam(i)->Value();   // what a shorter chunk leaves as it was
  int tag = 0, n = 0, q = chunk.Get(&tag, pos);
  if (q >= 0 && tag == kStateTag && (q = chunk.Get(&n, q)) >= 0 && n >= 0)
  {
    if (n == now) return plug.UnserializeParams(chunk, q);
    for (int i = 0; i < n && q >= 0; i++) { double x = 0; q = chunk.Get(&x, q); if (q >= 0 && i < now) v[i] = x; }
    pos = q;
  }
  else
    for (int i = 0; i < legacyN && pos >= 0; i++) { double x = 0; pos = chunk.Get(&x, pos); if (pos >= 0 && legacyMap[i] >= 0) v[legacyMap[i]] = x; }
  if (pos < 0) return pos;
  iplug::IByteChunk mine;
  for (double x : v) mine.Put(&x);
  plug.UnserializeParams(mine, 0);   // as the host's own recall: under the parameters' lock, then OnParamReset
  return pos;
}

} // namespace sts
