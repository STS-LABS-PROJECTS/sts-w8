// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
#include "FileDialogs.h"
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#include <shlobj.h>
#include <shobjidl.h>
#include <cstdio>
#include <vector>

namespace sts
{
std::wstring Widen(const std::string& s)
{
  if (s.empty()) return L"";
  int n = MultiByteToWideChar(CP_UTF8, 0, s.data(), (int) s.size(), nullptr, 0);
  std::wstring w(n, L'\0'); MultiByteToWideChar(CP_UTF8, 0, s.data(), (int) s.size(), w.data(), n);
  return w;
}
std::string Narrow(const std::wstring& w)
{
  if (w.empty()) return "";
  int n = WideCharToMultiByte(CP_UTF8, 0, w.data(), (int) w.size(), nullptr, 0, nullptr, nullptr);
  std::string s(n, '\0'); WideCharToMultiByte(CP_UTF8, 0, w.data(), (int) w.size(), s.data(), n, nullptr, nullptr);
  return s;
}
std::wstring PresetsDir()
{
  PWSTR docs = nullptr;
  if (FAILED(SHGetKnownFolderPath(FOLDERID_Documents, KF_FLAG_CREATE, nullptr, &docs))) return L"";
  std::wstring d = std::wstring(docs) + L"\\STS LABS"; CoTaskMemFree(docs);
  CreateDirectoryW(d.c_str(), nullptr); d += L"\\" STS_PRODUCT_W; CreateDirectoryW(d.c_str(), nullptr);
  return d + L"\\";
}
std::wstring FullPath(const std::wstring& p)
{
  wchar_t buf[MAX_PATH * 2]; DWORD n = GetFullPathNameW(p.c_str(), MAX_PATH * 2, buf, nullptr);
  std::wstring f = n && n < MAX_PATH * 2 ? std::wstring(buf, n) : p;
  for (auto& c : f) if (c == L'/') c = L'\\';
  return f;
}
bool ReadText(const std::wstring& path, std::string& out)
{
  FILE* f = _wfopen(path.c_str(), L"rb"); if (!f) return false;
  std::vector<char> buf; char tmp[65536]; size_t n;
  while ((n = fread(tmp, 1, sizeof tmp, f)) > 0) { buf.insert(buf.end(), tmp, tmp + n); if (buf.size() > 16 * 1024 * 1024) { fclose(f); return false; } }
  fclose(f);
  out.assign(buf.begin(), buf.end());
  if (out.size() >= 3 && (unsigned char) out[0] == 0xEF && (unsigned char) out[1] == 0xBB && (unsigned char) out[2] == 0xBF) out.erase(0, 3);   // a BOM
  return true;
}
bool WriteText(const std::wstring& path, const std::string& text)
{
  const std::wstring tmp = path + L".tmp";
  FILE* f = _wfopen(tmp.c_str(), L"wb"); if (!f) return false;
  const bool ok = fwrite(text.data(), 1, text.size(), f) == text.size();
  if (fclose(f) != 0 || !ok) { DeleteFileW(tmp.c_str()); return false; }
  if (!MoveFileExW(tmp.c_str(), path.c_str(), MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)) { DeleteFileW(tmp.c_str()); return false; }
  return true;
}

namespace
{
const COMDLG_FILTERSPEC kJson[] = { { STS_PRODUCT_W L" bank (*.json)", L"*.json" }, { L"All files (*.*)", L"*.*" } };
const COMDLG_FILTERSPEC kMidi[] = { { L"MIDI file (*.mid)", L"*.mid" }, { L"All files (*.*)", L"*.*" } };
const COMDLG_FILTERSPEC kSyx[] = { { L"SysEx voice dump (*.syx)", L"*.syx" }, { L"All files (*.*)", L"*.*" } };
const COMDLG_FILTERSPEC kWav[] = { { L"Wavetable (*.wav)", L"*.wav" }, { L"All files (*.*)", L"*.*" } };
enum Kind { kKindJson = 0, kKindMidi = 1, kKindSyx = 2, kKindWav = 3 };
template <class D> std::wstring Run(D* dlg, void* owner, int kind = kKindJson)
{
  std::wstring out;
  const std::wstring dir = PresetsDir();
  IShellItem* folder = nullptr;
  if (!dir.empty() && SUCCEEDED(SHCreateItemFromParsingName(dir.c_str(), nullptr, IID_PPV_ARGS(&folder)))) { dlg->SetFolder(folder); folder->Release(); }
  dlg->SetFileTypes(2, kind == kKindMidi ? kMidi : kind == kKindSyx ? kSyx : kind == kKindWav ? kWav : kJson); dlg->SetDefaultExtension(kind == kKindMidi ? L"mid" : kind == kKindSyx ? L"syx" : kind == kKindWav ? L"wav" : L"json");
  if (SUCCEEDED(dlg->Show((HWND) owner)))
  {
    IShellItem* item = nullptr;
    if (SUCCEEDED(dlg->GetResult(&item)))
    {
      PWSTR p = nullptr;
      if (SUCCEEDED(item->GetDisplayName(SIGDN_FILESYSPATH, &p))) { out = p; CoTaskMemFree(p); }
      item->Release();
    }
  }
  return out;
}
struct Com { HRESULT hr; Com() : hr(CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE)) {} ~Com() { if (SUCCEEDED(hr)) CoUninitialize(); } };
}

