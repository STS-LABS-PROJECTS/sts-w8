// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
#include "STSW8.h"
#include "IPlug_include_in_plug_src.h"
#include "IPlugPaths.h"
#include "shared/win/FileDialogs.h"
#include "shared/ParamState.h"
#include <cmath>
#include <cstring>
#include <algorithm>
#ifdef OS_WIN
#include <windows.h>
#include <shellapi.h>
#endif

#if defined OS_WIN
// the folder of this plugin's own binary (.clap / .exe / .vst3 module), ending with a separator. iPlug's PluginPath
// cuts at the last '\\' only, but hosts may load a module through a path with '/' (REAPER: "…\\CLAP\\STS LABS/STS-W8.clap")
static void ModuleDir(WDL_String& dir)
{
  HMODULE m = nullptr; wchar_t w[MAX_PATH * 4] = {};
  GetModuleHandleExW(GET_MODULE_HANDLE_EX_FLAG_FROM_ADDRESS | GET_MODULE_HANDLE_EX_FLAG_UNCHANGED_REFCOUNT, (LPCWSTR) &ModuleDir, &m);
  GetModuleFileNameW(m, w, MAX_PATH * 4);
  int cut = -1; for (int i = 0; w[i]; i++) if (w[i] == L'\\' || w[i] == L'/') cut = i;
  w[cut + 1] = 0;
  char u[MAX_PATH * 12] = {}; WideCharToMultiByte(CP_UTF8, 0, w, -1, u, sizeof u, nullptr, nullptr);
  dir.Set(u);
}
#endif

STSW8::STSW8(const InstanceInfo& info)
: iplug::Plugin(info, MakeConfig(kNumParams, 0))
{
  for (int i = 0; i < kNumParams; i++)
  {
    const W8ParamSpec& s = kW8Params[i];
    const std::string_view unit(s.unit);
    if (s.nEnum > 0)
    {
      IParam* p = GetParam(i);
      p->InitEnum(s.name, (int) s.init, s.nEnum);
      for (int e = 0; e < s.nEnum; e++)
        p->SetDisplayText(e, s.enumLabels[e]);
    }
    else if (unit == "int")
      GetParam(i)->InitInt(s.name, (int) s.init, (int) s.min, (int) s.max);
    else
      GetParam(i)->InitDouble(s.name, s.init, s.min, s.max, 0.01, unit == "pct" ? "%" : unit == "ms" ? "ms" : "");
  }

#if IPLUG_DSP
  mBrain.bindRom(const_cast<double*>(w8rom::shared()), (int) w8rom::sharedLen());   // built once per process (~0.2 s), shared
#endif
#ifdef WEBVIEW_EDITOR_DELEGATE
  // the face gets whole bank files (LOAD, the User bank at start) in one message, base64-encoded by iPlug (× 4/3):
  // 64 KB was too small for a 47 KB bank of 24 sounds (the message was dropped and LOAD did nothing)
  SetMaxJSStringLength(1 << 19);   // 512 KB: banks up to ~350 KB of JSON (a few hundred sounds); allocated per message, so not more
  mEditorInitFunc = [&]()
  {
    // the face lives next to the binary: inside the VST3 bundle, or in "STS-W8-web" beside the .clap / .exe
    WDL_String webPath;
  #if defined OS_WIN && !defined _DEBUG
    ModuleDir(webPath);
    #ifdef VST3_API
    { // …\\STS-W8.vst3\\Contents\\x86_64-win\\ → …\\Contents\\Resources\\web\\index.html
      webPath.SetLen(webPath.GetLength() - 1); webPath.remove_filepart(true);   // keep the separator
      webPath.Append("Resources\\web\\index.html");
    }
    #else
    webPath.Append("STS-W8-web\\index.html");
    #endif
  #else
    webPath.Set(__FILE__); webPath.remove_filepart(); webPath.Append("web/index.html");
  #endif
    LoadFile(webPath.Get(), nullptr);
    EnableScroll(false);
    // iPlug sets the WebView's bounds only on a resize; without one they are garbage (65535 px) and nothing shows
    SetWebViewBounds(0, 0, (float) GetEditorWidth(), (float) GetEditorHeight());
  };
#endif
}

