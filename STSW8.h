// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
#pragma once

#include "IPlug_include_in_plug_hdr.h"
#include "dsp/W8Params.h"
#include "dsp/W8Gen.h"
#include "dsp/W8Brain.h"
#include "dsp/W8Rom.h"
#include <vector>
#include "IPlugMidi.h"
#include "shared/win/KeyForward.h"
#include <atomic>
#include <memory>
#include <mutex>
#include <set>
#include <string>

using namespace iplug;

enum EMsgTag { kMsgMeter = 1, kMsgJson = 2 };
#include "FaceSize.h"

class STSW8 final : public iplug::Plugin
{
public:
  STSW8(const InstanceInfo& info);
  bool OnMessage(int msgTag, int ctrlTag, int dataSize, const void* pData) override;
  void OnIdle() override;
  void OnUIOpen() override;
  void* OpenWindow(void* pParent) override;
  void CloseWindow() override;
  // the host's computer MIDI keyboard: plain keys the face gets go on to the host (shared/win/KeyForward.h)
  bool OnKeyDown(const IKeyPress& key) override;
  bool OnKeyUp(const IKeyPress& key) override;
  void OnMessageFromWebView(const char* json) override;
  // the state chunk: the parameters (shared/ParamState.h), the face's UI state (preset name, page, quick controls) as a
  // UTF-8 string, then the USER table (its 16384 8-bit values, or none)
  bool SerializeState(IByteChunk& chunk) const override;
  int UnserializeState(const IByteChunk& chunk, int startPos) override;

#if IPLUG_DSP
  void ProcessBlock(sample** inputs, sample** outputs, int nFrames) override;
  void ProcessMidiMsg(const IMidiMsg& msg) override;
  void OnReset() override;

private:
  void PublishMeter(double hostTempo);
  void ReadParams(bool all);
  void ApplyMidi(const IMidiMsg& msg);

  std::unique_ptr<W8Gen> mEngine { new W8Gen() };   // big (eight voices, oversampling filters): on the heap
  W8Brain mBrain { *mEngine };
  bool mOwnBound = false;   // the engine reads the instance's own ROM copy (it has a USER table)
  IMidiQueue mMidiQueue;
  double mLast[kNumParams];
  int mMeterCountdown = 0;
  int mTempoIdx = -1;
#endif
  // engine → face: the gen~ meter buffer image (128 + 512 floats; [110] = the host's tempo), double-buffered
  struct MeterFrame { float d[kW8MeterLen]; };
  MeterFrame mFrames[2] {};
  std::atomic<int> mPublished { -1 };
  int mLastSent = -2;
  double mZoom = 1.0;
  mutable std::mutex mUiMutex;
  std::string mUiState;
  std::atomic<bool> mUiStatePending { false };
  std::set<std::wstring> mAllowed;
  void* mParentWnd = nullptr;
  bool mWebKey = false;   // inside OnMessageFromWebView: the key came from the page
#ifdef OS_WIN
  sts::KeyForward mKeys;
#endif
  // the USER table: kept for the state and the face; its blocks staged here and copied into the instance's own ROM by
  // the audio thread (the shared ROM is never written)
  std::vector<signed char> mUserTab;   // under mUiMutex
  std::vector<double> mOwnRom, mUserStage;
  std::atomic<bool> mUserPending { false }, mUserToFace { false };
  void SetUserTable(const std::vector<signed char>& tab, bool toFace);
  void ApplyUserTable();               // audio thread (or no audio running)
  void SendUserTable();
  void SendJson(const std::string& s) { SendArbitraryMsgFromDelegate(kMsgJson, (int) s.size(), s.c_str()); }
  bool Allowed(const std::wstring& path);
  void OnHello();
};
