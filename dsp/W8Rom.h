// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The STS-W8 ROM in the plugin: the engine's buffer "rom" (per wave 704 values: the 128 raw 8-bit samples, then seven
// band-limited copies for CLEAN — ui/src/device.js buildBlocks, line by line), built once from the embedded 8-bit
// tables and shared by every instance; the USER table (LOAD WAV) made from a WAV file the same way as the device's
// ui/src/device.js, packed for the face and the state.
#pragma once
#include <cstddef>
#include <string>
#include <vector>

namespace w8rom
{
constexpr int kTab = 128 * 128;   // a table: 128 positions × 128 samples, 8-bit values −127 … 127
/** the 33 tables' blocks (the USER slot silent), built on first use and kept for the process */
const double* shared();
size_t sharedLen();
/** one table's 128 × 704 blocks from its 8-bit values */
void tableBlocks(const signed char* tab, double* out);
/** the four basic waves (positions 60–63), 4 × 128 values */
void basics(signed char* out);
/** a WAV file (PCM 8 / 16 / 24 / 32-bit, float 32; the first channel) → samples; false with a reason */
bool decodeWav(const std::vector<unsigned char>& b, std::vector<double>& x, std::string& why);
/** samples → the USER table (frames spread over 0–59 and 64–127, the basic waves at 60–63); frames / frame length out */
bool tableFromSamples(const std::vector<double>& x, std::vector<signed char>& tab, int& frames, int& frame);
/** three 8-bit values to a number (the face's W8WAV.pack / unpack) */
std::vector<int> pack(const std::vector<signed char>& tab);
bool unpack(const std::vector<int>& list, std::vector<signed char>& tab);
}