void STSW8::OnUIOpen()
{
  iplug::Plugin::OnUIOpen();   // current parameter values
  nlohmann::json m; m["t"] = "zoom"; m["z"] = mZoom;
  const std::string s = m.dump();
  SendArbitraryMsgFromDelegate(kMsgJson, (int) s.size(), s.c_str());
  mLastSent = -2;
}

bool STSW8::OnMessage(int msgTag, int ctrlTag, int dataSize, const void* pData)
{
  if (msgTag != kMsgJson || !pData) return false;
  auto j = nlohmann::json::parse(std::string((const char*) pData, dataSize), nullptr, false);
  if (j.is_discarded()) return false;
  const std::string t = j.value("t", "");
  if (t == "hello") { OnHello(); return true; }
#ifdef OS_WIN
  if (t == "keysUp") { mKeys.ReleaseAll(); return true; }   // the page lost focus: nothing stays down in the host
#endif
  if (t == "utable")   // the face applied a preset that carries a USER table
  {
    std::vector<int> list; if (j.contains("v") && j["v"].is_array()) for (auto& x : j["v"]) list.push_back(x.get<int>());
    std::vector<signed char> tab; if (w8rom::unpack(list, tab)) SetUserTable(tab, false);
    return true;
  }
  if (t == "dialog" && j.value("kind", "") == "openWav")   // LOAD WAV: read and turned into the USER table here (a file can be megabytes)
  {
    const std::wstring path = sts::OpenWavDialog(mParentWnd);
    nlohmann::json r; r["t"] = "dialog"; r["id"] = j.value("id", 0); r["path"] = nullptr;
    if (!path.empty())
    {
      std::vector<unsigned char> bytes; std::vector<double> x; std::vector<signed char> tab; std::string why; int frames = 0, frame = 0;
      if (!sts::ReadBytes(sts::FullPath(path), bytes, 64u << 20)) r["error"] = "could not read that file (or it is larger than 64 MB)";
      else if (!w8rom::decodeWav(bytes, x, why)) r["error"] = why;
      else if (!w8rom::tableFromSamples(x, tab, frames, frame)) r["error"] = "too short for a wave";
      else { SetUserTable(tab, false); r["path"] = sts::Narrow(sts::FullPath(path)); r["v"] = w8rom::pack(tab); r["frames"] = frames; r["frame"] = frame; }
    }
    SendJson(r.dump(-1, ' ', false, nlohmann::json::error_handler_t::replace));
    return true;
  }
  if (t == "uiState") { std::lock_guard<std::mutex> l(mUiMutex); mUiState = j.value("json", ""); return true; }
  if (t == "writeFile")
  {
    const std::wstring path = sts::FullPath(sts::Widen(j.value("path", "")));
    const bool ok = Allowed(path) && sts::WriteText(path, j.value("text", ""));
    nlohmann::json r; r["t"] = "file"; r["id"] = j.value("id", 0); r["ok"] = ok; SendJson(r.dump());
    return true;
  }
  if (t == "dialog")
  {
    const bool open = j.value("kind", "") == "open";
    const std::wstring path = open ? sts::OpenJsonDialog(mParentWnd) : sts::SaveJsonDialog(mParentWnd, sts::Widen(j.value("name", "")));
    nlohmann::json r; r["t"] = "dialog"; r["id"] = j.value("id", 0);
    if (path.empty()) r["path"] = nullptr;
    else
    {
      const std::wstring full = sts::FullPath(path); mAllowed.insert(full);
      r["path"] = sts::Narrow(full);
      std::string text; if (open && sts::ReadText(full, text)) r["text"] = text;
      if (open && !r.contains("text")) r["path"] = nullptr;
    }
    SendJson(r.dump(-1, ' ', false, nlohmann::json::error_handler_t::replace));
    return true;
  }
  if (t == "openUrl")   // About's links: only these two, never a URL the page made up
  {
    const std::string u = j.value("url", "");
    if (u == "https://stslabs.tech" || u == "https://instagram.com/sts.labs") ShellExecuteW(nullptr, L"open", sts::Widen(u).c_str(), nullptr, nullptr, SW_SHOWNORMAL);
    return true;
  }
  if (t == "zoom")
  {
    const double z = j.value("z", 1.0);
    if (z == 0.75 || z == 1.0 || z == 1.25 || z == 1.5 || z == 2.0) { mZoom = z; Resize((int) std::lround(kFaceW * z), (int) std::lround(kFaceH * z)); }
    return true;
  }
  return false;
}