std::wstring OpenJsonDialog(void* owner)
{
  Com com; IFileOpenDialog* dlg = nullptr; std::wstring out;
  if (SUCCEEDED(CoCreateInstance(CLSID_FileOpenDialog, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&dlg))))
  {
    DWORD o = 0; dlg->GetOptions(&o); dlg->SetOptions(o | FOS_FORCEFILESYSTEM | FOS_FILEMUSTEXIST);
    dlg->SetTitle(L"Load a " STS_PRODUCT_W L" bank");
    out = Run(dlg, owner); dlg->Release();
  }
  return out;
}
std::wstring SaveMidiDialog(void* owner, const std::wstring& suggestedName)
{
  Com com; IFileSaveDialog* dlg = nullptr; std::wstring out;
  if (SUCCEEDED(CoCreateInstance(CLSID_FileSaveDialog, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&dlg))))
  {
    DWORD o = 0; dlg->GetOptions(&o); dlg->SetOptions(o | FOS_FORCEFILESYSTEM | FOS_OVERWRITEPROMPT);
    dlg->SetTitle(L"Save the pattern as MIDI");
    if (!suggestedName.empty()) dlg->SetFileName(suggestedName.c_str());
    out = Run(dlg, owner, kKindMidi); dlg->Release();
  }
  return out;
}
std::wstring SaveJsonDialog(void* owner, const std::wstring& suggestedName)
{
  Com com; IFileSaveDialog* dlg = nullptr; std::wstring out;
  if (SUCCEEDED(CoCreateInstance(CLSID_FileSaveDialog, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&dlg))))
  {
    DWORD o = 0; dlg->GetOptions(&o); dlg->SetOptions(o | FOS_FORCEFILESYSTEM | FOS_OVERWRITEPROMPT);
    dlg->SetTitle(L"Export a " STS_PRODUCT_W L" bank");
    if (!suggestedName.empty()) dlg->SetFileName(suggestedName.c_str());
    out = Run(dlg, owner); dlg->Release();
  }
  return out;
}

std::wstring OpenSyxDialog(void* owner)
{
  Com com; IFileOpenDialog* dlg = nullptr; std::wstring out;
  if (SUCCEEDED(CoCreateInstance(CLSID_FileOpenDialog, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&dlg))))
  {
    DWORD o = 0; dlg->GetOptions(&o); dlg->SetOptions(o | FOS_FORCEFILESYSTEM | FOS_FILEMUSTEXIST);
    dlg->SetTitle(L"Load a voice dump (.syx)");
    out = Run(dlg, owner, kKindSyx); dlg->Release();
  }
  return out;
}
std::wstring OpenWavDialog(void* owner)
{
  Com com; IFileOpenDialog* dlg = nullptr; std::wstring out;
  if (SUCCEEDED(CoCreateInstance(CLSID_FileOpenDialog, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&dlg))))
  {
    DWORD o = 0; dlg->GetOptions(&o); dlg->SetOptions(o | FOS_FORCEFILESYSTEM | FOS_FILEMUSTEXIST);
    dlg->SetTitle(L"Load a wavetable (.wav)");
    out = Run(dlg, owner, kKindWav); dlg->Release();
  }
  return out;
}
bool ReadBytes(const std::wstring& path, std::vector<unsigned char>& out, size_t maxBytes)
{
  FILE* f = _wfopen(path.c_str(), L"rb"); if (!f) return false;
  out.clear(); unsigned char buf[4096]; size_t n; bool ok = true;
  while ((n = fread(buf, 1, sizeof buf, f)) > 0) { if (out.size() + n > maxBytes) { ok = false; break; } out.insert(out.end(), buf, buf + n); }
  fclose(f); return ok;
}
}
