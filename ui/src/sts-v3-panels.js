// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// STS-W8 plugin face, v3 — the panels. The browsers (presets, wavetables, patterns), the envelope editor, About, help,
// the menus and the tooltips are drawn by w8-pro.js with its kit; in v3 they take the case's palette: near-black like
// the screen, the case's keys, amber for what is chosen, cyan for what plays — the screen grown over the page.
// Appended last, inside the same closure: these tokens replace v2's (no v2 page draws any more).
T.ground = hx('#0d1013'); T.panel = hx('#0e1215'); T.raised = hx('#1d2226'); T.inset = hx('#050607'); T.cellOff = hx('#2a3035'); T.band = hx('#15191c');
T.border = hx('#2c3237'); T.line = hx('#22282d'); T.t1 = hx('#f2f5f3'); T.t2 = hx('#c8ced2'); T.t3 = hx('#8b949b'); T.tDis = hx('#5a636a'); T.unlit = hx('#2a2f34');
T.body = hx('#121518'); T.rim = hx('#2a3035');
// the product's colour for what is chosen in the panels (W8: its amber)
T.acid = hx(V3P.screen); AMB = T.acid; if (V3P.dimAcid) T.acidDim = hx(V3P.dimAcid); if (V3P.light2) AMB2 = hx(V3P.light2);