void* STSW8::OpenWindow(void* pParent)
{
  mParentWnd = pParent;
#ifdef OS_WIN
  mKeys.SetHostWindow(pParent);
#endif
  return iplug::Plugin::OpenWindow(pParent);
}
void STSW8::CloseWindow()
{
#ifdef OS_WIN
  mKeys.ReleaseAll(); mKeys.SetHostWindow(nullptr);
#endif
  iplug::Plugin::CloseWindow();
}
// The same OnKeyDown / OnKeyUp serves two callers: the page (SKPFUI — the WebView has the keyboard) and the host
// (VST3 onKeyDown — the host's window has it, often because of the key we posted to it). Only the page's keys are
// passed on; to the host we always answer "not mine", or it drops the note (Live did: the computer keyboard went
// dead with the plugin in focus; REAPER never asks for letters, so the REAPER test could not see it).
void STSW8::OnMessageFromWebView(const char* json)
{
#ifdef OS_WIN
  const bool k = json && std::strstr(json, "\"SKPFUI\"") != nullptr;
  mWebKey = k;
#endif
  iplug::Plugin::OnMessageFromWebView(json);
  mWebKey = false;
}
bool STSW8::OnKeyDown(const IKeyPress& key)
{
#ifdef OS_WIN
  if (!mWebKey) return false;   // the host asked (VST3 onKeyDown: its own window has the key) — the key is the host's, never claim it
  if (mKeys.Down(key.VK, key.C, key.A)) return true;
#endif
  return iplug::Plugin::OnKeyDown(key);
}
bool STSW8::OnKeyUp(const IKeyPress& key)
{
#ifdef OS_WIN
  if (!mWebKey) return false;
  if (mKeys.Up(key.VK)) return true;
#endif
  return iplug::Plugin::OnKeyUp(key);
}

// the face asked for its files: the presets folder, the User bank and the banks it imports, and the saved UI state
void STSW8::OnHello()
{
  const std::wstring dir = sts::PresetsDir();
  nlohmann::json r; r["t"] = "files"; r["dir"] = sts::Narrow(dir); r["files"] = nlohmann::json::object();
  std::string text;
  if (!dir.empty() && sts::ReadText(dir + L"STS-W8 User Bank.json", text))
  {
    r["files"][sts::Narrow(dir + L"STS-W8 User Bank.json")] = text;
    auto bank = nlohmann::json::parse(text, nullptr, false);
    if (!bank.is_discarded() && bank.contains("imports") && bank["imports"].is_array())
      for (auto& p : bank["imports"]) if (p.is_string())
      {
        const std::wstring full = sts::FullPath(sts::Widen(p.get<std::string>())); std::string t2;
        if (sts::ReadText(full, t2)) { mAllowed.insert(full); r["files"][p.get<std::string>()] = t2; }
      }
  }
  { std::lock_guard<std::mutex> l(mUiMutex); r["ui"] = mUiState; if (!mUserTab.empty()) r["utab"] = w8rom::pack(mUserTab); }
  mUiStatePending = false; mUserToFace = false;
  SendJson(r.dump(-1, ' ', false, nlohmann::json::error_handler_t::replace));
}

