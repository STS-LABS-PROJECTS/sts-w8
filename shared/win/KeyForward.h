// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The host's computer MIDI keyboard with the plugin window in focus. The face is a WebView2, and WebView2 keeps the
// keystrokes: the host (Live's computer keyboard, REAPER's shortcuts) never sees them. iPlug hands the C++ side every
// key the page gets (SKPFUI → OnKeyDown / OnKeyUp); this passes the plain ones on to the window the host gave the
// plugin, as real key messages, so the host plays them as if its own window had focus. The face keeps what it uses:
// Ctrl / Alt combinations, the arrows, Escape, Backspace, Delete, Tab, Enter. A key held down goes down once (the
// browser repeats it; a host would hear new notes), and every key that went down comes up.
#pragma once
#ifdef OS_WIN
#include <windows.h>
#include <bitset>

namespace sts {

class KeyForward
{
public:
  /** the host's window for this editor (the parent it gave the plugin); nullptr when the editor closes */
  void SetHostWindow(void* hwnd) { mHost = (HWND) hwnd; if (!mHost) mDown.reset(); }
  /** true when the key went to the host */
  bool Down(int vk, bool ctrl, bool alt)
  {
    if (!mHost || !Passes(vk, ctrl, alt)) return false;
    if (mDown[vk & 255]) return true;   // the browser's auto-repeat: the host already has it down
    mDown[vk & 255] = true;
    PostMessageW(mHost, WM_KEYDOWN, (WPARAM) vk, Lparam(vk, false));
    return true;
  }
  bool Up(int vk)
  {
    if (!mHost || !mDown[vk & 255]) return false;
    mDown[vk & 255] = false;
    PostMessageW(mHost, WM_KEYUP, (WPARAM) vk, Lparam(vk, true));
    return true;
  }
  /** focus left the page: release whatever is still down, so no note hangs in the host */
  void ReleaseAll() { for (int vk = 0; vk < 256; vk++) if (mDown[vk]) Up(vk); }
  static bool Passes(int vk, bool ctrl, bool alt)
  {
    if (ctrl || alt) return false;
    switch (vk)
    {
      case VK_LEFT: case VK_RIGHT: case VK_UP: case VK_DOWN: case VK_ESCAPE: case VK_BACK: case VK_DELETE: case VK_TAB: case VK_RETURN:
      case VK_SHIFT: case VK_CONTROL: case VK_MENU: case VK_LWIN: case VK_RWIN: return false;
      default: return vk > 0 && vk < 256;
    }
  }
private:
  static LPARAM Lparam(int vk, bool up)
  {
    const UINT scan = MapVirtualKeyW((UINT) vk, MAPVK_VK_TO_VSC);
    LPARAM l = 1 | ((LPARAM) (scan & 0xFF) << 16);   // repeat count 1, the scan code
    if (up) l |= (LPARAM) 1 << 30 | (LPARAM) 1 << 31;   // was down, is being released
    return l;
  }
  HWND mHost = nullptr;
  std::bitset<256> mDown;
};

} // namespace sts
#endif
