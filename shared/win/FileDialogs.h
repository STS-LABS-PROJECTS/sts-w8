// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// Windows file access for the face: the presets folder (Documents\STS LABS\STS-ACID\), UTF-8 text files, and the
// system Open / Save dialogs (.json). Paths cross to the face as UTF-8.
#pragma once
#include <string>
#include <vector>
#ifndef STS_PRODUCT_W
#define STS_PRODUCT_W L"STS-ACID"   // set per plugin target (CMake): the folder, file and dialog names
#endif

namespace sts
{
std::wstring Widen(const std::string& utf8);
std::string Narrow(const std::wstring& w);
/** Documents\STS LABS\STS-ACID\ (created if missing), with a trailing backslash; empty if Documents is unknown */
std::wstring PresetsDir();
/** the full, normalised form of a path (for comparisons) */
std::wstring FullPath(const std::wstring& p);
bool ReadText(const std::wstring& path, std::string& out);
/** writes through a temporary file, then replaces the target (a crash never leaves half a bank) */
bool WriteText(const std::wstring& path, const std::string& text);
/** the system dialogs, owned by `owner` (an HWND); empty = cancelled */
std::wstring OpenJsonDialog(void* owner);
std::wstring SaveJsonDialog(void* owner, const std::wstring& suggestedName);
std::wstring SaveMidiDialog(void* owner, const std::wstring& suggestedName);
/** STS-CZ1: the system Open dialog for a .syx voice dump; empty = cancelled */
std::wstring OpenSyxDialog(void* owner);
/** STS-W8: the system Open dialog for a wavetable .wav; empty = cancelled */
std::wstring OpenWavDialog(void* owner);
/** a binary file, whole; false when it cannot be read or is larger than maxBytes */
bool ReadBytes(const std::wstring& path, std::vector<unsigned char>& out, size_t maxBytes);
}