bool STSW8::Allowed(const std::wstring& path)
{
  const std::wstring dir = sts::PresetsDir();
  auto lower = [](std::wstring s) { for (auto& c : s) c = (wchar_t) towlower(c); return s; };
  if (!dir.empty() && lower(path).rfind(lower(dir), 0) == 0 && path.find(L"..") == std::wstring::npos) return true;
  for (auto& a : mAllowed) if (lower(a) == lower(path)) return true;
  return false;
}

bool STSW8::SerializeState(IByteChunk& chunk) const
{
  if (!sts::PutParams(*this, chunk)) return false;
  std::lock_guard<std::mutex> l(mUiMutex);
  chunk.PutStr(mUiState.c_str());
  const int n = (int) mUserTab.size(); chunk.Put(&n);
  if (n) chunk.PutBytes(mUserTab.data(), n);
  return true;
}

int STSW8::UnserializeState(const IByteChunk& chunk, int startPos)
{
  int pos = sts::GetParams(*this, chunk, startPos, kW8LegacyParams, kW8LegacyMap);
  if (pos < 0) return pos;
  WDL_String s; const int next = chunk.GetStr(s, pos);
  { std::lock_guard<std::mutex> l(mUiMutex); mUiState = next >= 0 ? s.Get() : ""; }   // an older chunk without the string: defaults
  mUiStatePending = true;
  if (next < 0) return pos;
  int n = 0, at = chunk.Get(&n, next);   // the USER table (none in a chunk without it)
  if (at >= 0 && n == w8rom::kTab)
  {
    std::vector<signed char> tab(n); at = chunk.GetBytes(tab.data(), n, at);
    if (at >= 0) { SetUserTable(tab, true); return at; }
  }
  return at >= 0 ? at : next;
}

// the USER table: its blocks built here (UI or main thread), the audio thread copies them in at its next block
void STSW8::SetUserTable(const std::vector<signed char>& tab, bool toFace)
{
  if ((int) tab.size() != w8rom::kTab) return;
  for (int k = 0; k < 200 && mUserPending.load(std::memory_order_acquire); k++) Sleep(1);   // the last one not taken yet
  if (mOwnRom.empty()) { const double* sh = w8rom::shared(); mOwnRom.assign(sh, sh + w8rom::sharedLen()); }
  mUserStage.resize((size_t) kW8RomWaves * kW8RomBlock);
  w8rom::tableBlocks(tab.data(), mUserStage.data());
  { std::lock_guard<std::mutex> l(mUiMutex); mUserTab = tab; }
  mUserPending.store(true, std::memory_order_release);
  if (toFace) mUserToFace = true;
}
void STSW8::ApplyUserTable()
{
  if (!mUserPending.load(std::memory_order_acquire)) return;
#if IPLUG_DSP
  if (!mOwnBound) { mBrain.bindRom(mOwnRom.data(), (int) mOwnRom.size()); mOwnBound = true; }
#endif
  std::memcpy(mOwnRom.data() + (size_t) kW8RomUser * kW8RomWaves * kW8RomBlock, mUserStage.data(), sizeof(double) * mUserStage.size());
  mUserPending.store(false, std::memory_order_release);
}
void STSW8::SendUserTable()
{
  nlohmann::json m; m["t"] = "utab"; { std::lock_guard<std::mutex> l(mUiMutex); if (mUserTab.empty()) return; m["v"] = w8rom::pack(mUserTab); }
  SendJson(m.dump());
}

// UI thread: the newest meter frame to the face, ~30 per second (OnIdle runs at the host's idle rate)
void STSW8::OnIdle()
{
  if (mUiStatePending.exchange(false))   // a state was restored while the window is open: the face takes its UI part
  {
    nlohmann::json m; m["t"] = "uiState"; { std::lock_guard<std::mutex> l(mUiMutex); m["json"] = mUiState; }
    SendJson(m.dump(-1, ' ', false, nlohmann::json::error_handler_t::replace));
  }
  if (mUserToFace.exchange(false)) SendUserTable();   // a USER table restored with the state: the face draws it
  const int p = mPublished.load(std::memory_order_acquire);
  if (p < 0 || p == mLastSent) return;
  MeterFrame f = mFrames[p & 1];
  mLastSent = p;
  SendArbitraryMsgFromDelegate(kMsgMeter, (int) sizeof f.d, f.d);
}

#if IPLUG_DSP
static_assert(std::is_same<sample, double>::value, "the engine renders double samples");

void STSW8::OnReset()
{
  mMidiQueue.Resize(GetBlockSize());
  mMidiQueue.Clear();
  mMeterCountdown = 0;
  mTempoIdx = mEngine->paramIndex("tempo");
  ApplyUserTable();                       // a USER table that arrived while no audio ran
  ReadParams(true);                       // the brain's values first: reset() forwards them all
  mBrain.reset(GetSampleRate());
}

void STSW8::ProcessMidiMsg(const IMidiMsg& msg) { mMidiQueue.Add(msg); }

void STSW8::ApplyMidi(const IMidiMsg& msg)
{
  switch (msg.StatusMsg())
  {
    case IMidiMsg::kNoteOn: mBrain.midinote(msg.NoteNumber(), msg.Velocity()); break;
    case IMidiMsg::kNoteOff: mBrain.midinote(msg.NoteNumber(), 0); break;
    case IMidiMsg::kPitchWheel: mBrain.bend(msg.PitchWheel()); break;
    case IMidiMsg::kChannelAftertouch: mBrain.touch(msg.ChannelAfterTouch()); break;
    case IMidiMsg::kControlChange: mBrain.cc((int) msg.ControlChangeIdx(), (int) std::lround(msg.ControlChange(msg.ControlChangeIdx()) * 127)); break;
    default: break;
  }
}

// parameters → brain → engine, as the M4L brain forwards them (value × scale + off); only what changed
void STSW8::ReadParams(bool all)
{
  for (int i = 0; i < kNumParams; i++)
  {
    const double v = GetParam(i)->Value();
    if (!all && v == mLast[i]) continue;
    mLast[i] = v;
    mBrain.setParam(i, v);
  }
}

void STSW8::ProcessBlock(sample** inputs, sample** outputs, int nFrames)
{
  ApplyUserTable();
  ReadParams(false);
  W8Gen& e = *mEngine;
  e.setIndex(mTempoIdx, mTimeInfo.mTempo > 0 ? mTimeInfo.mTempo : 120.0);   // the delay's divisions follow the host
  double in[2] = { 0, 0 }, out[2];
  for (int i = 0; i < nFrames; i++)
  {
    while (!mMidiQueue.Empty() && mMidiQueue.Peek().mOffset <= i) { ApplyMidi(mMidiQueue.Peek()); mMidiQueue.Remove(); }
    e.tick(in, out);
    outputs[0][i] = out[0]; outputs[1][i] = out[1];
  }
  while (!mMidiQueue.Empty()) { ApplyMidi(mMidiQueue.Peek()); mMidiQueue.Remove(); }
  mMidiQueue.Flush(nFrames);
  if ((mMeterCountdown -= nFrames) <= 0) { mMeterCountdown += (int) (GetSampleRate() / 30); PublishMeter(mTimeInfo.mTempo > 0 ? mTimeInfo.mTempo : 0); }
}

// audio thread: write the frame the face is not reading, then publish it (no locks, no allocation)
void STSW8::PublishMeter(double hostTempo)
{
  const int pb = mPublished.load(std::memory_order_relaxed), w = pb + 1;
  MeterFrame& f = mFrames[w & 1];
  const double* m = mBrain.meter();
  for (int i = 0; i < kW8MeterLen; i++) f.d[i] = (float) m[i];
  f.d[110] = (float) hostTempo;   // a free slot before the scope (0–95 the voices, 100–105 the engine's): the face shows it in HOST
  mPublished.store(w, std::memory_order_release);
}
#endif
