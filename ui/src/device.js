// STS-W8 — STS LABS by Stereotape Syndicate
// Copyright (C) 2026 STS LABS by Stereotape Syndicate
// SPDX-License-Identifier: GPL-3.0-or-later
//
// STS-W8 · STS LABS by Stereotape Syndicate
// made by the plugin build
var VERSION = "1.0.0";
var STS_MARK = [["M",0.5,0],["C",0.63261,0,0.75978,0.05268,0.85355,0.14645],["C",0.94732,0.24021,1,0.36739,1,0.5],["C",1,0.63261,0.94732,0.75978,0.85355,0.85355],["C",0.75978,0.94732,0.63261,1,0.5,1],["C",0.36739,1,0.24021,0.94732,0.14645,0.85355],["C",0.05268,0.75978,0,0.63261,0,0.5],["C",0,0.36739,0.05268,0.24021,0.14645,0.14645],["C",0.24021,0.05268,0.36739,0,0.5,0],["Z"],["M",0.5,0.11803],["C",0.45831,0.11803,0.41733,0.12485,0.37854,0.13786],["L",0.43927,0.31893],["C",0.41505,0.32705,0.3927,0.33996,0.37355,0.35687],["L",0.24711,0.21374],["C",0.24122,0.21894,0.23549,0.22433,0.22991,0.22991],["C",0.17643,0.28338,0.14045,0.35108,0.12565,0.42412],["L",0.31282,0.46206],["C",0.30775,0.4871,0.30775,0.5129,0.31282,0.53794],["L",0.12565,0.57588],["C",0.14045,0.64891,0.17643,0.71661,0.22991,0.77009],["C",0.23549,0.77567,0.24123,0.78106,0.24711,0.78626],["L",0.37355,0.64313],["C",0.3927,0.66004,0.41505,0.67295,0.43927,0.68107],["L",0.37854,0.86214],["C",0.41733,0.87515,0.45831,0.88197,0.5,0.88197],["C",0.54169,0.88197,0.58267,0.87515,0.62146,0.86214],["L",0.56073,0.68107],["C",0.58495,0.67295,0.6073,0.66004,0.62645,0.64313],["L",0.75289,0.78626],["C",0.75877,0.78106,0.76451,0.77567,0.77009,0.77009],["C",0.82357,0.71661,0.85955,0.64891,0.87435,0.57588],["L",0.68718,0.53794],["C",0.69225,0.5129,0.69225,0.4871,0.68718,0.46206],["L",0.87435,0.42412],["C",0.85955,0.35108,0.82357,0.28338,0.77009,0.22991],["C",0.76451,0.22433,0.75877,0.21894,0.75289,0.21374],["L",0.62645,0.35687],["C",0.6073,0.33996,0.58495,0.32705,0.56073,0.31893],["L",0.62146,0.13786],["C",0.58267,0.12485,0.54168,0.11803,0.5,0.11803],["Z"]];
var Q = {"VOICES":8,"VT_STRIDE":5,"M_VOICE":0,"M_VSTRIDE":8,"M_FS":100,"M_ACTIVE":101,"M_SCPOS":102,"METER_STEP":103,"M_STEPN":104,"M_LAST":105,"SCOPE":128,"SCOPE_LEN":512,"PAT_STRIDE":5,"ARP":100,"ROM_LEN":2973696};
var PARAMS = [{"k":"tab","n":"Wavetable","s":"Table","type":"enum","e":["Bright Sweep","Hollow","Pulse Width","Sync Saw","Sync Square","Resonant Low","Resonant Band","Vowels","Choir","Talk","Drawbars","Harmonic Walk","Odd Even","Comb","Bells","FM One","FM Two","Metal","Fold","Drive","Bend","Bits","Steps","Noise Bank","Strings","Brass","Pluck","Keys","Bass","Double Saw","Ring","Shapes","User"],"init":0,"gen":"tab"},{"k":"oscw","n":"OSC Wave","s":"OSC Wave","type":"float","min":0,"max":63,"init":40,"gen":"oscw","scale":1,"unit":"int"},{"k":"upper","n":"Upper Wavetable","s":"Upper","type":"enum","e":["Off","On"],"init":1,"gen":"upper"},{"k":"chr","n":"Character","s":"Character","type":"enum","e":["Clean","8-Bit","Raw"],"init":1,"gen":"chr"},{"k":"subm","n":"SUB Mode","s":"SUB Mode","type":"enum","e":["Off","Offset","Direct"],"init":0,"gen":"subm"},{"k":"subw","n":"SUB Wave","s":"SUB Wave","type":"float","min":0,"max":63,"init":0,"gen":"subw","scale":1,"unit":"int"},{"k":"subdet","n":"SUB Detune","s":"SUB Detune","type":"float","min":0,"max":100,"init":0,"gen":"subdet","scale":0.01,"unit":"pct"},{"k":"osclv","n":"OSC Level","s":"OSC Level","type":"float","min":0,"max":100,"init":100,"gen":"osclv","scale":0.01,"unit":"pct"},{"k":"sublv","n":"SUB Level","s":"SUB Level","type":"float","min":0,"max":100,"init":100,"gen":"sublv","scale":0.01,"unit":"pct"},{"k":"e1w","n":"ENV1 > Waves","s":"Env1>Waves","type":"float","min":-100,"max":100,"init":0,"gen":"e1w","scale":0.01,"unit":"pct"},{"k":"cut","n":"Cutoff","s":"Cutoff","type":"float","min":0,"max":100,"init":100,"gen":"cut","scale":0.01,"unit":"pct"},{"k":"res","n":"Emphasis","s":"Emphasis","type":"float","min":0,"max":100,"init":0,"gen":"res","scale":0.01,"unit":"pct"},{"k":"e1f","n":"ENV1 > Filter","s":"Env1>Filter","type":"float","min":-100,"max":100,"init":0,"gen":"e1f","scale":0.01,"unit":"pct"},{"k":"slope","n":"Filter Slope","s":"Slope","type":"enum","e":["24 dB","12 dB"],"init":0,"gen":"slope"},{"k":"rcomp","n":"Emphasis Compensation","s":"Emph Comp","type":"float","min":0,"max":100,"init":0,"gen":"rcomp","scale":0.01,"unit":"pct"},{"k":"a1","n":"ENV1 Attack","s":"Env1 A","type":"float","min":0,"max":100,"init":0,"gen":"a1","scale":0.01,"unit":"pct"},{"k":"d1","n":"ENV1 Decay","s":"Env1 D","type":"float","min":0,"max":100,"init":50,"gen":"d1","scale":0.01,"unit":"pct"},{"k":"s1","n":"ENV1 Sustain","s":"Env1 S","type":"float","min":0,"max":100,"init":0,"gen":"s1","scale":0.01,"unit":"pct"},{"k":"r1","n":"ENV1 Release","s":"Env1 R","type":"float","min":0,"max":100,"init":30,"gen":"r1","scale":0.01,"unit":"pct"},{"k":"a2","n":"ENV2 Attack","s":"Env2 A","type":"float","min":0,"max":100,"init":0,"gen":"a2","scale":0.01,"unit":"pct"},{"k":"d2","n":"ENV2 Decay","s":"Env2 D","type":"float","min":0,"max":100,"init":50,"gen":"d2","scale":0.01,"unit":"pct"},{"k":"s2","n":"ENV2 Sustain","s":"Env2 S","type":"float","min":0,"max":100,"init":100,"gen":"s2","scale":0.01,"unit":"pct"},{"k":"r2","n":"ENV2 Release","s":"Env2 R","type":"float","min":0,"max":100,"init":25,"gen":"r2","scale":0.01,"unit":"pct"},{"k":"a3","n":"ENV3 Attack","s":"Env3 A","type":"float","min":0,"max":100,"init":0,"gen":"a3","scale":0.01,"unit":"pct"},{"k":"d3","n":"ENV3 Decay","s":"Env3 D","type":"float","min":0,"max":100,"init":30,"gen":"d3","scale":0.01,"unit":"pct"},{"k":"e3a","n":"ENV3 Amount","s":"Env3 Amt","type":"float","min":-100,"max":100,"init":0,"gen":"e3a","scale":0.01,"unit":"pct"},{"k":"e3d","n":"ENV3 Destination","s":"Env3 Dest","type":"enum","e":["OSC Pitch","SUB Pitch","Both Pitch","SUB Wave"],"init":0,"gen":"e3d"},{"k":"vlin","n":"VCA Law","s":"VCA Law","type":"enum","e":["Curve","Linear"],"init":0,"gen":"vlin"},{"k":"lfow","n":"LFO Wave","s":"LFO Wave","type":"enum","e":["Triangle","Ramp Down","Ramp Up","Square"],"init":0,"gen":"lfow"},{"k":"lfor","n":"LFO Rate","s":"LFO Rate","type":"float","min":0,"max":100,"init":45,"gen":"lfor","scale":0.01,"unit":"pct"},{"k":"lfod","n":"LFO Delay","s":"LFO Delay","type":"float","min":0,"max":100,"init":0,"gen":"lfod","scale":0.01,"unit":"pct"},{"k":"lfos","n":"LFO Sync","s":"LFO Sync","type":"enum","e":["Free","Key"],"init":0,"gen":"lfos"},{"k":"mwl","n":"Wheel > LFO Amount","s":"Wheel>LFO","type":"float","min":0,"max":100,"init":0,"gen":"mwl","scale":0.01,"unit":"pct"},{"k":"m_key_w","n":"Key > Waves","s":"Key>Waves","type":"float","min":-100,"max":100,"init":0,"gen":"m_key_w","scale":0.01,"unit":"pct"},{"k":"m_key_f","n":"Key > Filter","s":"Key>Filter","type":"float","min":-100,"max":100,"init":0,"gen":"m_key_f","scale":0.01,"unit":"pct"},{"k":"m_key_l","n":"Key > Loudness","s":"Key>Loudne","type":"float","min":-100,"max":100,"init":0,"gen":"m_key_l","scale":0.01,"unit":"pct"},{"k":"m_key_po","n":"Key > OSC Pitch","s":"Key>OPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_key_po","scale":0.01,"unit":"pct"},{"k":"m_key_ps","n":"Key > SUB Pitch","s":"Key>SPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_key_ps","scale":0.01,"unit":"pct"},{"k":"m_vel_w","n":"Velocity > Waves","s":"Veloc>Waves","type":"float","min":-100,"max":100,"init":0,"gen":"m_vel_w","scale":0.01,"unit":"pct"},{"k":"m_vel_f","n":"Velocity > Filter","s":"Veloc>Filter","type":"float","min":-100,"max":100,"init":0,"gen":"m_vel_f","scale":0.01,"unit":"pct"},{"k":"m_vel_l","n":"Velocity > Loudness","s":"Veloc>Loudne","type":"float","min":-100,"max":100,"init":0,"gen":"m_vel_l","scale":0.01,"unit":"pct"},{"k":"m_vel_po","n":"Velocity > OSC Pitch","s":"Veloc>OPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_vel_po","scale":0.01,"unit":"pct"},{"k":"m_vel_ps","n":"Velocity > SUB Pitch","s":"Veloc>SPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_vel_ps","scale":0.01,"unit":"pct"},{"k":"m_mod_w","n":"Mod Wheel > Waves","s":"Mod W>Waves","type":"float","min":-100,"max":100,"init":0,"gen":"m_mod_w","scale":0.01,"unit":"pct"},{"k":"m_mod_f","n":"Mod Wheel > Filter","s":"Mod W>Filter","type":"float","min":-100,"max":100,"init":0,"gen":"m_mod_f","scale":0.01,"unit":"pct"},{"k":"m_mod_l","n":"Mod Wheel > Loudness","s":"Mod W>Loudne","type":"float","min":-100,"max":100,"init":0,"gen":"m_mod_l","scale":0.01,"unit":"pct"},{"k":"m_mod_po","n":"Mod Wheel > OSC Pitch","s":"Mod W>OPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_mod_po","scale":0.01,"unit":"pct"},{"k":"m_mod_ps","n":"Mod Wheel > SUB Pitch","s":"Mod W>SPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_mod_ps","scale":0.01,"unit":"pct"},{"k":"m_tch_w","n":"Touch > Waves","s":"Touch>Waves","type":"float","min":-100,"max":100,"init":0,"gen":"m_tch_w","scale":0.01,"unit":"pct"},{"k":"m_tch_f","n":"Touch > Filter","s":"Touch>Filter","type":"float","min":-100,"max":100,"init":0,"gen":"m_tch_f","scale":0.01,"unit":"pct"},{"k":"m_tch_l","n":"Touch > Loudness","s":"Touch>Loudne","type":"float","min":-100,"max":100,"init":0,"gen":"m_tch_l","scale":0.01,"unit":"pct"},{"k":"m_tch_po","n":"Touch > OSC Pitch","s":"Touch>OPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_tch_po","scale":0.01,"unit":"pct"},{"k":"m_tch_ps","n":"Touch > SUB Pitch","s":"Touch>SPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_tch_ps","scale":0.01,"unit":"pct"},{"k":"m_bnd_w","n":"Bend > Waves","s":"Bend>Waves","type":"float","min":-100,"max":100,"init":0,"gen":"m_bnd_w","scale":0.01,"unit":"pct"},{"k":"m_bnd_f","n":"Bend > Filter","s":"Bend>Filter","type":"float","min":-100,"max":100,"init":0,"gen":"m_bnd_f","scale":0.01,"unit":"pct"},{"k":"m_bnd_l","n":"Bend > Loudness","s":"Bend>Loudne","type":"float","min":-100,"max":100,"init":0,"gen":"m_bnd_l","scale":0.01,"unit":"pct"},{"k":"m_bnd_po","n":"Bend > OSC Pitch","s":"Bend>OPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_bnd_po","scale":0.01,"unit":"pct"},{"k":"m_bnd_ps","n":"Bend > SUB Pitch","s":"Bend>SPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_bnd_ps","scale":0.01,"unit":"pct"},{"k":"m_lfo_w","n":"LFO > Waves","s":"LFO>Waves","type":"float","min":-100,"max":100,"init":0,"gen":"m_lfo_w","scale":0.01,"unit":"pct"},{"k":"m_lfo_f","n":"LFO > Filter","s":"LFO>Filter","type":"float","min":-100,"max":100,"init":0,"gen":"m_lfo_f","scale":0.01,"unit":"pct"},{"k":"m_lfo_l","n":"LFO > Loudness","s":"LFO>Loudne","type":"float","min":-100,"max":100,"init":0,"gen":"m_lfo_l","scale":0.01,"unit":"pct"},{"k":"m_lfo_po","n":"LFO > OSC Pitch","s":"LFO>OPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_lfo_po","scale":0.01,"unit":"pct"},{"k":"m_lfo_ps","n":"LFO > SUB Pitch","s":"LFO>SPitch","type":"float","min":-100,"max":100,"init":0,"gen":"m_lfo_ps","scale":0.01,"unit":"pct"},{"k":"vmode","n":"Voice Mode","s":"Mode","type":"enum","e":["Mono","Poly"],"init":1,"gen":null},{"k":"pvoices","n":"Poly Voices","s":"Voices","type":"float","min":2,"max":8,"init":8,"gen":null,"scale":1,"unit":"int"},{"k":"legato","n":"Legato","s":"Legato","type":"enum","e":["Off","On"],"init":1,"gen":"legato"},{"k":"hold","n":"Hold","s":"Hold","type":"enum","e":["Off","On"],"init":0,"gen":null},{"k":"glide","n":"Glide","s":"Glide","type":"float","min":0,"max":100,"init":0,"gen":"glide","scale":0.01,"unit":"pct"},{"k":"bendv","n":"Bend Range","s":"Bend","type":"float","min":0,"max":12,"init":2,"gen":"bendv","scale":1,"unit":"int"},{"k":"vol","n":"Volume","s":"Volume","type":"float","min":0,"max":100,"init":25,"gen":"vol","scale":0.04,"unit":"pct"},{"k":"tune","n":"Master Tune","s":"Tune","type":"float","min":-100,"max":100,"init":0,"gen":"tune","scale":0.01,"unit":"pct"}];
var KW = {"AT0":0.002,"AT1":1500,"DT0":0.02,"DT1":400,"AOVER":1.25,"DUNDER":0.08,"RUNDER":0.05,"VDB":60,"VPOW":1.6,"VELP":3.3,"CUT0":10,"CUTOCT":11,"POLE":2.2989592227534716,"KLO":0.9,"KHI":3,"DRV":0.5,"LFO0":0.3,"LFO1":40,"DETC":2400,"CVHZ":750,"RAWQ":16777216,"AMP":0.25,"PITCH":12,"WAVES":64,"FILT":0.45454545454545453};
var TSHORT = ["BRIGHT","HOLLOW","PWM","SYNC SAW","SYNC SQR","RESO LP","RESO BP","VOWELS","CHOIR","TALK","DRAWBAR","HARMONIC","ODD·EVEN","COMB","BELLS","FM 1","FM 2","METAL","FOLD","DRIVE","BEND","BITS","STEPS","NOISE","STRINGS","BRASS","PLUCK","KEYS","BASS","DBL SAW","RING","SHAPES","USER"];
var FACTORY = [{"name":"Bass, Leads & Keys","presets":[{"n":"Init","s":{"tab":0,"oscw":40,"upper":1,"chr":1,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":0,"cut":100,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":0,"d2":50,"s2":100,"r2":25,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":25,"tune":0}},{"n":"Gargle Bass","s":{"tab":3,"oscw":0,"upper":1,"chr":1,"subm":2,"subw":60,"subdet":0,"osclv":100,"sublv":70,"e1w":55,"cut":46,"res":30,"e1f":30,"slope":0,"rcomp":0,"a1":0,"d1":38,"s1":0,"r1":30,"a2":0,"d2":60,"s2":75,"r2":25,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":35,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":8,"bendv":2,"vol":45.85,"tune":0},"c":"Bass"},{"n":"Round Sub Bass","s":{"tab":28,"oscw":18,"upper":1,"chr":0,"subm":2,"subw":60,"subdet":0,"osclv":100,"sublv":85,"e1w":0,"cut":48,"res":12,"e1f":22,"slope":0,"rcomp":0,"a1":0,"d1":32,"s1":20,"r1":30,"a2":0,"d2":55,"s2":80,"r2":20,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":12,"bendv":2,"vol":32.42,"tune":0},"c":"Bass"},{"n":"Steel Pluck Bass","s":{"tab":17,"oscw":4,"upper":1,"chr":2,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":40,"cut":52,"res":45,"e1f":32,"slope":0,"rcomp":0,"a1":0,"d1":26,"s1":0,"r1":30,"a2":0,"d2":45,"s2":0,"r2":20,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":40,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":80.53,"tune":0},"c":"Bass"},{"n":"Fold Growl Bass","s":{"tab":18,"oscw":8,"upper":1,"chr":1,"subm":2,"subw":60,"subdet":0,"osclv":100,"sublv":60,"e1w":50,"cut":62,"res":15,"e1f":12,"slope":0,"rcomp":0,"a1":0,"d1":42,"s1":25,"r1":30,"a2":0,"d2":60,"s2":80,"r2":22,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":50,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":6,"bendv":2,"vol":39.4,"tune":0},"c":"Bass"},{"n":"Pulse Pick Bass","s":{"tab":2,"oscw":18,"upper":1,"chr":1,"subm":2,"subw":60,"subdet":0,"osclv":100,"sublv":80,"e1w":30,"cut":50,"res":10,"e1f":22,"slope":0,"rcomp":0,"a1":0,"d1":22,"s1":0,"r1":30,"a2":0,"d2":42,"s2":35,"r2":12,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":30,"m_vel_l":30,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":49.65,"tune":0},"c":"Bass"},{"n":"Glass Lead","s":{"tab":0,"oscw":34,"upper":1,"chr":1,"subm":1,"subw":0,"subdet":16,"osclv":100,"sublv":75,"e1w":0,"cut":82,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":35,"d2":100,"s2":100,"r2":40,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":58,"lfod":55,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":25,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":2.5,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":22,"bendv":2,"vol":31.73,"tune":0},"c":"Leads"},{"n":"Vowel Lead","s":{"tab":7,"oscw":4,"upper":1,"chr":1,"subm":1,"subw":2,"subdet":12,"osclv":100,"sublv":50,"e1w":35,"cut":80,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":62,"d1":70,"s1":80,"r1":50,"a2":30,"d2":50,"s2":100,"r2":45,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":55,"lfod":60,"lfos":0,"mwl":0,"m_key_w":15,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":50,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":2,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":18,"bendv":2,"vol":34.6,"tune":0},"c":"Leads"},{"n":"Sync Fifth Lead","s":{"tab":3,"oscw":6,"upper":1,"chr":2,"subm":1,"subw":0,"subdet":66.3,"osclv":100,"sublv":55,"e1w":45,"cut":70,"res":30,"e1f":15,"slope":0,"rcomp":0,"a1":45,"d1":60,"s1":50,"r1":30,"a2":5,"d2":100,"s2":100,"r2":35,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":10,"bendv":2,"vol":43.9,"tune":0},"c":"Leads"},{"n":"FM Whistle Lead","s":{"tab":15,"oscw":6,"upper":1,"chr":0,"subm":1,"subw":0,"subdet":79.4,"osclv":100,"sublv":30,"e1w":0,"cut":90,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":28,"d2":100,"s2":100,"r2":45,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":66,"lfod":50,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":30,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":40,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":2,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":16,"bendv":2,"vol":27.28,"tune":0},"c":"Leads"},{"n":"Wave Harp","s":{"tab":26,"oscw":0,"upper":1,"chr":0,"subm":1,"subw":0,"subdet":79.4,"osclv":100,"sublv":25,"e1w":70,"cut":88,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":38,"s1":0,"r1":30,"a2":0,"d2":68,"s2":0,"r2":55,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":-15,"m_vel_f":0,"m_vel_l":40,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":49.7,"tune":0},"c":"Plucks"},{"n":"Resonant Drop","s":{"tab":5,"oscw":0,"upper":1,"chr":1,"subm":2,"subw":62,"subdet":0,"osclv":100,"sublv":60,"e1w":75,"cut":86,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":30,"s1":0,"r1":30,"a2":0,"d2":50,"s2":0,"r2":35,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":20,"m_vel_f":0,"m_vel_l":35,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":43.73,"tune":0},"c":"Plucks"},{"n":"Wave Piano","s":{"tab":27,"oscw":28,"upper":1,"chr":1,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":-35,"cut":72,"res":0,"e1f":18,"slope":0,"rcomp":0,"a1":0,"d1":55,"s1":0,"r1":30,"a2":0,"d2":74,"s2":0,"r2":50,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":25,"m_vel_l":55,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":35.2,"tune":0},"c":"Keys"},{"n":"Comb Tine Keys","s":{"tab":13,"oscw":6,"upper":1,"chr":0,"subm":1,"subw":0,"subdet":10,"osclv":100,"sublv":60,"e1w":25,"cut":78,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":60,"s1":0,"r1":30,"a2":0,"d2":78,"s2":0,"r2":55,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":20,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":45,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":30.6,"tune":0},"c":"Keys"},{"n":"FM Tine Keys","s":{"tab":16,"oscw":4,"upper":1,"chr":0,"subm":2,"subw":60,"subdet":0,"osclv":100,"sublv":35,"e1w":30,"cut":84,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":0,"d2":76,"s2":10,"r2":50,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":45,"m_vel_f":0,"m_vel_l":50,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":30.95,"tune":0},"c":"Keys"},{"n":"Bit Drawbars","s":{"tab":10,"oscw":34,"upper":1,"chr":1,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":0,"cut":92,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":0,"d2":100,"s2":100,"r2":12,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":1,"lfow":0,"lfor":72,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":1.2,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":23.67,"tune":0},"c":"Organs"},{"n":"Hollow Pipe","s":{"tab":1,"oscw":14,"upper":1,"chr":0,"subm":1,"subw":22,"subdet":79.4,"osclv":100,"sublv":50,"e1w":0,"cut":80,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":38,"d2":100,"s2":100,"r2":50,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":1,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":17.38,"tune":0},"c":"Organs"}]},{"name":"Synths, Pads & Strings","presets":[{"n":"Talking Chords","s":{"tab":9,"oscw":0,"upper":1,"chr":1,"subm":1,"subw":3,"subdet":10,"osclv":100,"sublv":60,"e1w":80,"cut":76,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":55,"d1":62,"s1":0,"r1":60,"a2":12,"d2":100,"s2":100,"r2":55,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":25.25,"tune":0},"c":"Synths"},{"n":"Brass Wave","s":{"tab":25,"oscw":8,"upper":1,"chr":1,"subm":1,"subw":0,"subdet":14,"osclv":100,"sublv":75,"e1w":50,"cut":56,"res":15,"e1f":25,"slope":0,"rcomp":0,"a1":45,"d1":55,"s1":50,"r1":30,"a2":42,"d2":60,"s2":85,"r2":40,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":30,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":29.73,"tune":0},"c":"Synths"},{"n":"Ring Stab","s":{"tab":30,"oscw":22,"upper":1,"chr":2,"subm":2,"subw":62,"subdet":0,"osclv":100,"sublv":70,"e1w":0,"cut":56,"res":15,"e1f":36,"slope":0,"rcomp":0,"a1":0,"d1":28,"s1":0,"r1":30,"a2":0,"d2":38,"s2":0,"r2":20,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":30,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":31.23,"tune":0},"c":"Stabs"},{"n":"Drive Stab","s":{"tab":19,"oscw":4,"upper":1,"chr":1,"subm":1,"subw":30,"subdet":66.3,"osclv":100,"sublv":50,"e1w":60,"cut":70,"res":10,"e1f":20,"slope":0,"rcomp":0,"a1":0,"d1":30,"s1":0,"r1":30,"a2":0,"d2":44,"s2":0,"r2":25,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":26.92,"tune":0},"c":"Stabs"},{"n":"Formant Chords","s":{"tab":6,"oscw":4,"upper":1,"chr":1,"subm":2,"subw":62,"subdet":10,"osclv":100,"sublv":50,"e1w":60,"cut":72,"res":0,"e1f":10,"slope":0,"rcomp":0,"a1":50,"d1":72,"s1":60,"r1":60,"a2":20,"d2":100,"s2":100,"r2":50,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":24.33,"tune":0},"c":"Chords"},{"n":"Glass Choir","s":{"tab":8,"oscw":14,"upper":1,"chr":0,"subm":1,"subw":6,"subdet":12,"osclv":100,"sublv":70,"e1w":0,"cut":78,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":74,"d2":100,"s2":100,"r2":72,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":22,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":18,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":23.08,"tune":0},"c":"Pads"},{"n":"Ice Sweep Pad","s":{"tab":0,"oscw":0,"upper":1,"chr":1,"subm":1,"subw":63,"subdet":7,"osclv":100,"sublv":45,"e1w":95,"cut":74,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":86,"d1":100,"s1":100,"r1":70,"a2":62,"d2":100,"s2":100,"r2":74,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":20.15,"tune":0},"c":"Pads"},{"n":"Ring Drift Pad","s":{"tab":30,"oscw":10,"upper":1,"chr":2,"subm":2,"subw":22,"subdet":5,"osclv":100,"sublv":60,"e1w":0,"cut":62,"res":25,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":66,"d2":100,"s2":100,"r2":70,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":14,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":32,"m_lfo_f":8,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":29.1,"tune":0},"c":"Pads"},{"n":"Shape Morph Pad","s":{"tab":31,"oscw":30,"upper":0,"chr":0,"subm":1,"subw":0,"subdet":12,"osclv":100,"sublv":60,"e1w":0,"cut":70,"res":10,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":68,"d2":100,"s2":100,"r2":70,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":12,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":45,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":23.38,"tune":0},"c":"Pads"},{"n":"Wave Strings","s":{"tab":24,"oscw":26,"upper":1,"chr":1,"subm":1,"subw":3,"subdet":13,"osclv":100,"sublv":80,"e1w":0,"cut":80,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":60,"d2":100,"s2":100,"r2":60,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":50,"lfod":60,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":30,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":1.5,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":25,"tune":0},"c":"Strings"},{"n":"Odd Ensemble","s":{"tab":12,"oscw":30,"upper":1,"chr":1,"subm":1,"subw":12,"subdet":10,"osclv":100,"sublv":70,"e1w":0,"cut":74,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":55,"d2":100,"s2":100,"r2":55,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":18,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":28,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":19.1,"tune":0},"c":"Strings"},{"n":"Blat Brass","s":{"tab":25,"oscw":0,"upper":1,"chr":1,"subm":2,"subw":63,"subdet":12,"osclv":100,"sublv":60,"e1w":-35,"cut":66,"res":12,"e1f":22,"slope":0,"rcomp":0,"a1":18,"d1":40,"s1":40,"r1":30,"a2":22,"d2":60,"s2":85,"r2":30,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":60,"lfod":65,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":25,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":1.5,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":35.08,"tune":0},"c":"Brass"}]},{"name":"Bells, Arps & Textures","presets":[{"n":"Glass Bell","s":{"tab":14,"oscw":0,"upper":1,"chr":1,"subm":2,"subw":40,"subdet":100,"osclv":100,"sublv":25,"e1w":55,"cut":86,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":62,"s1":0,"r1":30,"a2":0,"d2":80,"s2":0,"r2":72,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":40,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":55.4,"tune":0},"c":"Bells"},{"n":"Metal Chime","s":{"tab":17,"oscw":30,"upper":1,"chr":2,"subm":2,"subw":10,"subdet":92.6,"osclv":100,"sublv":35,"e1w":-40,"cut":82,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":55,"s1":0,"r1":30,"a2":0,"d2":72,"s2":0,"r2":60,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":40,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":50,"tune":0},"c":"Bells"},{"n":"Stepped Arp","s":{"tab":22,"oscw":0,"upper":1,"chr":2,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":50,"cut":60,"res":40,"e1f":30,"slope":0,"rcomp":0,"a1":0,"d1":30,"s1":0,"r1":30,"a2":0,"d2":42,"s2":0,"r2":30,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":30,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":75.45,"tune":0},"c":"Arps"},{"n":"Sync Arp","s":{"tab":4,"oscw":0,"upper":1,"chr":1,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":65,"cut":80,"res":10,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":24,"s1":0,"r1":30,"a2":0,"d2":40,"s2":0,"r2":20,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":30,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":53.35,"tune":0},"c":"Arps"},{"n":"Bit Sequence","s":{"tab":21,"oscw":0,"upper":1,"chr":1,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":35,"cut":50,"res":40,"e1f":35,"slope":0,"rcomp":0,"a1":0,"d1":26,"s1":0,"r1":30,"a2":0,"d2":38,"s2":20,"r2":18,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":50,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":35,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":62.5,"tune":0},"c":"Sequences"},{"n":"Talk Sequence","s":{"tab":9,"oscw":6,"upper":1,"chr":1,"subm":2,"subw":60,"subdet":0,"osclv":100,"sublv":40,"e1w":0,"cut":56,"res":30,"e1f":30,"slope":0,"rcomp":0,"a1":0,"d1":30,"s1":0,"r1":30,"a2":0,"d2":45,"s2":25,"r2":15,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":3,"lfor":62,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":18,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":60.95,"tune":0},"c":"Sequences"},{"n":"Noise Breath","s":{"tab":23,"oscw":0,"upper":1,"chr":2,"subm":2,"subw":30,"subdet":20,"osclv":100,"sublv":50,"e1w":0,"cut":62,"res":30,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":72,"d2":100,"s2":100,"r2":78,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":2,"lfor":10,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":45,"m_lfo_f":12,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":32.8,"tune":0},"c":"Textures"},{"n":"Metal Rain","s":{"tab":17,"oscw":10,"upper":1,"chr":2,"subm":1,"subw":40,"subdet":35,"osclv":100,"sublv":40,"e1w":0,"cut":70,"res":20,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":60,"d2":100,"s2":100,"r2":75,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":1,"lfor":70,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":40,"m_lfo_f":5,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":33.13,"tune":0},"c":"Textures"},{"n":"Walking Drone","s":{"tab":11,"oscw":24,"upper":0,"chr":0,"subm":2,"subw":60,"subdet":66.3,"osclv":100,"sublv":60,"e1w":0,"cut":72,"res":30,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":80,"d2":100,"s2":100,"r2":80,"a3":0,"d3":30,"e3a":0,"e3d":0,"vlin":0,"lfow":0,"lfor":0,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":35,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":0,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":41.15,"tune":0},"c":"Drones"},{"n":"Bit Tom","s":{"tab":28,"oscw":0,"upper":1,"chr":1,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":0,"cut":85,"res":0,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":50,"s1":0,"r1":30,"a2":0,"d2":50,"s2":0,"r2":40,"a3":0,"d3":32,"e3a":50,"e3d":2,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":50,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":48.85,"tune":0},"c":"Percussion"},{"n":"Scan Riser","s":{"tab":11,"oscw":0,"upper":1,"chr":1,"subm":1,"subw":0,"subdet":15,"osclv":100,"sublv":60,"e1w":100,"cut":42,"res":45,"e1f":40,"slope":0,"rcomp":0,"a1":95,"d1":100,"s1":100,"r1":30,"a2":40,"d2":100,"s2":100,"r2":60,"a3":95,"d3":90,"e3a":50,"e3d":2,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":37.72,"tune":0},"c":"FX"},{"n":"Laser Zap","s":{"tab":3,"oscw":0,"upper":1,"chr":2,"subm":0,"subw":0,"subdet":0,"osclv":100,"sublv":100,"e1w":90,"cut":82,"res":20,"e1f":0,"slope":0,"rcomp":0,"a1":0,"d1":30,"s1":0,"r1":30,"a2":0,"d2":50,"s2":0,"r2":30,"a3":0,"d3":36,"e3a":100,"e3d":2,"vlin":0,"lfow":0,"lfor":45,"lfod":0,"lfos":0,"mwl":0,"m_key_w":0,"m_key_f":0,"m_key_l":0,"m_key_po":0,"m_key_ps":0,"m_vel_w":0,"m_vel_f":0,"m_vel_l":0,"m_vel_po":0,"m_vel_ps":0,"m_mod_w":0,"m_mod_f":0,"m_mod_l":0,"m_mod_po":0,"m_mod_ps":0,"m_tch_w":0,"m_tch_f":0,"m_tch_l":0,"m_tch_po":0,"m_tch_ps":0,"m_bnd_w":0,"m_bnd_f":0,"m_bnd_l":0,"m_bnd_po":0,"m_bnd_ps":0,"m_lfo_w":0,"m_lfo_f":0,"m_lfo_l":0,"m_lfo_po":0,"m_lfo_ps":0,"vmode":1,"pvoices":8,"legato":1,"hold":0,"glide":0,"bendv":2,"vol":67.2,"tune":0},"c":"FX"}]}];
var SOUND_KEYS = ["tab","oscw","upper","chr","subm","subw","subdet","osclv","sublv","e1w","cut","res","e1f","slope","rcomp","a1","d1","s1","r1","a2","d2","s2","r2","a3","d3","e3a","e3d","vlin","lfow","lfor","lfod","lfos","mwl","m_key_w","m_key_f","m_key_l","m_key_po","m_key_ps","m_vel_w","m_vel_f","m_vel_l","m_vel_po","m_vel_ps","m_mod_w","m_mod_f","m_mod_l","m_mod_po","m_mod_ps","m_tch_w","m_tch_f","m_tch_l","m_tch_po","m_tch_ps","m_bnd_w","m_bnd_f","m_bnd_l","m_bnd_po","m_bnd_ps","m_lfo_w","m_lfo_f","m_lfo_l","m_lfo_po","m_lfo_ps","vmode","pvoices","legato","hold","glide","bendv","vol","tune"];
var PRODUCT = 'STS-W8', ON_ACCENT = [0.12, 0.07, 0.0];
var W8ROM = (function () {
//
// The STS-W8 "ROM": 32 wavetables of our own, synthesised from recipes written here (additive spectra, formants, sync,
// FM, folding, bits…), nothing taken from any other instrument. Each table has 128 positions: 0–59 its own scan, 60–63
// four fixed basic waves (the same in every table), 64–127 its upper half (a partner scan that closes the ring back to
// 0). Every wave is one cycle of 128 samples quantised to 8 bits (−127 … 127 / 127). Slot 32 is the user's table
// (LOAD WAV), silent until something is loaded.
//
// For the engine every wave is stored as a block of 704 floats: the 128 raw 8-bit samples (read as they are by the
// 8-BIT and RAW characters), then seven band-limited copies of the same wave for the CLEAN character, each with half
// the harmonics of the one before (63, 32, 16, 8, 4, 2, 1) on a table long enough for cubic interpolation.
// Pure functions only: the same code runs in Node (tests, takes), in the device's brain and at the plugin's build.

const ROM = {
  TABLES: 33, USER: 32, WAVES: 128, LEN: 128, BLOCK: 704, H: 63,
  LVOFF: [128, 384, 512, 576, 608, 640, 672], LVN: [256, 128, 64, 32, 32, 32, 32], LVH: [63, 32, 16, 8, 4, 2, 1],
};
const H = ROM.H, TAU = 2 * Math.PI;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
// a seeded random generator (the noise tables must be the same everywhere)
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// ---- a wave as harmonics: re[k], im[k] for k = 1 … 63 (sin and cos parts) ----
const spec = () => ({ s: new Float64Array(H + 1), c: new Float64Array(H + 1) });
/** magnitudes a(k), all in sine phase (a(k) may be signed) */
function mags(a) { const w = spec(); for (let k = 1; k <= H; k++) w.s[k] = a(k); return w; }
/** a time function f(x), x in [0, 1): band-limited to 63 harmonics through a 1024-point FFT */
const FN = 1024;
function fn(f) {
  const re = new Float64Array(FN), im = new Float64Array(FN);
  for (let i = 0; i < FN; i++) re[i] = f(i / FN);
  fft(re, im);
  const w = spec();
  for (let k = 1; k <= H; k++) { w.s[k] = (-2 * im[k]) / FN; w.c[k] = (2 * re[k]) / FN; }
  return w;
}
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k + len / 2;
      const xr = re[p] * c - im[p] * s, xi = re[p] * s + im[p] * c;
      re[p] = re[i + k] - xr; im[p] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi;
    }
  }
}
const mix = (a, b, t) => { const w = spec(); for (let k = 1; k <= H; k++) { w.s[k] = lerp(a.s[k], b.s[k], t); w.c[k] = lerp(a.c[k], b.c[k], t); } return w; };
const shape = (w, g) => { const o = spec(); for (let k = 1; k <= H; k++) { const m = g(k); o.s[k] = w.s[k] * m; o.c[k] = w.c[k] * m; } return o; };

// ---- building blocks (our recipes) ----
const saw = (k) => 1 / k;
const square = (k) => (k % 2 ? 1 / k : 0);
const tri = (k) => (k % 2 ? ((((k - 1) / 2) % 2) ? -1 : 1) / (k * k) : 0);
const pulse = (wd) => (k) => Math.sin(Math.PI * k * wd) / k;
/** a resonant two-pole low-pass at harmonic fc with quality q, as a gain on harmonic k */
const lp2 = (fc, q) => (k) => { const r = k / fc; return 1 / Math.sqrt((1 - r * r) ** 2 + (r / q) ** 2); };
const bp2 = (fc, q) => (k) => { const r = k / fc; return (r / q) / Math.sqrt((1 - r * r) ** 2 + (r / q) ** 2); };
// vowel formants (Hz, bandwidth Hz, gain) read against a C3 cycle (130.8 Hz): on a single cycle a formant sits on a
// fixed harmonic and moves with the note, as wavetable voices do. Public phonetics averages, adult voice.
const F0 = 130.8;
const VOW = {
  a: [[730, 90, 1], [1090, 110, 0.5], [2440, 160, 0.25]],
  e: [[530, 70, 1], [1840, 120, 0.45], [2480, 170, 0.3]],
  i: [[270, 60, 1], [2290, 140, 0.35], [3010, 200, 0.3]],
  o: [[570, 80, 1], [840, 100, 0.55], [2410, 170, 0.12]],
  u: [[300, 60, 1], [870, 110, 0.3], [2240, 170, 0.08]],
  n: [[250, 80, 1], [2000, 300, 0.12], [2900, 300, 0.06]],
};
const lerpV = (a, b, t) => a.map((f, i) => f.map((v, j) => lerp(v, b[i][j], t)));
function vowelAt(seq, t) { const x = clamp(t, 0, 1) * (seq.length - 1), i = Math.min(Math.floor(x), seq.length - 2); return lerpV(VOW[seq[i]], VOW[seq[i + 1]], smooth(x - i)); }
/** a voice: a glottal-like source (tilt) through the formants, plus a breath term */
function voice(fm, tilt = 1.1, widen = 1) {
  return mags((k) => {
    const f = k * F0; let g = 0;
    for (const [fc, bw, a] of fm) { const b = bw * widen; g += a / Math.sqrt(1 + ((f - fc) / (b / 2)) ** 2); }
    return g / k ** tilt * (k === 1 ? 0.6 : 1);
  });
}
/** additive partials [harmonic, amplitude] */
const partials = (list) => { const w = spec(); for (const [k, a] of list) if (k >= 1 && k <= H) w.s[Math.round(k)] += a; return w; };
const fm = (cr, mr, idx) => fn((x) => Math.sin(TAU * cr * x + idx * Math.sin(TAU * mr * x)));
const frac = (x) => x - Math.floor(x);
const fold = (x) => { let y = x; for (let i = 0; i < 8 && Math.abs(y) > 1; i++) y = y > 1 ? 2 - y : -2 - y; return y; };
const walsh = (n, x) => { const i = Math.floor(x * 64); let p = 0, b = i & n; while (b) { p ^= 1; b &= b - 1; } return p ? -1 : 1; };
// piecewise keyframes: interpolate a list of spectra across t
function keys(list, t) { const x = clamp(t, 0, 1) * (list.length - 1), i = Math.min(Math.floor(x), list.length - 2); return mix(list[i], list[i + 1], x - i); }
// keyframes built once per table (seeded where random)
const memo = new Map();
const once = (key, f) => { if (!memo.has(key)) memo.set(key, f()); return memo.get(key); };
function randomSpectra(seed, n, tilt) { const r = rng(seed); return range(n).map(() => mags((k) => (r() * 2 - 1) * (r() < 0.75 ? 1 : 0.15) / k ** tilt)); }
function randomWalks(seed, n) { const r = rng(seed); return range(n).map(() => { const pts = range(16).map(() => r() * 2 - 1); return fn((x) => { const p = x * 16, i = Math.floor(p), f = p - i; return lerp(pts[i % 16], pts[(i + 1) % 16], smooth(f)); }); }); }

// ---- the 32 tables: [name, lower scan (t: 0 … 1 over positions 0–59), upper scan (t over 64–127)] ----
const TABLES = [
  ['Bright Sweep', (t) => shape(mags(saw), lp2(1 + 63 * t ** 2, 0.9)), (t) => mags(pulse(lerp(0.5, 0.03, t)))],
  ['Hollow', (t) => shape(mags(square), lp2(1 + 63 * t ** 2, 0.9)), (t) => shape(mags(square), bp2(lerp(3, 40, t), 2.5))],
  ['Pulse Width', (t) => mags(pulse(lerp(0.5, 0.02, t))), (t) => mags((k) => pulse(lerp(0.02, 0.25, t))(k) * Math.cos(Math.PI * k * 0.5))],
  ['Sync Saw', (t) => fn((x) => 2 * frac(x * (1 + 7 * t)) - 1), (t) => fn((x) => Math.sin(TAU * (1 + 11 * t) * x) * (1 - x))],
  ['Sync Square', (t) => fn((x) => (frac(x * (1 + 7 * t)) < 0.5 ? 1 : -1)), (t) => fn((x) => 1 - 4 * Math.abs(frac(x * (1 + 9 * t) + 0.25) - 0.5))],
  ['Resonant Low', (t) => shape(mags(saw), lp2(2 + 38 * t ** 1.5, 8)), (t) => shape(mags(square), lp2(40 - 38 * t ** 0.7, 12))],
  ['Resonant Band', (t) => shape(mags(pulse(0.25)), bp2(2 + 46 * t ** 1.5, 6)), (t) => { const c = 2 + 30 * t ** 1.5; return shape(mags(saw), (k) => bp2(c, 7)(k) + 0.8 * bp2(c * 1.6, 7)(k)); }],
  ['Vowels', (t) => voice(vowelAt(['a', 'e', 'i'], t)), (t) => voice(vowelAt(['i', 'o', 'u', 'a'], t))],
  ['Choir', (t) => voice(vowelAt(['u', 'o', 'a'], t), 1.4, 1.8), (t) => voice(vowelAt(['a', 'e', 'i'], t), 1.4, 1.8)],
  ['Talk', (t) => voice(vowelAt(['a', 'e', 'i', 'o', 'u', 'n', 'a', 'o', 'e', 'u'], t), 1.0), (t) => voice(vowelAt(['a', 'i', 'o', 'u', 'e', 'i', 'n', 'a'], t), 1.0)],
  ['Drawbars', (t) => { const bars = [1, 2, 3, 4, 6, 8, 10, 12, 16], x = t * bars.length; return partials(bars.map((k, i) => [k, clamp(x - i, 0, 1) * (i < 2 ? 1 : 0.7) + (i === 0 ? 1 : 0)])); },
    (t) => { const bars = [2, 3, 4, 6, 8, 12, 16, 20, 24, 32]; return partials(bars.map((k, i) => [k, Math.max(0, 1 - Math.abs(i - t * 9) / 3)])); }],
  ['Harmonic Walk', (t) => { const n = 2 + t * 58, a = Math.floor(n), f = n - a; return partials([[1, 1], [a, 0.8 * (1 - f)], [a + 1, 0.8 * f]]); },
    (t) => { const n = 1 + t * 62, a = Math.floor(n), f = n - a; return partials([[a, 1 - f], [a + 1, f]]); }],
  ['Odd Even', (t) => mags((k) => (k === 1 ? 1 : k % 2 ? t / k : (1 - t) / k)), (t) => mags((k) => (k === 1 ? 1 : k % 3 === 0 ? 1.4 * t / k : k % 2 ? (1 - t) / k : 0))],
  ['Comb', (t) => shape(mags(saw), (k) => 0.5 + 0.5 * Math.cos(TAU * k * t * 0.5)), (t) => shape(mags(saw), (k) => (0.5 + 0.5 * Math.cos(TAU * k * t * 0.37)) * (0.5 + 0.5 * Math.cos(TAU * k * (0.5 - t * 0.23))))],
  ['Bells', (t) => partials([[4, 1], [8, lerp(0.2, 0.8, t)], [10, 0.6 * t], [12, 0.5], [17, lerp(0.6, 0.1, t)], [22, 0.35 * t], [27, 0.3 * (1 - t)], [33, 0.25 * t * t], [2, 0.4]]),
    (t) => partials([[4, 1], [11, lerp(0.7, 0.2, t)], [22, lerp(0.1, 0.6, t)], [36, lerp(0.4, 0.05, t)], [45, 0.3 * t], [57, 0.2 * t * t]])],
  ['FM One', (t) => fm(1, 1, 8 * t * t), (t) => { const b = 1.6 * t; return fn((x) => { let y = 0; for (let i = 0; i < 6; i++) y = Math.sin(TAU * x + b * y); return y; }); }],
  ['FM Two', (t) => fm(1, 2, 6 * t ** 1.5), (t) => fm(1, 3, 6 * t ** 1.5)],
  ['Metal', (t) => fm(2, 7, 5 * t ** 1.3), (t) => { const a = fn((x) => Math.sin(TAU * 3 * x) * Math.sin(TAU * 7 * x)), b = fn((x) => Math.sin(TAU * 5 * x) * Math.sin(TAU * 11 * x) * Math.sin(TAU * x)); return mix(a, b, t); }],
  ['Fold', (t) => fn((x) => fold((1 + 5 * t) * Math.sin(TAU * x))), (t) => fn((x) => fold((1 + 4 * t) * (0.6 * Math.sin(TAU * x) + 0.4 * (1 - 4 * Math.abs(frac(x * 2 + 0.25) - 0.5)))))],
  ['Drive', (t) => fn((x) => Math.tanh((1 + 19 * t * t) * Math.sin(TAU * x))), (t) => fn((x) => Math.tanh(4 * (Math.sin(TAU * x) + 0.8 * t)))],
  ['Bend', (t) => fn((x) => Math.sin(TAU * x ** (1 + 5 * t))), (t) => { const kx = lerp(0.5, 0.06, t); return fn((x) => Math.sin(Math.PI * (x < kx ? x / kx : 1 + (x - kx) / (1 - kx)))); }],
  ['Bits', (t) => { const L = Math.round(lerp(64, 2, t)); return fn((x) => Math.round(Math.sin(TAU * x) * L / 2) / (L / 2)); }, (t) => { const n = 1 + Math.floor(t * 62.999); return fn((x) => walsh(n, x)); }],
  ['Steps', (t) => { const S = Math.round(lerp(64, 2, t ** 0.6)); return fn((x) => Math.sin(TAU * (Math.floor(x * S) + 0.5) / S)); }, (t) => { const S = Math.round(lerp(32, 2, t ** 0.6)); return fn((x) => 2 * ((Math.floor(x * S) + 0.5) / S) - 1); }],
  ['Noise Bank', (t) => keys(once('nb', () => randomSpectra(1103, 9, 0.6)), t), (t) => keys(once('nw', () => randomWalks(7919, 9)), t)],
  ['Strings', (t) => shape(mags(saw), (k) => lp2(3 + 40 * t, 0.8)(k) * (1 + 1.2 * bp2(3.5, 3)(k) + 0.9 * bp2(8, 3)(k) + 0.6 * bp2(19, 3)(k))),
    (t) => shape(mags((k) => saw(k) + (k % 2 ? 0.6 * t / k : 0)), (k) => 1 + 0.5 * Math.sin(k * 1.7) * t)],
  ['Brass', (t) => mags((k) => (1 + 2 * bp2(9, 2)(k)) / k ** lerp(3, 0.8, t)), (t) => mags((k) => (1 + 3 * bp2(lerp(6, 14, t), 3)(k)) / k ** lerp(1, 0.6, t))],
  ['Pluck', (t) => mags((k) => Math.sin(Math.PI * k * lerp(0.5, 0.03, t)) / k ** 1.5), (t) => mags((k) => Math.sin(Math.PI * k * 0.13) / k ** 1.5 * lp2(lerp(60, 3, t), 0.7)(k))],
  ['Keys', (t) => partials([[1, 1], [2, 0.4 * t], [3, 0.15], [7, lerp(0.05, 0.6, t)], [14, 0.25 * t * t], [21, 0.1 * t]]), (t) => mags((k) => pulse(lerp(0.3, 0.06, t))(k) * (1 + bp2(lerp(5, 25, t), 3)(k)))],
  ['Bass', (t) => fn((x) => Math.tanh((1 + 6 * t) * (Math.sin(TAU * x) + 0.5 * Math.sin(2 * TAU * x)))), (t) => shape(mags(saw), (k) => 0.15 + bp2(lerp(3, 10, t), 4)(k))],
  ['Double Saw', (t) => mags((k) => (1 + Math.cos(TAU * k * 0.5 * t)) / k), (t) => mags((k) => lerp(saw(k), square(k), t))],
  ['Ring', (t) => { const m = 2 + t * 12, a = Math.floor(m), f = m - a; return mix(fn((x) => Math.sin(TAU * x) * Math.sin(TAU * a * x)), fn((x) => Math.sin(TAU * x) * Math.sin(TAU * (a + 1) * x)), f); },
    (t) => { const m = 3 + t * 9, a = Math.floor(m), f = m - a; return mix(fn((x) => Math.sin(TAU * x) * Math.sin(TAU * 2 * x) * Math.sin(TAU * a * x)), fn((x) => Math.sin(TAU * x) * Math.sin(TAU * 2 * x) * Math.sin(TAU * (a + 1) * x)), f); }],
  ['Shapes', (t) => { const p = lerp(0.5, 0.985, t); return fn((x) => (x < p ? -1 + 2 * x / p : 1 - 2 * (x - p) / (1 - p))); },
    (t) => keys(once('sh', () => [mags((k) => (k === 1 ? 1 : 0)), mags(tri), mags(square), mags(saw)]), t)],
];
const TABLE_NAMES = [...TABLES.map((t) => t[0]), 'User'];
// the four basic waves at positions 60–63 of every table
const BASIC = [mags((k) => (k === 1 ? 1 : 0)), mags(pulse(0.12)), mags(square), mags(saw)];

// ---- synthesis: 128 samples from the harmonics, normalised to full scale, quantised to 8 bits ----
const SIN = new Float64Array(128), COS = new Float64Array(128);
for (let i = 0; i < 128; i++) { SIN[i] = Math.sin((TAU * i) / 128); COS[i] = Math.cos((TAU * i) / 128); }
function render8(w) {
  const y = new Float64Array(128); let pk = 0;
  for (let k = 1; k <= H; k++) { const s = w.s[k], c = w.c[k]; if (s === 0 && c === 0) continue; for (let i = 0; i < 128; i++) { const j = (k * i) & 127; y[i] += s * SIN[j] + c * COS[j]; } }
  for (let i = 0; i < 128; i++) pk = Math.max(pk, Math.abs(y[i]));
  const out = new Float64Array(128);
  if (pk > 1e-9) for (let i = 0; i < 128; i++) out[i] = Math.round((y[i] / pk) * 127) / 127;
  return out;
}
/** one table position's wave spectrum (t = 0 … 59 lower, 60 … 63 basic, 64 … 127 upper) */
function waveSpec(tab, pos) {
  if (pos >= 60 && pos <= 63) return BASIC[pos - 60];
  const [, lo, up] = TABLES[tab];
  return pos < 60 ? lo(pos / 59) : up((pos - 64) / 63);
}
/** the raw ROM: TABLES × 128 positions × 128 samples (8-bit values as floats); the user slot left silent */
function buildRaw() {
  const raw = new Float32Array(ROM.TABLES * ROM.WAVES * ROM.LEN);
  for (let t = 0; t < TABLES.length; t++) for (let p = 0; p < ROM.WAVES; p++) raw.set(render8(waveSpec(t, p)), (t * ROM.WAVES + p) * ROM.LEN);
  return raw;
}
/** the engine's buffer: per wave the raw samples and the seven band-limited copies (CLEAN). `raw` may hold a user table. */
function buildBlocks(raw, tables = range(ROM.TABLES)) {
  const out = new Float32Array(ROM.TABLES * ROM.WAVES * ROM.BLOCK);
  const tabs = ROM.LVN.map((N) => ({ N, s: Float64Array.from(range(N), (i) => Math.sin((TAU * i) / N)), c: Float64Array.from(range(N), (i) => Math.cos((TAU * i) / N)) }));
  const a = new Float64Array(H + 1), b = new Float64Array(H + 1);
  for (const t of tables) for (let p = 0; p < ROM.WAVES; p++) {
    const src = (t * ROM.WAVES + p) * ROM.LEN, dst = (t * ROM.WAVES + p) * ROM.BLOCK;
    let any = false;
    for (let i = 0; i < 128; i++) { out[dst + i] = raw[src + i]; if (raw[src + i] !== 0) any = true; }
    if (!any) continue;
    // the wave's harmonics (DC and the Nyquist bin left out)
    for (let k = 1; k <= H; k++) { let s = 0, c = 0; for (let i = 0; i < 128; i++) { const j = (k * i) & 127; s += raw[src + i] * SIN[j]; c += raw[src + i] * COS[j]; } a[k] = (2 * s) / 128; b[k] = (2 * c) / 128; }
    for (let L = 0; L < 7; L++) {
      const { N, s: ts, c: tc } = tabs[L], o = dst + ROM.LVOFF[L];
      for (let i = 0; i < N; i++) { let y = 0; for (let k = 1; k <= ROM.LVH[L]; k++) { const j = (k * i) % N; y += a[k] * ts[j] + b[k] * tc[j]; } out[o + i] = y; }
    }
  }
  return out;
}
/** both at once: { raw, blocks } */
function buildRom() { const raw = buildRaw(); return { raw, blocks: buildBlocks(raw) }; }

return { ROM: ROM, TABLES: TABLES, TABLE_NAMES: TABLE_NAMES, buildRaw: buildRaw, buildBlocks: buildBlocks };
})();
//
// STS-W8 — the user's own wavetable (LOAD WAV): any WAV of single cycles laid end to end (frames of 2048, 1024, 512,
// 256 or 128 samples, or one cycle alone) becomes the USER table: its frames spread over positions 0–59 and the upper
// half 64–127 (the basic waves stay at 60–63), each frame band-limited to 63 harmonics, normalised and quantised to
// 8 bits like the ROM. The table is kept with the Live set (a hidden pattr, three 8-bit values to a number) and in a
// preset (as text). Plain script: concatenated into the device's v8ui, loaded by the tests.
var W8WAV = (function () {
  var LEN = 128, POS = 128, H = 63;
  /** how long a frame is: the largest of 2048 … 128 that divides the file, made shorter while its frames hold the
   *  same cycle twice over (a file of 64 × 256 also divides by 2048); a file that divides by none is one cycle */
  function frameLength(n, x) {
    var c = [2048, 1024, 512, 256, 128], i, F = 0;
    for (i = 0; i < c.length; i++) if (n >= c[i] && n % c[i] === 0) { F = c[i]; break; }
    if (!F) return n <= 4096 ? n : 2048;
    while (x && F > 128 && n % (F / 2) === 0 && twice(x, F)) F /= 2;
    return F;
  }
  /** do the frames of length F repeat at F/2 (the halves alike)? */
  function twice(x, F) {
    var frames = Math.floor(x.length / F), step = Math.max(1, Math.floor(frames / 8)), num = 0, den = 0, h = F / 2, f, i;
    for (f = 0; f < frames; f += step) { var a = f * F; for (i = 0; i < h; i++) { var p = x[a + i], q = x[a + h + i]; num += p * q; den += 0.5 * (p * p + q * q); } }
    return den > 1e-9 && num / den > 0.9;
  }
  /** one frame (any length) → 128 samples: its first 63 harmonics, normalised, 8-bit */
  function resample(x, a, n) {
    var s = new Float64Array(H + 1), c = new Float64Array(H + 1), k, i, y = new Float64Array(LEN), pk = 0, out = new Array(LEN);
    for (k = 1; k <= H && k < n / 2; k++) { var sr = 0, cr = 0, w = 2 * Math.PI * k / n; for (i = 0; i < n; i++) { sr += x[a + i] * Math.sin(w * i); cr += x[a + i] * Math.cos(w * i); } s[k] = 2 * sr / n; c[k] = 2 * cr / n; }
    for (i = 0; i < LEN; i++) { var v = 0; for (k = 1; k <= H; k++) { if (s[k] === 0 && c[k] === 0) continue; var q = 2 * Math.PI * k * i / LEN; v += s[k] * Math.sin(q) + c[k] * Math.cos(q); } y[i] = v; pk = Math.max(pk, Math.abs(v)); }
    for (i = 0; i < LEN; i++) out[i] = pk > 1e-6 ? Math.round(y[i] / pk * 127) : 0;
    return out;
  }
  /** samples (one channel) + the four basic waves (4 × 128 values, −127 … 127) → the table: 128 × 128 values */
  function fromSamples(x, basics) {
    var n = x.length; if (n < 16) return null;
    var F = frameLength(n, x), frames = Math.max(1, Math.floor(n / F)), tab = [], j = 0, p;
    for (p = 0; p < POS; p++) {
      if (p >= 60 && p <= 63) { tab.push(basics[p - 60].slice()); continue; }
      var f = frames === 1 ? 0 : Math.round(j * (frames - 1) / 123); j++;
      tab.push(resample(x, f * F, F));
    }
    return { table: tab, frames: frames, frame: F };
  }
  /** the table → numbers for the pattr (three values to a number, each + 127 → 0 … 254) */
  function pack(tab) {
    var flat = [], out = [], i; tab.forEach(function (w) { for (var k = 0; k < LEN; k++) flat.push(w[k] + 127); });
    for (i = 0; i < flat.length; i += 3) out.push(flat[i] + 256 * (flat[i + 1] || 0) + 65536 * (flat[i + 2] || 0));
    return out;
  }
  function unpack(list) {
    if (!list || list.length < Math.ceil(LEN * POS / 3)) return null;
    var flat = [], i; for (i = 0; i < list.length; i++) { var v = Math.round(list[i]); flat.push(v & 255, (v >> 8) & 255, (v >> 16) & 255); }
    var tab = []; for (i = 0; i < POS; i++) tab.push(flat.slice(i * LEN, (i + 1) * LEN).map(function (b) { return Math.max(-127, Math.min(127, b - 127)); }));
    return tab;
  }
  // as text inside a preset: base64 of the 16384 bytes
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function toText(tab) {
    var b = [], s = '', i; tab.forEach(function (w) { for (var k = 0; k < LEN; k++) b.push(w[k] + 127); });
    for (i = 0; i < b.length; i += 3) { var v = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0); s += B64[(v >> 18) & 63] + B64[(v >> 12) & 63] + (i + 1 < b.length ? B64[(v >> 6) & 63] : '=') + (i + 2 < b.length ? B64[v & 63] : '='); }
    return s;
  }
  function fromText(s) {
    if (typeof s !== 'string' || s.length < 4) return null;
    var b = [], i; for (i = 0; i + 3 < s.length; i += 4) { var v = (B64.indexOf(s[i]) << 18) | (B64.indexOf(s[i + 1]) << 12) | ((s[i + 2] === '=' ? 0 : B64.indexOf(s[i + 2])) << 6) | (s[i + 3] === '=' ? 0 : B64.indexOf(s[i + 3])); b.push((v >> 16) & 255); if (s[i + 2] !== '=') b.push((v >> 8) & 255); if (s[i + 3] !== '=') b.push(v & 255); }
    if (b.length < LEN * POS) return null;
    var tab = []; for (i = 0; i < POS; i++) tab.push(b.slice(i * LEN, (i + 1) * LEN).map(function (q) { return Math.max(-127, Math.min(127, q - 127)); }));
    return tab;
  }
  return { fromSamples: fromSamples, pack: pack, unpack: unpack, toText: toText, fromText: fromText, frameLength: frameLength };
})();


//
// The STS family look, shared by the devices' faces (v8ui): colours, type, rounded panels, glow strokes, knobs,
// pills, segmented switches, number fields, icon buttons, selectors, the STS mark and wordmark. The device's own
// script defines what these read: R (hit regions), hover, drag, shown / vals / spec (parameter values), fmt()
// (value text), noteFlash, spin, VERSION, STS_MARK.

var LIME = [0.79, 1.0, 0.32], PINK = [1.0, 0.34, 0.56], CYAN = [0.32, 0.84, 1.0], BLUE = [0.47, 0.6, 1.0], AMBER = [1.0, 0.74, 0.32];
var ORANGE = [1.0, 0.56, 0.2], RED = [1.0, 0.38, 0.33], VIOLET = [0.66, 0.5, 1.0];
// each STS device has its own colour (STS-ACID lime): ACCENT, and the gradients of its mark and wordmark
var ACCENT = LIME, MARK_A = LIME, MARK_B = CYAN, WORD_B = [0.45, 1, 0.8];
var INK = [0.92, 0.93, 0.95], DIM = [0.52, 0.54, 0.6], FAINT = [0.33, 0.35, 0.4];
var F_BOLD = 'Ableton Sans Bold', F_MED = 'Ableton Sans Medium', F_LIGHT = 'Ableton Sans Light';
var g = mgraphics;
// where the face runs: 'live' (the Max for Live device) or 'plugin' (the VST3/CLAP build defines HOST_KIND before this file)
var HOST = typeof HOST_KIND !== 'undefined' ? HOST_KIND : 'live';
function rgba(c, a) { g.set_source_rgba(c[0], c[1], c[2], a === undefined ? 1 : a); }
function mix(c, d, t) { return [c[0] + (d[0] - c[0]) * t, c[1] + (d[1] - c[1]) * t, c[2] + (d[2] - c[2]) * t]; }
function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.new_path(); g.move_to(x + r, y); g.line_to(x + w - r, y); g.arc(x + w - r, y + r, r, -Math.PI / 2, 0); g.line_to(x + w, y + h - r);
  g.arc(x + w - r, y + h - r, r, 0, Math.PI / 2); g.line_to(x + r, y + h); g.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI); g.line_to(x, y + r);
  g.arc(x + r, y + r, r, Math.PI, 1.5 * Math.PI); g.close_path();
}
function vgrad(y0, y1, stops) { var p = g.pattern_create_linear(0, y0, 0, y1); stops.forEach(function (s) { p.add_color_stop_rgba(s[0], s[1][0], s[1][1], s[1][2], s[2]); }); g.set_source(p); }
function font(f, size) { g.select_font_face(f); g.set_font_size(size); }
/** text with letter spacing; align 0 left, 0.5 centre, 1 right; returns the width */
function text(str, x, y, f, size, col, a, align, track) {
  font(f, size); track = track || 0; str = '' + str;
  var w = 0, ws = []; for (var i = 0; i < str.length; i++) { var cw = g.text_measure(str[i])[0]; ws.push(cw); w += cw; } w += track * Math.max(0, str.length - 1);
  var cx = x - w * (align || 0);
  if (col) rgba(col, a);
  if (!track) { g.move_to(cx, y); g.show_text(str); return w; }
  for (var k = 0; k < str.length; k++) { g.move_to(cx, y); g.show_text(str[k]); cx += ws[k] + track; }
  return w;
}
/** stroke the current path as a soft glow + core */
function glowStroke(col, a, width) {
  g.set_line_cap('round');
  rgba(col, 0.06 * a); g.set_line_width(width * 5); g.stroke_preserve();
  rgba(col, 0.14 * a); g.set_line_width(width * 2.6); g.stroke_preserve();
  rgba(col, a); g.set_line_width(width); g.stroke();
}
/** a section of the face: no card around it (v2, flat) — an open zone with a hairline on its left */
function panel(x, y, w, h) {
  if (x > 12) { g.new_path(); g.move_to(x - 3.5, y + 10); g.line_to(x - 3.5, y + h - 10); rgba([1, 1, 1], 0.07); g.set_line_width(1); g.stroke(); }
}
/** a section with its name: a small accent dot and the label, nothing boxed */
function stsSection(x, w, name, col) {
  panel(x, 6, w, 157);
  if (name) { g.new_path(); g.arc(x + 12.5, 17, 1.8, 0, 2 * Math.PI); rgba(col || ACCENT, 0.9); g.fill(); text(name, x + 19, 20, F_BOLD, 7.5, DIM, 1, 0, 1.6); }
}
/** an LED (a lamp with a soft halo when lit) */
function stsLed(cx, cy, on, col) {
  if (on) { var h = g.pattern_create_radial(cx, cy, 0, cx, cy, 7); h.add_color_stop_rgba(0, col[0], col[1], col[2], 0.45); h.add_color_stop_rgba(1, col[0], col[1], col[2], 0); g.set_source(h); g.new_path(); g.arc(cx, cy, 7, 0, 2 * Math.PI); g.fill(); }
  g.new_path(); g.arc(cx, cy, 2.6, 0, 2 * Math.PI); rgba(on ? mix(col, [1, 1, 1], 0.3) : [0.2, 0.21, 0.23], 1); g.fill();
}
/** a flat key: a soft fill, tinted when on (no outline) */
function stsKey(x, y, w, h, on, col, hot) {
  rr(x, y, w, h, Math.min(5, h / 2)); if (on) rgba(col, hot ? 0.24 : 0.17); else rgba([1, 1, 1], hot ? 0.09 : 0.05); g.fill();
}
/** a switch with an LED and its label (the family's on / off control) */
function stsLedSwitch(id, x, y, w, label, on, col, key, value) {
  var hot = hover === id, h = 16; R.push({ id: id, kind: 'toggle', extra: key, x: x, y: y, w: w, h: h });
  stsKey(x, y, w, h, on, col, hot); stsLed(x + 8.5, y + h / 2, on, col);
  if (value) text(value, x + 16 + (w - 20) / 2, y + 11.5, F_MED, 8.5, col, 1, 0.5, 0.2);
  else text(label, x + 16 + (w - 20) / 2, y + 11, F_BOLD, 7.5, on ? INK : DIM, 1, 0.5, 0.8);
}
/** the page tabs: words in a column, the page shown in the accent with a bar beside it (no boxes); the SEQ tab
 *  pulses with the steps while the sequencer runs */
function stsPageTabs(x, w, labels, seqIndex, running, onText) {
  panel(x, 6, w, 157);
  var th = 151 / labels.length;
  for (var i = 0; i < labels.length; i++) {
    var ty = 9 + i * th, sel = page === i, id = 'page:' + i, hot = hover === id;
    R.push({ id: id, kind: 'page', n: i, x: x, y: ty, w: w, h: th });
    if (sel) { rr(x + 1, ty + 5, 2.5, th - 10, 1.25); rgba(ACCENT, 1); g.fill(); rr(x + 5, ty + 2, w - 7, th - 4, 5); rgba(ACCENT, 0.1); g.fill(); }
    var run = i === seqIndex && !sel && running, pl = 0.55 + 0.45 * (seqCur >= 0 ? seqFlash[seqCur] : 0);
    var tc = sel ? ACCENT : run ? ACCENT : hot ? INK : DIM, ta = run ? pl : 1;
    if (th < 36) text(labels[i], x + w / 2 + 2, ty + th / 2 + 2.8, F_BOLD, 7.5, tc, ta, 0.5, 0.4);   // short tabs: the word across
    else { g.save(); g.translate(x + w / 2 + 4.6, ty + th / 2); g.rotate(-Math.PI / 2); text(labels[i], 0, 0, F_BOLD, 7.5, tc, ta, 0.5, 1.4); g.restore(); }
  }
}
/** the sequencer's mode switch — the same control, in the same place (the SEQ header's left end), on every device:
 *  OFF | SEQ (| ARP) */
function stsSeqMode(x, y, k, labels) { segmented('sw:' + k, k, x, y, 34 * labels.length, 16, labels, ACCENT); return x + 34 * labels.length + 4; }
/** the sequencer's clock: FREE (its own tempo) | LIVE (Live's transport; HOST in the plugin), then the tempo field */
function stsSeqSync(x, y, k, live) {
  segmented('sw:' + k, k, x, y, 60, 16, ['FREE', HOST === 'plugin' ? 'HOST' : 'LIVE'], ACCENT);
  field('f:bpm', 'bpm', x + 64, y, 52, 16, live ? 'SYNC' : vals.bpm.toFixed(1), 'BPM', live);
  return x + 120;
}


var A0 = 0.75 * Math.PI, SWEEP = 1.5 * Math.PI;
/** quiet: no label / value text under it (its label is drawn by someone else, e.g. a switch) */
function knob(k, cx, cy, r, label, col, quiet) {
  var p = spec[k], t = clamp01((shown[k] - p.min) / (p.max - p.min)), bip = p.min < 0, id = 'k:' + k;
  var hot = hover === id || (drag && drag.id === id);
  R.push({ id: id, kind: 'knob', k: k, x: cx - r - 6, y: cy - r - 6, w: 2 * r + 12, h: 2 * r + 22 });
  var tr = r + 4.5, a = A0 + t * SWEEP, from = bip ? 1.5 * Math.PI : A0;
  g.set_line_cap('round');
  g.new_path(); g.arc(cx, cy, tr, A0, A0 + SWEEP); rgba([1, 1, 1], hot ? 0.12 : 0.065); g.set_line_width(2.2); g.stroke();
  if (Math.abs(a - from) > 0.01) { g.new_path(); if (a >= from) g.arc(cx, cy, tr, from, a); else g.arc(cx, cy, tr, a, from); glowStroke(col, hot ? 1 : 0.92, 2.2); }
  // body: a flat disc, lit softly from above (v2: no rim, no drop shadow)
  vgrad(cy - r, cy + r, [[0, [hot ? 0.25 : 0.21, hot ? 0.255 : 0.215, hot ? 0.28 : 0.235], 1], [1, [0.115, 0.12, 0.135], 1]]);
  g.new_path(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.fill();
  // pointer
  var ca = Math.cos(a), sa = Math.sin(a);
  g.new_path(); g.move_to(cx + ca * r * 0.32, cy + sa * r * 0.32); g.line_to(cx + ca * r * 0.78, cy + sa * r * 0.78);
  g.set_line_cap('round'); rgba(INK, 0.95); g.set_line_width(r > 16 ? 2.4 : 2); g.stroke();
  // label, or the value while hovered / dragged
  var ly = cy + r + 15;
  if (quiet) return;
  if (hot) text(fmt(k, vals[k]), cx, ly, F_MED, 9, col, 1, 0.5, 0.3);
  else text(label, cx, ly, F_BOLD, 7.5, DIM, 1, 0.5, 1.2);
}
function pill(id, x, y, w, h, label, on, col, kind, extra, size) {
  var hot = hover === id; R.push({ id: id, kind: kind || 'button', x: x, y: y, w: w, h: h, extra: extra });
  rr(x, y, w, h, h / 2);
  if (on) { vgrad(y, y + h, [[0, col, 0.95], [1, mix(col, [0, 0, 0], 0.18), 0.95]]); g.fill(); rr(x, y, w, h, h / 2); glowStroke(col, 0.5, 1); }
  else { rgba([1, 1, 1], hot ? 0.1 : 0.055); g.fill(); }
  if (label) text(label, x + w / 2, y + h / 2 + (size || 7.5) * 0.4, F_BOLD, size || 7.5, on ? [0.06, 0.07, 0.05] : (hot ? INK : DIM), 1, 0.5, size ? 0.6 : 1);
}
function segmented(id, k, x, y, w, h, labels, col) {
  var n = labels.length, sw = w / n, pos = shown[k], hot = hover === id;
  R.push({ id: id, kind: 'seg', k: k, x: x, y: y, w: w, h: h, n: n });
  rr(x, y, w, h, h / 2); rgba(hot ? [1, 1, 1] : [0, 0, 0], hot ? 0.07 : 0.3); g.fill();
  var kx = x + 2 + pos * sw; rr(kx, y + 2, sw - 4, h - 4, (h - 4) / 2); vgrad(y, y + h, [[0, col, 1], [1, mix(col, [0, 0, 0], 0.2), 1]]); g.fill();
  rr(kx, y + 2, sw - 4, h - 4, (h - 4) / 2); glowStroke(col, 0.35, 1);
  for (var i = 0; i < n; i++) { var on = Math.round(vals[k]) === i; text(labels[i], x + sw * (i + 0.5), y + h / 2 + 3, F_BOLD, 7.5, on ? [0.06, 0.07, 0.05] : DIM, 1, 0.5, 1); }
}
function field(id, k, x, y, w, h, value, unit, dim) {
  var hot = hover === id || (drag && drag.id === id); R.push({ id: id, kind: 'field', k: k, x: x, y: y, w: w, h: h });
  rr(x, y, w, h, 4); rgba([0, 0, 0], 0.3); g.fill(); if (hot) { rr(x + 0.5, y + 0.5, w - 1, h - 1, 4); rgba(ACCENT, 0.5); g.set_line_width(1); g.stroke(); }
  var vw = text(value, x + 7, y + h / 2 + 3.5, F_MED, 10, dim ? FAINT : INK, 1, 0, 0);
  text(unit, x + 11 + vw, y + h / 2 + 3, F_BOLD, 7.5, dim ? FAINT : DIM, 1, 0, 1);
}
function iconButton(id, x, y, w, h, draw) {
  var hot = hover === id; R.push({ id: id, kind: 'button', x: x, y: y, w: w, h: h });
  rr(x, y, w, h, 4); rgba([1, 1, 1], hot ? 0.1 : 0.045); g.fill();
  rgba(hot ? INK : DIM, 1); g.set_line_width(1.4); g.set_line_cap('round'); draw(x + w / 2, y + h / 2);
}
function chevron(cx, cy, d, hot) { g.new_path(); g.move_to(cx - d * 2, cy - 3.5); g.line_to(cx + d * 2, cy); g.line_to(cx - d * 2, cy + 3.5); rgba(hot ? ACCENT : DIM, 1); g.set_line_width(1.4); g.set_line_cap('round'); g.stroke(); }
function arrow(cx, cy, d) { g.new_path(); g.move_to(cx - d * 4, cy); g.line_to(cx + d * 4, cy); g.move_to(cx + d * 1, cy - 3); g.line_to(cx + d * 4, cy); g.line_to(cx + d * 1, cy + 3); g.stroke(); }

var spin = 0;
function stsMark(cx, cy, size, angle) {
  var ca = Math.cos(angle), sa = Math.sin(angle), px = function (u, v) { var X = (u - 0.5) * size, Y = (v - 0.5) * size; return [cx + X * ca - Y * sa, cy + X * sa + Y * ca]; };
  g.new_path();
  for (var i = 0; i < STS_MARK.length; i++) {
    var c = STS_MARK[i], a1, a2, a3;
    if (c[0] === 'M') { a1 = px(c[1], c[2]); g.move_to(a1[0], a1[1]); }
    else if (c[0] === 'L') { a1 = px(c[1], c[2]); g.line_to(a1[0], a1[1]); }
    else if (c[0] === 'C') { a1 = px(c[1], c[2]); a2 = px(c[3], c[4]); a3 = px(c[5], c[6]); g.curve_to(a1[0], a1[1], a2[0], a2[1], a3[0], a3[1]); }
    else g.close_path();
  }
}
function markFill(cx, cy, size) { var p = g.pattern_create_linear(cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2); p.add_color_stop_rgba(0, MARK_A[0], MARK_A[1], MARK_A[2], 1); p.add_color_stop_rgba(1, MARK_B[0], MARK_B[1], MARK_B[2], 1); g.set_source(p); }
function logo(x, y, word) {
  var cx = x + 11, cy = y + 11.5, size = 22.5;
  R.push({ id: 'logo', kind: 'button', x: x - 4, y: y - 4, w: 138, h: 28 });
  if (noteFlash > 0.02) { stsMark(cx, cy, size * (1.06 + 0.12 * (1 - noteFlash)), spin); rgba(ACCENT, 0.3 * noteFlash); g.fill(); }
  stsMark(cx, cy, size, spin); markFill(cx, cy, size); g.fill();
  // wordmark
  var tx = x + 28, by = y + 17.5;
  var w1 = text('STS', tx, by, F_LIGHT, 15, INK, 0.95, 0, 1.2);
  rr(tx + w1 + 2.5, by - 6.2, 5, 2.2, 1.1); rgba(ACCENT, 0.9); g.fill();
  var ax = tx + w1 + 10, lg = g.pattern_create_linear(ax, 0, ax + 44, 0); lg.add_color_stop_rgba(0, ACCENT[0], ACCENT[1], ACCENT[2], 1); lg.add_color_stop_rgba(1, WORD_B[0], WORD_B[1], WORD_B[2], 1);
  rgba(ACCENT, 0.08 + 0.3 * noteFlash); [[-0.7, 0], [0.7, 0], [0, -0.7], [0, 0.7]].forEach(function (d) { text(word, ax + d[0], by + d[1], F_BOLD, 15, null, 1, 0, 1.4); });
  g.set_source(lg); var wA = text(word, ax, by, F_BOLD, 15, null, 1, 0, 1.4);
  text('v' + VERSION.split('.').slice(0, 2).join('.'), ax + wA + 5, by - 0.5, F_BOLD, 7.5, DIM, 1, 0, 0.6);
}
function fit(t, maxw, f, size, track) {
  font(f, size); var wOf = function (q) { return g.text_measure(q)[0] + track * Math.max(0, q.length - 1); };
  if (wOf(t) <= maxw) return t; while (t.length > 1 && wOf(t + '…') > maxw) t = t.slice(0, -1); return t + '…';
}
// the browser, over the display: bank tabs, a two-column list, actions
function selector(id, x, y, w, h, label, col) {
  var hot = hover === id + ':prev' || hover === id + ':next' || hover === id;
  R.push({ id: id + ':prev', kind: 'gsel', key: id, d: -1, x: x, y: y, w: 18, h: h }, { id: id + ':next', kind: 'gsel', key: id, d: 1, x: x + w - 18, y: y, w: 18, h: h }, { id: id, kind: 'gsel', key: id, d: 1, x: x + 18, y: y, w: w - 36, h: h });
  rr(x, y, w, h, h / 2); rgba(hot ? col : [0, 0, 0], hot ? 0.12 : 0.3); g.fill();
  chevron(x + 10, y + h / 2, -1, hover === id + ':prev'); chevron(x + w - 10, y + h / 2, 1, hover === id + ':next');
  text(fit(label, w - 34, F_BOLD, h < 18 ? 7.5 : 8, 0.9), x + w / 2, y + h / 2 + 3, F_BOLD, h < 18 ? 7.5 : 8, col, 1, 0.5, 0.9);
}
function hz(f) { return f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 1 : 2) + ' kHz' : Math.round(f) + ' Hz'; }
function noteName(n) { n = Math.round(n); return NAMES[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 2); }

//
// STS-W8 — the keyboard brain: which voice plays which key.
//   MONO   one voice, the last key (SOLO). With LEGATO on, a key played while another is held only
//          moves the pitch (the envelope goes on, GLIDE slides); letting go returns to the last key still held the
//          same way. With LEGATO off every key strikes again.
//   POLY   POLY VOICES (2 … 8) in turn: a key held again takes its own voice, else the voice let go the longest ago.
//   HOLD keeps the released keys sounding until it is switched off.
// io: { get(k) → the parameter's value, write(i, [note, vel, gate, 0]) (no new attack), trigger(i, […]) (a new
// attack), active(i) → the voice still sounds, set(name, v) → an engine parameter }
function w8Brain(io) {
  var NV = 8, clock = 0, V = [], held = [], phys = {}, i;
  for (i = 0; i < NV; i++) V.push({ note: -1, vel: 0, gate: 0, at: 0, off: 0 });
  function poly() { return Math.round(io.get('vmode')) === 1; }
  function nvo() { return poly() ? Math.max(2, Math.min(NV, Math.round(io.get('pvoices')))) : 1; }
  function put(v, attack) { var x = V[v], row = [x.note < 0 ? 60 : x.note, x.vel, x.gate, 0]; if (attack) io.trigger(v, row); else io.write(v, row); }
  function start(v, note, vel) { V[v].note = note; V[v].vel = vel; V[v].gate = 1; V[v].at = ++clock; put(v, true); }
  function stop(v) { if (V[v].gate) { V[v].gate = 0; V[v].off = ++clock; put(v, false); } }
  /** the engine's share: how many voice rows run */
  function mode() { io.set('voices', nvo()); }
  function mono(k, strike) {
    if (!k) { stop(0); return; }
    if (!strike && V[0].gate && io.get('legato') > 0.5) { V[0].note = k.n; put(0, false); } else start(0, k.n, k.v);
  }
  function oldestHeld(n) { var v = 0, j; for (j = 1; j < n; j++) if (V[j].at < V[v].at) v = j; return v; }
  function polyOn(note, vel) {
    var n = nvo(), v = -1, j;
    for (j = 0; j < n && v < 0; j++) if (V[j].note === note && (V[j].gate || io.active(j))) v = j;   // the same key again
    if (v < 0) { for (j = 0; j < n; j++) if (!V[j].gate && (v < 0 || V[j].off < V[v].off)) v = j; } // the voice let go the longest ago
    if (v < 0) v = oldestHeld(n);
    start(v, note, vel);
  }
  function polyOff(note) { for (var j = 0; j < NV; j++) if (V[j].gate && V[j].note === note) stop(j); }
  function down(note, vel) {
    held = held.filter(function (k) { return k.n !== note; }); held.push({ n: note, v: vel });
    if (poly()) polyOn(note, vel); else mono(held[held.length - 1], held.length < 2);
  }
  function up(note) {
    var sounding = V[0].gate ? V[0].note : -1;
    held = held.filter(function (k) { return k.n !== note; });
    if (poly()) polyOff(note);
    else if (!held.length) mono(null, false);
    else if (sounding === note) mono(held[held.length - 1], false);   // the sounding key let go: back to the last one held
  }
  return {
    voices: V,
    noteOn: function (n, vel) { phys[n] = 1; down(n, vel); },
    noteOff: function (n) { if (!phys[n]) return; delete phys[n]; if (io.get('hold') > 0.5) return; up(n); },
    /** HOLD switched off: let go of every key no finger is on */
    holdChanged: function () { if (io.get('hold') > 0.5) return; held.slice().forEach(function (k) { if (!phys[k.n]) up(k.n); }); },
    /** a change of voice mode or count: everything off, the engine's share refreshed */
    reset: function () { held = []; phys = {}; for (var j = 0; j < NV; j++) stop(j); mode(); },
    allOff: function () { held = []; phys = {}; for (var j = 0; j < NV; j++) stop(j); },
    refresh: mode,
  };
}

//
// STS-W8 — the whole device face + brain (one embedded v8ui), drawn with the STS kit. Built on the
// STS-CZ1's.
// Injected by the build: VERSION, STS_MARK, Q (the engine's layout), KW (the engine's numbers), PARAMS, TSHORT (the
// tables' short names), W8ROM (the ROM generator), W8WAV (the WAV reader).
// The Live parameters stay as hidden live.* objects; this script draws every control, edits them through those
// objects, forwards them to gen~ (value × scale + off), plays MIDI through the keyboard brain (MONO,
// POLY, HOLD), writes the voice table, generates the ROM into its buffer~ when the device loads, and animates the
// display from the engine's meter buffer.
// The display: the table as a stack of its 128 waves (the one each voice is playing lit as it moves) and the wave the
// lead voice plays, large.
//
// Messages in:  bufnames <meter> <voice table> <pattern> <rom> · tplay <0/1> · midinote <pitch> <velocity> · bend <value>
//               cc <number> <value> · loadwav <path> · utab <numbers…> (the USER table, from its pattr)
// Messages out: outlet 0 <gen param> <value> (to gen~) · outlet 1 (the preset and WAV dialogs)

inlets = 1;
outlets = 2;
var PATCHER = this.patcher;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

// STS-W8's colours in the family: terminal amber (its accent), graphite (the second colour), a pale amber, a cool grey
var AMBERW = [1.0, 0.69, 0.0], PALE = [1.0, 0.86, 0.55], GRAPH = [0.66, 0.68, 0.72], SCR_BG = [0.035, 0.026, 0.008];
var ICE = PALE, SKY = GRAPH;   // the names the shared pages draw with
ACCENT = AMBERW; MARK_A = AMBERW; MARK_B = PALE; WORD_B = [1, 0.8, 0.4];
var PRODUCT = PRODUCT || 'STS-W8';

// ==== brain =============================================================================================
var vals = {}, spec = {}, buf = { meter: null, vt: null, pat: null, rom: null }, listeners = [];
var NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
PARAMS.forEach(function (p) { vals[p.k] = p.init; spec[p.k] = p; });
var B = w8Brain({
  get: function (k) { return vals[k]; },
  set: function (k, v) { outlet(0, k, v); },
  active: function (i) { if (!buf.meter) return false; var e = buf.meter.peek(1, Q.M_VOICE + i * Q.M_VSTRIDE, 1); if (Array.isArray(e)) e = e[0]; return e > 0.00001; },
  write: function (i, r) { if (buf.vt) { buf.vt.poke(1, i * Q.VT_STRIDE, [r[0], r[1], r[2]]); buf.vt.poke(1, i * Q.VT_STRIDE + 4, r[3]); } },
  trigger: function (i, r) { if (buf.vt) { var t = buf.vt.peek(1, i * Q.VT_STRIDE + 3, 1); t = Array.isArray(t) ? t[0] : t; buf.vt.poke(1, i * Q.VT_STRIDE, [r[0], r[1], r[2], (t | 0) + 1, r[3]]); } noteFlash = 1; },
});

// ==== the ROM: generated here when the device loads, written into its buffer~ ===============================
var ROMRAW = null, userTab = null, romReady = false;
/** the four basic waves (positions 60–63) as −127 … 127 */
function basics() { var out = [], p, i; for (p = 60; p < 64; p++) { var w = []; for (i = 0; i < 128; i++) w.push(Math.round(ROMRAW[(p) * 128 + i] * 127)); out.push(w); } return out; }
/** the USER table into the raw ROM (slot 32) */
function putUser(tab) {
  var base = W8ROM.ROM.USER * 128 * 128, p, i;
  for (p = 0; p < 128; p++) for (i = 0; i < 128; i++) ROMRAW[base + p * 128 + i] = tab ? tab[p][i] / 127 : 0;
}
/** blocks → the buffer~, in pieces (one poke per 32768 values) */
function pokeBlocks(blocks, from, to) {
  if (!buf.rom) return;
  for (var a = from; a < to; a += 32768) { var n = Math.min(32768, to - a), part = new Array(n); for (var i = 0; i < n; i++) part[i] = blocks[a + i]; buf.rom.poke(1, a, part); }
}
function buildRomBuffer(name) {
  ROMRAW = W8ROM.buildRaw(); if (userTab) putUser(userTab);
  if (name) {   // the device: the engine reads the ROM from its buffer~ (the plugin's engine builds its own: here it is only drawn)
    buf.rom = new Buffer(name);
    try { buf.rom.send('sizeinsamps', Q.ROM_LEN, 1); } catch (e) { }
    pokeBlocks(W8ROM.buildBlocks(ROMRAW), 0, Q.ROM_LEN);
    outlet(0, 'rom', name);
  }
  romReady = true;
}
/** a new USER table: into the raw ROM, its blocks rebuilt and written, kept with the set (in the plugin: handed to the
 *  host, which plays and keeps it) */
function setUser(tab, keep) {
  userTab = tab; if (!ROMRAW) return;
  putUser(tab);
  if (buf.rom) {
    var b = W8ROM.buildBlocks(ROMRAW, [W8ROM.ROM.USER]), at = W8ROM.ROM.USER * 128 * W8ROM.ROM.BLOCK;
    pokeBlocks(b, at, at + 128 * W8ROM.ROM.BLOCK);
  } else if (keep !== false && tab) outlet(1, 'utable', W8WAV.pack(tab));
  if (keep !== false) saveUser();
  dirty = true;
}
function saveUser() { var o = PATCHER ? PATCHER.getnamed('utab') : null; if (o) { try { o.message('list', userTab ? W8WAV.pack(userTab) : [0]); } catch (e) { } } }
/** the USER table the set holds (when it loads, and as the echo of a save) */
function utab() { var l = Array.prototype.slice.call(arguments).map(Number), t = W8WAV.unpack(l); if (t) { if (JSON.stringify(t) !== JSON.stringify(userTab)) setUser(t, false); } }
function loadSavedUser() { var o = PATCHER ? PATCHER.getnamed('utab') : null; if (!o) return; try { var v = o.getvalueof(); if (Array.isArray(v)) { var t = W8WAV.unpack(v.map(Number)); if (t) userTab = t; } } catch (e) { } }
// presets carry the USER table when they play it
function presetExtra() { return userTab && Math.round(vals.tab) === W8ROM.ROM.USER ? W8WAV.toText(userTab) : undefined; }
function applyPresetExtra(x) { if (typeof x === 'string') { var t = W8WAV.fromText(x); if (t) setUser(t); } }

// ==== LOAD WAV: a file of single cycles → the USER table =====================================================
var wavBuf = null, wavTries = 0, wavPath = '', wavPending = false;
function loadwav() {
  var parts = Array.prototype.slice.call(arguments); if (parts.length && ('' + parts[0]) === 'symbol') parts.shift();
  wavPath = parts.join(' '); if (!wavPath || !wavBuf) return;
  try { wavBuf.send('read', wavPath); } catch (e) { say('could not read that file'); return; }
  wavTries = 0; wavPending = true; wavTask.schedule(60);
}
var wavTask = new Task(function () {
  if (!wavPending || !wavBuf) return;
  var n = wavBuf.framecount();
  if (!(n > 1)) { if (++wavTries < 25) wavTask.schedule(80); else { wavPending = false; say('no audio in that file'); } return; }
  wavPending = false;
  var x = [], a; for (a = 0; a < n; a += 32768) { var part = wavBuf.peek(1, a, Math.min(32768, n - a)); x = x.concat(Array.isArray(part) ? part : [part]); }
  var r = W8WAV.fromSamples(x, basics()); if (!r) { say('too short for a wave'); return; }
  setUser(r.table); setVal('tab', W8ROM.ROM.USER);
  say('USER · ' + r.frames + ' wave' + (r.frames > 1 ? 's' : '') + ' of ' + r.frame + ' · ' + ('' + wavPath).replace(/^.*[\/\\]/, ''));
}, this);

function bufnames(m, v, pt, rm, wv) {
  buf.meter = new Buffer(m); outlet(0, 'meter', m);
  buf.vt = new Buffer(v); outlet(0, 'vtab', v);
  for (var i = 0; i < Q.VOICES; i++) buf.vt.poke(1, i * Q.VT_STRIDE, [60, 0, 0, 0, 0]);
  if (pt) { buf.pat = new Buffer(pt); outlet(0, 'pat', pt); }
  if (wv) wavBuf = new Buffer(wv);
  loadSavedUser();
  buildRomBuffer(rm);
  attach(); PARAMS.forEach(function (q) { forward(q); }); B.reset(); writePattern(); writeArp(); seqVoices(); startPresets();
  mgraphics.redraw();
}
function changed(k) {
  if (k === 'vmode' || k === 'pvoices') B.reset();
  else if (k === 'hold') B.holdChanged();
  seqParam(k);
}
function attach() {
  if (listeners.length) return;
  PARAMS.forEach(function (p) { listen('g_' + p.k, function (v) { var was = vals[p.k]; vals[p.k] = v; forward(p); if (was !== v) changed(p.k); dirty = true; }); });
  attachSteps();
}
function listen(name, fn) {
  var obj = PATCHER ? PATCHER.getnamed(name) : null; if (!obj) return;
  listeners.push(new MaxobjListener(obj, function (d) { fn(Array.isArray(d.value) ? d.value[0] : d.value); }));
  var v = obj.getvalueof(); fn(Array.isArray(v) ? v[0] : v);
}
function forward(p) { if (!p.gen) return; var v = vals[p.k]; outlet(0, p.gen, v * (p.scale === undefined ? 1 : p.scale) + (p.off || 0)); }
/** set a Live parameter (through its object, so Live records automation and undo) */
function setVal(k, v) {
  var p = spec[k]; v = p.type === 'enum' ? Math.max(0, Math.min(p.e.length - 1, Math.round(v))) : Math.max(p.min, Math.min(p.max, v));
  if (p.unit === 'int') v = Math.round(v);
  var obj = PATCHER ? PATCHER.getnamed('g_' + k) : null;
  if (obj) obj.message('float', v); else { var was = vals[k]; vals[k] = v; forward(p); if (was !== v) changed(k); }
  dirty = true;
}
function midinote(n, v) { if (seqMidi(n, v)) { if (v > 0) noteFlash = 1; return; } if (v > 0) B.noteOn(n, v / 127); else B.noteOff(n); }
/** pitch bend: 0..127 (MSB) or 0..16383 → −1..1 (the engine scales it by its range) */
var bendPos = 0, touchPos = 0, wheelPos = 0;
function bend(v) { var c = v > 127 ? (v - 8192) / 8192 : (v - 64) / 64; bendPos = Math.max(-1, Math.min(1, c)); outlet(0, 'bend', bendPos); dirty = true; }
function cc(n, v) { if (n === 1) { wheelPos = v / 127; outlet(0, 'wheel', wheelPos); dirty = true; } else if ((n === 123 || n === 120) && v === 0) B.allOff(); }
/** channel aftertouch: TOUCH in the matrix */
function touch(v) { touchPos = v / 127; outlet(0, 'touch', touchPos); dirty = true; }
var liveReady = false;
function liveready() { liveReady = true; }

// ==== help ==============================================================================================
var lastInfo = '';
var INFO = {
  tab: 'Wavetable: 32 tables of our own (8 × 4 below) and USER, your own (LOAD WAV). Each holds 64 waves to scan; 60–63 are the same basic waves everywhere (sine, narrow pulse, square, saw).',
  oscw: 'OSC wave: where in the table the main oscillator starts. ENV1, the LFO and the matrix move it from here.',
  upper: 'Upper wavetable: modulating past wave 63 runs on into the table\'s upper half (64–127), which closes a ring back to 0. Off: held at 63.',
  chr: 'CLEAN: smooth scans, no aliasing. 8-BIT: the raw 8-bit waves, no interpolation, the wave changing only when a cycle starts — the grit and the steps. RAW: 8-BIT plus OSC and SUB sharing one 8-bit converter, the controls stepping.',
  subm: 'SUB: OFF; OFFSET follows the OSC wave plus SUB WAVE; DIRECT plays SUB WAVE on its own (ENV3 can sweep it).',
  subw: 'SUB wave: the offset from the OSC wave (OFFSET) or the wave itself (DIRECT).', subdet: 'SUB detune: fine near 0 (cents), up to two octaves at the top.',
  osclv: 'OSC level.', sublv: 'SUB level (in RAW a quiet SUB reaches the converter with fewer steps).', e1w: 'ENV1 > WAVES: how far ENV1 scans the table (100 % = 64 waves).',
  cut: 'Cutoff of the 24 dB low-pass (where it is 3 dB down). At 0 the voice is closed.', res: 'Emphasis: a small bump low, a strong peak higher up; the level falls as it rises.',
  e1f: 'ENV1 > FILTER: how far ENV1 opens (or closes) the cutoff.', slope: 'Slope: 24 dB per octave, or 12.', rcomp: 'Compensation: gives back the level the emphasis takes.',
  a1: 'ENV1 attack.', d1: 'ENV1 decay (100 % = holds).', s1: 'ENV1 sustain.', r1: 'ENV1 release (100 % = holds).',
  a2: 'ENV2 (VCA) attack.', d2: 'ENV2 decay (100 % = holds).', s2: 'ENV2 sustain, through the VCA law.', r2: 'ENV2 release (100 % = holds).',
  a3: 'ENV3 attack.', d3: 'ENV3 decay (no sustain: it runs on its own).', e3a: 'ENV3 amount: 100 % = two octaves of pitch, or 64 waves of the SUB.',
  e3d: 'ENV3 destination: the OSC pitch, the SUB pitch, both, or the SUB\'s wave.', vlin: 'VCA law: CURVE (steep, the classic slow wake and deep sustain) or LINEAR.',
  lfow: 'LFO wave: triangle, ramp down, ramp up, square (0 / 1).', lfor: 'LFO rate.', lfod: 'LFO delay: it fades in after each note.', lfos: 'LFO: FREE running, or restarted by each KEY.',
  mwl: 'Wheel > LFO: how much the mod wheel scales every LFO route (0 = the LFO always on).',
  vmode: 'MONO: one voice, the last key (with LEGATO, keys played over a held one only slide). POLY: up to eight voices.', pvoices: 'How many voices in POLY.',
  legato: 'Legato (MONO): a key played while another is held moves the pitch without a new attack.', hold: 'Keeps the keys sounding after you let go.',
  glide: 'Glide: how long the pitch takes to slide to a new key.', bendv: 'Pitch bend range in semitones.', vol: 'Output level (25 % = 0 dB; 100 % = +24 dB).', tune: 'Master tune, ±1 semitone.',
};
var SRC_INFO = { key: 'the key (C3 = 0, ±5 octaves = ±100 %)', vel: 'velocity (to LOUDNESS on the classic steep law)', mod: 'the mod wheel', tch: 'aftertouch', bnd: 'the pitch bend lever', lfo: 'the LFO' };
var DST_INFO = { w: 'the waves (100 % = 64 waves)', f: 'the cutoff (100 % = 5 octaves; KEY 100 % tracks the keyboard)', l: 'the loudness', po: 'the OSC pitch (100 % = an octave)', ps: 'the SUB pitch (100 % = an octave)' };
function infoOf(k) { var m = /^m_(\w+)_(\w+)$/.exec(k); if (m) return 'Matrix: ' + SRC_INFO[m[1]] + ' → ' + DST_INFO[m[2]] + '. Drag up or down, −100 … +100 %.'; return INFO[k]; }
function setInfo(id) {
  var k = !id ? '' : /^(k|sw|st):/.test(id) ? id.split(':')[1] : '';
  var t = spec[k] ? [spec[k].n, infoOf(k) || ''] : ['STS-W8', 'An early-80s style 8-bit wavetable synth: two table oscillators scanning our own ROM, a 24 dB filter, three envelopes, an LFO and a matrix. Drag knobs (Shift = fine, double-click = reset).'];
  if (id && id.indexOf('t:') === 0) t = ['Wavetable', INFO.tab];
  if (id === 'b:wav') t = ['Load WAV', 'Makes the USER table from your own WAV of single cycles (frames of 2048, 1024, 512, 256 or 128 samples, or one cycle). It is kept with the set and in presets that use it.'];
  var si = seqInfo(id); if (si) t = si; else if (id && (id.indexOf('p:') === 0 || id.indexOf('br:') === 0)) t = BANK_INFO;
  if (t[0] + t[1] === lastInfo) return; lastInfo = t[0] + t[1];
  try { box.message('annotation_name', t[0]); box.message('annotation', t[1]); } catch (e) { }
}

// ==== animation state ====================================================================================
var W = 1706, H = 169, dirty = true, R = [], hover = null, drag = null, about = false, page = 0;
var shown = {}; PARAMS.forEach(function (p) { shown[p.k] = p.init; });
var eng = { fs: 48000, active: 0, v: [] }, scope = [], noteFlash = 0, overlay = { text: '', label: '', a: 0 };
for (var ev0 = 0; ev0 < 8; ev0++) eng.v.push({ g: 0, e1: 0, e3: 0, wo: 0, ws: 0, hz: 0, fc: 0, lfo: 0 });
function readEngine() {
  if (!buf.meter) return;
  var h = buf.meter.peek(1, 0, Q.SCOPE); if (!Array.isArray(h)) return;
  for (var i = 0; i < Q.VOICES; i++) { var b = Q.M_VOICE + i * Q.M_VSTRIDE; eng.v[i] = { g: h[b], e1: h[b + 1], e3: h[b + 2], wo: h[b + 3], ws: h[b + 4], hz: h[b + 5], fc: h[b + 6], lfo: h[b + 7] }; }
  readSeq(h);
  eng.fs = h[Q.M_FS] || 48000; eng.active = h[Q.M_ACTIVE];
  var raw = buf.meter.peek(1, Q.SCOPE, Q.SCOPE_LEN);
  if (Array.isArray(raw)) { var pos = h[Q.M_SCPOS] | 0; scope = []; for (var j = 0; j < Q.SCOPE_LEN; j++) scope.push(raw[(pos + 1 + j) % Q.SCOPE_LEN]); }
}
function vlevel(e) { return e.g; }
/** the loudest voice (the display follows it) */
function leadVoice() { var b = -1; for (var i = 0; i < Q.VOICES; i++) if (vlevel(eng.v[i]) > 0.002 && (b < 0 || vlevel(eng.v[i]) > vlevel(eng.v[b]))) b = i; return b; }
var posShown = [0, 0];
function tick() {
  readEngine();
  var moving = false;
  PARAMS.forEach(function (p) { var d = vals[p.k] - shown[p.k], span = p.type === 'enum' ? 1 : p.max - p.min; if (Math.abs(d) > 1e-3 * span) { shown[p.k] += d * 0.38; moving = true; } else shown[p.k] = vals[p.k]; });
  if (noteFlash > 0.004) { noteFlash *= 0.86; moving = true; } else noteFlash = 0;
  // the positions the display lights: the lead voice's, or the knobs when nothing plays
  var lv = leadVoice(), sm = Math.round(vals.subm);
  var tg = lv >= 0 ? [eng.v[lv].wo, eng.v[lv].ws] : [vals.oscw, sm === 1 ? vals.oscw + vals.subw : vals.subw];
  for (var n = 0; n < 2; n++) { var d2 = tg[n] - posShown[n]; if (Math.abs(d2) > 64) posShown[n] = tg[n]; else if (Math.abs(d2) > 0.02) { posShown[n] += d2 * 0.6; moving = true; } else posShown[n] = tg[n]; }
  if (!drag && overlay.a > 0.004) { overlay.a *= 0.9; moving = true; } else if (!drag) overlay.a = 0;
  if (seqTick()) moving = true;
  if (eng.active > 0 || moving || dirty) { dirty = false; mgraphics.redraw(); }
}
var task = new Task(tick, this); task.interval = 40; task.repeat();

// ==== the table's waves (from the ROM this script generated) ==================================================
/** a wave of the shown table as 128 values −1 … 1 (position 0 … 127; a fraction = the CLEAN crossfade) */
function waveOf(tab, pos) {
  var out = new Array(128), i; if (!ROMRAW) { for (i = 0; i < 128; i++) out[i] = 0; return out; }
  var p = ((pos % 128) + 128) % 128, a = Math.floor(p), f = Math.round(vals.chr) === 0 ? p - a : 0, b = (a + 1) % 128, A = (tab * 128 + a) * 128, Bq = (tab * 128 + b) * 128;
  for (i = 0; i < 128; i++) out[i] = ROMRAW[A + i] + (ROMRAW[Bq + i] - ROMRAW[A + i]) * f;
  return out;
}

// ==== formatting ========================================================================================
function secs(t) { return t < 1 ? Math.round(t * 1000) + ' ms' : t.toFixed(t < 10 ? 2 : 1) + ' s'; }
function pm(v) { return (v > 0.5 ? '+' : v < -0.5 ? '−' : '') + Math.abs(Math.round(v)) + '%'; }
function fmt(k, v) {
  var p = spec[k];
  if (p && p.type === 'enum') return p.e[Math.round(v)];
  if (/^m_|^e1[wf]$|^e3a$/.test(k)) return pm(v);
  var x = v / 100;
  if (k === 'oscw' || k === 'subw') return '' + Math.round(v);
  if (k === 'cut') return hz(KW.CUT0 * Math.pow(2, KW.CUTOCT * x));
  if (k === 'a1' || k === 'a2' || k === 'a3') return secs(KW.AT0 * Math.pow(KW.AT1, x));
  if (k === 'd1' || k === 'd2' || k === 'r1' || k === 'r2') return x >= 0.995 ? 'HOLD' : secs(KW.DT0 * Math.pow(KW.DT1, x));
  if (k === 'd3') return secs(KW.DT0 * Math.pow(KW.DT1, x));
  if (k === 'lfor') return (KW.LFO0 * Math.pow(KW.LFO1, x)).toFixed(2) + ' Hz';
  if (k === 'lfod') return x < 0.005 ? 'OFF' : secs(4 * x * x);
  if (k === 'subdet') { var c = KW.DETC * x * x * x; return c < 100 ? '+' + c.toFixed(c < 10 ? 1 : 0) + ' ct' : '+' + (c / 100).toFixed(2) + ' st'; }
  if (k === 'glide') return v < 0.5 ? 'OFF' : secs(1.5 * x * x);
  if (k === 'bendv') return '±' + Math.round(v) + ' st';
  if (k === 'pvoices') return '' + Math.round(v);
  if (k === 'tune') return (v > 0.5 ? '+' : v < -0.5 ? '−' : '') + Math.abs(Math.round(v)) + ' ct';
  if (k === 'vol') { if (v < 0.5) return '−∞ dB'; var dbv = 40 * Math.log(v / 25) / Math.LN10; return (dbv > 0.05 ? '+' : dbv < -0.05 ? '−' : '') + Math.abs(dbv).toFixed(1) + ' dB'; }
  return Math.round(v) + '%';
}

// ==== controls ===========================================================================================
// The family's grid: big knobs on row A, small ones on row B, labels on y 100 and y 156, a hairline between the rows.
var LABEL_A = 100, LABEL_B = 156, RULE_Y = 108.5, SMALL = 12.5, PX = 480, SX = 16, SY = 31, SW = 420, SH = 132;
function cyA(r) { return LABEL_A - 15 - r; }
function cyB(r) { return LABEL_B - 15 - r; }
function rowRule(x, w) { g.new_path(); g.move_to(x + 14, RULE_Y); g.line_to(x + w - 14, RULE_Y); rgba([1, 1, 1], 0.05); g.set_line_width(1); g.stroke(); }
function sw(k, x, y, w, label, col) { stsLedSwitch('sw:' + k, x, y, w, label, vals[k] > 0.5, col || AMBERW, k); }
function cap(t, x, y, col) { text(t, x, y, F_BOLD, 7.5, col || DIM, 1, 0.5, 1.2); }
function section(x, w, name, col) { stsSection(x, w, name, col); }
/** a bipolar amount cell (the matrix): a bar from the middle, the value in it; drag up and down, double-click resets */
function amount(k, x, y, w, h, col) {
  var id = 'k:' + k, hot = hover === id || (drag && drag.id === id), v = shown[k] / 100, on = Math.abs(vals[k]) > 0.5;
  R.push({ id: id, kind: 'knob', k: k, x: x, y: y, w: w, h: h });
  rr(x, y, w, h, 3); rgba(on ? col : [0, 0, 0], on ? 0.1 : 0.3); g.fill();
  var mid = x + w / 2; if (Math.abs(v) > 0.004) { var bw = (w / 2 - 2) * Math.min(1, Math.abs(v)); rr(v > 0 ? mid : mid - bw, y + h - 4, bw, 2.5, 1.2); rgba(col, 0.95); g.fill(); }
  g.new_path(); g.move_to(mid + 0.5, y + h - 5); g.line_to(mid + 0.5, y + h - 1); rgba([1, 1, 1], 0.25); g.set_line_width(1); g.stroke();
  if (hot) { rr(x + 0.5, y + 0.5, w - 1, h - 1, 3); rgba(col, 0.7); g.set_line_width(1); g.stroke(); }
  text(on || hot ? pm(vals[k]) : '·', mid, y + h / 2 + 2, F_MED, 8.5, on ? (hot ? col : INK) : FAINT, 1, 0.5, 0);
}
/** an ADSR's shape, small, the lead voice's level lit on it */
function adsrGraph(x, y, w, h, n, live) {
  var a = vals['a' + n] / 100, d = vals['d' + n] / 100, s = vals['s' + n] / 100, r = vals['r' + n] / 100;
  var ta = Math.sqrt(KW.AT0 * Math.pow(KW.AT1, a)), td = Math.sqrt(KW.DT0 * Math.pow(KW.DT1, Math.min(d, 0.9))), tr = Math.sqrt(KW.DT0 * Math.pow(KW.DT1, Math.min(r, 0.9))), hold = 0.6;
  var tot = ta + td + hold + tr, X = function (t) { return x + 4 + (w - 8) * t / tot; }, Y = function (l) { return y + h - 3 - (h - 6) * l; };
  rr(x, y, w, h, 4); rgba([0, 0, 0], 0.25); g.fill();
  var sl = n === 2 && vals.vlin < 0.5 ? Math.pow(10, -3 * Math.pow(1 - s, 1.6)) : s;
  g.new_path(); g.move_to(X(0), Y(0)); g.line_to(X(ta), Y(1)); g.line_to(X(ta + td), Y(d >= 0.995 ? 1 : sl)); g.line_to(X(ta + td + hold), Y(d >= 0.995 ? 1 : sl)); g.line_to(X(tot), Y(r >= 0.995 ? sl : 0));
  glowStroke(AMBERW, 0.85, 1.2);
  if (live !== null && live !== undefined) { g.new_path(); g.arc(x + w - 8, Y(clamp01(live)), 2.6, 0, 2 * Math.PI); rgba(PALE, 1); g.fill(); }
}

// ---- OSC: the table, the oscillators, the SUB, the scan ring -----------------------------------------------
function oscPage() {
  var x = PX, w;
  w = 440; section(x, w, 'WAVETABLE', AMBERW);
  var t = Math.round(vals.tab), cw = 51, ch = 17, gx = x + 14, gy = 28;
  for (var i = 0; i < 32; i++) {
    var cx = gx + (i % 8) * (cw + 2), cy = gy + Math.floor(i / 8) * (ch + 2);
    tablePill(i, cx, cy, cw, ch, t);
  }
  tablePill(32, gx, 106, cw, ch, t);
  pill('b:wav', gx + cw + 4, 106, 74, ch, 'LOAD WAV', false, PALE, 'button');
  sw('upper', gx + cw + 84, 106, 86, 'UPPER', PALE);
  text(fit(spec.tab.e[t].toUpperCase() + (t === 32 && !userTab ? ' · EMPTY — LOAD A WAV' : ''), 160, F_BOLD, 7.5, 1), gx + cw + 180, 118, F_BOLD, 7.5, AMBERW, 0.9, 0, 1);
  segmented('sw:chr', 'chr', gx, 134, 230, 18, ['CLEAN', '8-BIT', 'RAW'], AMBERW);
  text({ 0: 'SMOOTH SCANS · NO ALIASING', 1: 'RAW WAVES · STEPS ONCE A CYCLE', 2: 'ONE 8-BIT CONVERTER · STEPPED CONTROLS' }[Math.round(vals.chr)], gx + 240, 146, F_BOLD, 7.5, FAINT, 1, 0, 0.6);
  x += w + 6;
  w = 250; section(x, w, 'OSC');
  knob('oscw', x + 62, cyA(26), 26, 'WAVE', AMBERW); knob('e1w', x + 170, cyA(20), 20, 'ENV1 › WAVES', PALE);
  rowRule(x, w); knob('osclv', x + w / 2, cyB(SMALL), SMALL, 'LEVEL', GRAPH);
  x += w + 6;
  w = 300; section(x, w, 'SUB', AMBERW);
  segmented('sw:subm', 'subm', x + 14, 30, w - 28, 18, ['OFF', 'OFFSET', 'DIRECT'], AMBERW);
  var on = Math.round(vals.subm) > 0;
  knob('subw', x + 58, 82, 18, Math.round(vals.subm) === 1 ? 'OFFSET' : 'WAVE', on ? AMBERW : GRAPH); knob('subdet', x + 150, 82, 18, 'DETUNE', on ? PALE : GRAPH); knob('sublv', x + 242, 82, 18, 'LEVEL', GRAPH);
  rowRule(x, w);
  text(Math.round(vals.subm) === 1 ? 'FOLLOWS THE OSC WAVE + OFFSET' : Math.round(vals.subm) === 2 ? (Math.round(vals.e3d) === 3 ? 'ITS OWN WAVE · ENV3 SWEEPS IT' : 'ITS OWN WAVE') : 'SUB OFF', x + w / 2, 132, F_BOLD, 7.5, on ? AMBERW : FAINT, 1, 0.5, 0.6);
  text('ENV3 › SUB WAVE: PAGE FLT', x + w / 2, 148, F_BOLD, 7.5, FAINT, 1, 0.5, 0.6);
  x += w + 6;
  w = 1690 - x; section(x, w, 'SCAN');
  scanRing(x + 14, 34, w - 28, 112);
}
var TABLE_COL = function (i) { return i === 32 ? PALE : AMBERW; };
function tablePill(i, x, y, w, h, cur) {
  var id = 't:' + i, hot = hover === id, on = cur === i; R.push({ id: id, kind: 'table', n: i, x: x, y: y, w: w, h: h });
  rr(x, y, w, h, 4); if (on) { vgrad(y, y + h, [[0, TABLE_COL(i), 0.95], [1, mix(TABLE_COL(i), [0, 0, 0], 0.2), 0.95]]); g.fill(); } else { rgba([1, 1, 1], hot ? 0.1 : 0.045); g.fill(); }
  text(fit(TSHORT[i], w - 4, F_BOLD, 7.5, 0.3), x + w / 2, y + h / 2 + 3, F_BOLD, 7.5, on ? [0.08, 0.05, 0] : (hot ? INK : DIM), 1, 0.5, 0.3);
}
/** the 128 positions as a strip: the scan (0–59), the basic waves (60–63), the upper half (64–127); where the voices play */
function scanRing(x, y, w, h) {
  var up = vals.upper > 0.5, cw = w / 128, by = y + 26, bh = 26;
  for (var p = 0; p < 128; p++) { var c = p >= 60 && p <= 63 ? [1, 1, 1] : p < 64 ? AMBERW : PALE; g.rectangle(x + p * cw, by, Math.max(cw - 0.6, 0.6), bh); rgba(c, p >= 64 && !up ? 0.05 : (p >= 60 && p <= 63 ? 0.25 : 0.14)); g.fill(); }
  text('0', x, by - 6, F_BOLD, 7.5, FAINT, 1, 0, 0); text('60–63', x + 61.5 * cw, by - 6, F_BOLD, 7.5, FAINT, 1, 0.5, 0); text('UPPER 64–127', x + 96 * cw, by - 6, F_BOLD, 7.5, up ? PALE : FAINT, 1, 0.5, 0.6);
  for (var v = 0; v < Q.VOICES; v++) { var e = eng.v[v]; if (vlevel(e) < 0.002) continue; [[e.wo, AMBERW], [e.ws, PALE]].forEach(function (q, j) { if (j === 1 && Math.round(vals.subm) === 0) return; var px = x + (((q[0] % 128) + 128) % 128) * cw; g.rectangle(px - 0.5, by - 2 + j * (bh / 2 + 2), 2, bh / 2); rgba(q[1], 0.9); g.fill(); }); }
  var px0 = x + posShown[0] * cw; g.new_path(); g.move_to(px0, by + bh + 4); g.line_to(px0 - 4, by + bh + 10); g.line_to(px0 + 4, by + bh + 10); g.close_path(); rgba(AMBERW, 1); g.fill();
  text('OSC ' + posShown[0].toFixed(Math.round(vals.chr) === 0 ? 1 : 0), x, y + h - 26, F_MED, 10, AMBERW, 1, 0, 0);
  if (Math.round(vals.subm) > 0) text('SUB ' + (((posShown[1] % 128) + 128) % 128).toFixed(Math.round(vals.chr) === 0 ? 1 : 0), x + 90, y + h - 26, F_MED, 10, PALE, 1, 0, 0);
  text(up ? 'THE RING: PAST 127 BACK TO 0' : 'UPPER OFF: HELD AT 63', x, y + h - 6, F_BOLD, 7.5, FAINT, 1, 0, 0.6);
}

// ---- FLT: the filter and the three envelopes ---------------------------------------------------------------
function fltPage() {
  var x = PX, w, lv = leadVoice();
  w = 360; section(x, w, 'FILTER · 24 DB', AMBERW);
  knob('cut', x + 66, cyA(28), 28, 'CUTOFF', AMBERW); knob('res', x + 170, cyA(22), 22, 'EMPHASIS', PALE); knob('e1f', x + 270, cyA(18), 18, 'ENV1 › FILTER', AMBERW);
  rowRule(x, w); segmented('sw:slope', 'slope', x + 24, 124, 120, 18, ['24 DB', '12 DB'], PALE); knob('rcomp', x + 220, cyB(SMALL), SMALL, 'COMP', GRAPH);
  if (lv >= 0) text(hz(eng.v[lv].fc), x + w - 16, 132, F_MED, 9, AMBERW, 0.9, 1, 0);
  x += w + 6;
  w = 280; section(x, w, 'ENV1 · FILTER · WAVES');
  ['a1', 'd1', 's1', 'r1'].forEach(function (k, i) { knob(k, x + 40 + i * 66, cyA(16), 16, k[0].toUpperCase(), i === 2 ? PALE : AMBERW); });
  rowRule(x, w); adsrGraph(x + 16, 114, w - 32, 40, 1, lv >= 0 ? eng.v[lv].e1 : null);
  x += w + 6;
  w = 280; section(x, w, 'ENV2 · VCA', AMBERW);
  ['a2', 'd2', 's2', 'r2'].forEach(function (k, i) { knob(k, x + 40 + i * 66, cyA(16), 16, k[0].toUpperCase(), i === 2 ? PALE : AMBERW); });
  rowRule(x, w); adsrGraph(x + 16, 114, w - 110, 40, 2, lv >= 0 ? eng.v[lv].g : null); segmented('sw:vlin', 'vlin', x + w - 88, 124, 72, 18, ['CURVE', 'LIN'], PALE);
  x += w + 6;
  w = 1690 - x; section(x, w, 'ENV3 · PITCH · SUB WAVE');
  knob('a3', x + 44, cyA(16), 16, 'ATTACK', AMBERW); knob('d3', x + 116, cyA(16), 16, 'DECAY', AMBERW); knob('e3a', x + 196, cyA(20), 20, 'AMOUNT', PALE);
  rowRule(x, w); segmented('sw:e3d', 'e3d', x + 14, 124, w - 28, 18, ['OSC', 'SUB', 'BOTH', 'SUB WAVE'], AMBERW);
}

// ---- MOD: the matrix and the LFO ------------------------------------------------------------------------------
var MSRC = [['key', 'KEY'], ['vel', 'VEL'], ['mod', 'MOD'], ['tch', 'TOUCH'], ['bnd', 'BEND'], ['lfo', 'LFO']], MDST = [['w', 'WAVES'], ['f', 'FILTER'], ['l', 'LOUD'], ['po', 'OSC PITCH'], ['ps', 'SUB PITCH']];
function modPage() {
  var x = PX, w;
  w = 640; section(x, w, 'MATRIX', AMBERW);
  var cx0 = x + 70, cw = 110, cy0 = 34, chh = 20;
  MDST.forEach(function (d, j) { text(d[1], cx0 + j * cw + (cw - 8) / 2, cy0 - 4, F_BOLD, 7.5, DIM, 1, 0.5, 1); });
  MSRC.forEach(function (s, i) {
    var live = srcLive(s[0]);
    text(s[1], x + 18, cy0 + i * chh + 13, F_BOLD, 7.5, live > 0.02 ? AMBERW : DIM, 1, 0, 1);
    if (live > 0.02) { rr(x + 58, cy0 + i * chh + 4, 3, 12, 1.5); rgba(AMBERW, 0.3 + 0.7 * Math.min(1, live)); g.fill(); }
    MDST.forEach(function (d, j) { amount('m_' + s[0] + '_' + d[0], cx0 + j * cw, cy0 + i * chh, cw - 8, chh - 3, j === 2 ? PALE : AMBERW); });
  });
  x += w + 6;
  w = 380; section(x, w, 'LFO');
  segmented('sw:lfow', 'lfow', x + 14, 30, w - 28, 18, ['TRI', 'RAMP DN', 'RAMP UP', 'SQUARE'], AMBERW);
  knob('lfor', x + 56, 84, 18, 'RATE', AMBERW); knob('lfod', x + 146, 84, 18, 'DELAY', PALE); knob('mwl', x + 236, 84, 18, 'WHEEL › LFO', GRAPH);
  segmented('sw:lfos', 'lfos', x + 290, 72, 76, 18, ['FREE', 'KEY'], PALE); cap('SYNC', x + 328, 104);
  rowRule(x, w); lfoView(x + 16, 116, w - 32, 36);
  x += w + 6;
  w = 1690 - x; section(x, w, 'PERFORMANCE');
  [['MOD WHEEL', wheelPos, false], ['TOUCH', touchPos, false], ['BEND', bendPos, true]].forEach(function (q, i) {
    var by = 40 + i * 36; text(q[0], x + 16, by, F_BOLD, 7.5, DIM, 1, 0, 1); rr(x + 16, by + 6, w - 32, 4, 2); rgba([1, 1, 1], 0.07); g.fill();
    if (q[2]) { var c = x + w / 2, bw = (w - 32) / 2 * Math.abs(q[1]); rr(q[1] > 0 ? c : c - bw, by + 6, bw, 4, 2); } else rr(x + 16, by + 6, (w - 32) * q[1], 4, 2);
    rgba(AMBERW, 0.9); g.fill(); });
}
function srcLive(s) { var lv = leadVoice(); if (s === 'mod') return wheelPos; if (s === 'tch') return touchPos; if (s === 'bnd') return Math.abs(bendPos); if (lv < 0) return 0; if (s === 'lfo') return Math.abs(eng.v[lv].lfo); if (s === 'vel') return 0.6; if (s === 'key') return 0.6; return 0; }
function lfoView(x, y, w, h) {
  rr(x, y, w, h, 4); rgba([0, 0, 0], 0.25); g.fill();
  var lw = Math.round(vals.lfow), f = function (p) { return lw === 0 ? 1 - 4 * Math.abs(p - 0.5) : lw === 1 ? 1 - 2 * p : lw === 2 ? 2 * p - 1 : (p < 0.5 ? 1 : 0); };
  g.new_path(); for (var i = 0; i <= 120; i++) { var p = (i / 120 * 2) % 1, yy = y + h / 2 - (h / 2 - 4) * f(p); if (i) g.line_to(x + 4 + (w - 8) * i / 120, yy); else g.move_to(x + 4, yy); } glowStroke(AMBERW, 0.7, 1.1);
  var lv = leadVoice(); if (lv >= 0) { var l = eng.v[lv].lfo; g.new_path(); g.arc(x + w - 10, y + h / 2 - (h / 2 - 4) * Math.max(-1, Math.min(1, l)), 3, 0, 2 * Math.PI); rgba(PALE, 1); g.fill(); }
}

// ---- PLAY: voices, glide · bend, output -----------------------------------------------------------------------
function playPage() {
  var x = PX, w;
  w = 400; section(x, w, 'VOICES', AMBERW);
  segmented('sw:vmode', 'vmode', x + 14, 52, 160, 18, ['MONO', 'POLY'], AMBERW); cap('MODE', x + 94, 86);
  knob('pvoices', x + 230, cyA(18), 18, 'POLY VOICES', vals.vmode > 0.5 ? AMBERW : GRAPH); sw('legato', x + 296, 44, 90, 'LEGATO', PALE);
  rowRule(x, w); sw('hold', x + 14, 124, 70, 'HOLD');
  for (var i = 0; i < Q.VOICES; i++) { var vx = x + 120 + i * 22; stsLed(vx, 128, vlevel(eng.v[i]) > 0.002, AMBERW); text('' + (i + 1), vx, 146, F_BOLD, 7.5, FAINT, 1, 0.5, 0); }
  x += w + 6;
  w = 300; section(x, w, 'GLIDE · BEND');
  knob('glide', x + 80, cyA(22), 22, 'GLIDE', AMBERW); knob('bendv', x + 210, cyA(18), 18, 'BEND', GRAPH);
  rowRule(x, w); text(vals.vmode < 0.5 && vals.legato > 0.5 ? 'MONO LEGATO: KEYS OVER A HELD ONE SLIDE' : 'EVERY KEY STRIKES', x + w / 2, 140, F_BOLD, 7.5, FAINT, 1, 0.5, 0.6);
  x += w + 6;
  w = 300; section(x, w, 'OUT', AMBERW);
  knob('vol', x + 90, cyA(24), 24, 'VOLUME', AMBERW); knob('tune', x + 210, cyA(16), 16, 'TUNE', GRAPH);
  x += w + 6;
  w = 1690 - x; section(x, w, 'ROM');
  ['32 TABLES OF OUR OWN · 64 WAVES EACH', 'AN UPPER HALF PER TABLE · A RING', '128 SAMPLES · 8 BIT · USER: LOAD WAV'].forEach(function (l, j) { text(l, x + 16, 52 + j * 18, F_BOLD, 7.5, j === 2 ? PALE : DIM, 1, 0, 0.8); });
}

// ---- the display: the table as a stack of waves, the wave being played, large ------------------------------------
function screen() {
  var x = SX, y = SY, w = SW, h = SH, C = AMBERW, t = Math.round(vals.tab), lv = leadVoice();
  rr(x, y, w, h, 7); vgrad(y, y + h, [[0, [0.07, 0.05, 0.015], 1], [1, SCR_BG, 1]]); g.fill();
  for (var gy = y + 24; gy < y + h - 4; gy += 3) { g.rectangle(x + 4, gy, w - 8, 1); } rgba(C, 0.025); g.fill();   // scan lines
  presetBar(x, y - 2, w);
  // left: the stack (every second wave; the one being played lit, the SUB's in pale)
  var lx = x + 14, ly = y + 30, lw = 236, lh = 84, ww = lw * 0.6, wh = 13, dx = (lw - ww) / 64, dy = -(lh - 2 * wh - 6) / 64;
  var po = Math.round(((posShown[0] % 128) + 128) % 128), ps = Math.round(((posShown[1] % 128) + 128) % 128), sub = Math.round(vals.subm) > 0;
  if (ROMRAW) for (var p = 126; p >= 0; p -= 2) {
    var bx = lx + (p / 2) * dx, by = ly + lh - wh - 2 + (p / 2) * dy, base = (t * 128 + p) * 128, hotO = Math.abs(p - po) <= 1, hotS = sub && Math.abs(p - ps) <= 1;
    g.new_path(); for (var i = 0; i < 128; i += 4) { var px = bx + ww * i / 124, py = by - wh * ROMRAW[base + i]; if (i) g.line_to(px, py); else g.move_to(px, py); }
    if (hotO) glowStroke(C, 1, 1.4); else if (hotS) glowStroke(PALE, 0.9, 1.2); else { rgba(p >= 64 ? PALE : C, p >= 60 && p <= 63 ? 0.12 : 0.1 + 0.25 * (1 - p / 128)); g.set_line_width(0.8); g.stroke(); }
  }
  // right: the wave the lead voice plays, large (in 8-BIT / RAW the raw steps)
  var rx = x + 262, rw = w - 276, ry = y + 32, rh = 70, wv = waveOf(t, posShown[0]), stepped = Math.round(vals.chr) > 0;
  g.new_path(); g.move_to(rx, ry + rh / 2 + 0.5); g.line_to(rx + rw, ry + rh / 2 + 0.5); rgba([1, 1, 1], 0.06); g.set_line_width(1); g.stroke();
  g.new_path();
  for (var k = 0; k < 128; k++) { var qx = rx + rw * k / 128, qy = ry + rh / 2 - (rh / 2 - 2) * wv[k]; if (!k) g.move_to(qx, qy); else if (stepped) { g.line_to(qx, ry + rh / 2 - (rh / 2 - 2) * wv[k - 1]); g.line_to(qx, qy); } else g.line_to(qx, qy); }
  if (stepped) g.line_to(rx + rw, ry + rh / 2 - (rh / 2 - 2) * wv[127]);
  glowStroke(C, 0.95, 1.4);
  text(lv >= 0 ? noteName(69 + 12 * Math.log(Math.max(eng.v[lv].hz, 1) / 440) / Math.LN2) : '—', x + w - 12, y + 46, F_LIGHT, 18, C, lv >= 0 ? 0.95 : 0.35, 1, 0);
  text(fit(spec.tab.e[t].toUpperCase(), 160, F_BOLD, 7.5, 1) + ' · ' + po, rx, y + h - 20, F_BOLD, 7.5, C, 0.75, 0, 1);
  text(spec.chr.e[Math.round(vals.chr)].toUpperCase() + (sub ? ' · SUB ' + ['', 'OFFSET', 'DIRECT'][Math.round(vals.subm)] : ''), x + 12, y + h - 7, F_BOLD, 7.5, C, 0.9, 0, 1);
  for (var vv = 0; vv < Q.VOICES; vv++) { var e = eng.v[vv], bx2 = x + 170 + vv * 13; rr(bx2, y + h - 11, 10, 3, 1.5); rgba(C, 0.08); g.fill(); if (vlevel(e) > 0.003) { rr(bx2, y + h - 11, 10 * clamp01(vlevel(e)), 3, 1.5); rgba(C, 0.95); g.fill(); } }
  text(spec.vmode.e[Math.round(vals.vmode)].toUpperCase() + (vals.hold > 0.5 ? ' · HOLD' : ''), x + w - 12, y + h - 7, F_BOLD, 7.5, C, 0.55, 1, 1);
  if (!romReady) text('BUILDING THE ROM…', x + w / 2, y + h / 2, F_BOLD, 9, C, 0.8, 0.5, 1.2);
  if (overlay.a > 0.01) {
    font(F_MED, 12); var tw = g.text_measure(overlay.text)[0]; font(F_BOLD, 7.5); var lw2 = g.text_measure(overlay.label)[0] + overlay.label.length * 1.2;
    var ow = Math.max(tw, lw2) + 26, ox = x + (w - ow) / 2, oy = y + h * 0.5 - 10;
    rr(ox, oy, ow, 34, 8); rgba([0.035, 0.025, 0.005], 0.92 * overlay.a); g.fill();
    text(overlay.label, x + w / 2, oy + 12, F_BOLD, 7.5, PALE, overlay.a * 0.8, 0.5, 1.2); text(overlay.text, x + w / 2, oy + 27, F_MED, 12, C, overlay.a, 0.5, 0.2);
  }
  if (browse) browser(x, y, w, h);
  if (about) aboutPanel(x, y, w, h);
}
function aboutPanel(x, y, w, h) {
  R.push({ id: 'a:bg', kind: 'about', x: x, y: y, w: w, h: h });
  rr(x, y, w, h, 7); vgrad(y, y + h, [[0, [0.07, 0.05, 0.015], 1], [1, SCR_BG, 1]]); g.fill();
  text('8-BIT WAVETABLE SYNTH · v' + VERSION, x + 14, y + 20, F_BOLD, 7.5, PALE, 1, 0, 0.8);
  [['ROM', '32 tables of our own · 64 waves · upper half · user WAV'], ['OSC', 'OSC + SUB · offset / direct · detune to 2 octaves'], ['CHARACTER', 'clean · 8-bit (steps once a cycle) · raw (one converter)'],
    ['VOICE', '24 dB filter · 3 envelopes · LFO · 6 × 5 matrix'], ['KNOBS', 'drag · Shift fine · double-click reset']].forEach(function (l, i) {
    var ly = y + 40 + i * 14; text(l[0], x + 14, ly, F_BOLD, 7.5, AMBERW, 0.9, 0, 0.6); text(fit(l[1], w - 110, F_MED, 7.5, 0), x + 100, ly, F_MED, 7.5, INK, 0.85, 0, 0); });
  text(fit('© 2026 STS LABS BY STEREOTAPE SYNDICATE', w - 20, F_BOLD, 7.5, 0.3), x + w / 2, y + h - 8, F_BOLD, 7.5, FAINT, 1, 0.5, 0.3);
}
function paint() {
  R = []; W = mgraphics.size[0]; H = mgraphics.size[1];
  vgrad(0, H, [[0, [0.085, 0.08, 0.075], 1], [1, [0.05, 0.047, 0.044], 1]]); g.rectangle(0, 0, W, H); g.fill();
  logo(16, 7, 'W8'); screen(); pageTabs(444, 30);
  if (page === 0) oscPage(); else if (page === 1) fltPage(); else if (page === 2) modPage(); else if (page === 3) playPage();
  else { generatorBox(PX, 196); seqPanel(); patternBrowser(SQX + 6, 32, SQW - 12, 127); }
}

// ==== mouse =============================================================================================
function hit(x, y) { for (var i = R.length - 1; i >= 0; i--) { var r = R[i]; if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r; } return null; }
function regions() { return R; }
function showOverlay(label, value) { overlay.label = label; overlay.text = value; overlay.a = 1; }
function onclick(x, y, but, cmd, shiftKey) {
  var r = hit(x, y); drag = null;
  if (about && (!r || r.kind === 'about')) { about = false; dirty = true; return; }
  if (bankClick(r)) return;
  if (page === 4 && patternClick(r)) return;
  if (!r) return;
  if (r.kind === 'page') { page = r.n; dirty = true; return; }
  if (r.kind === 'table') { setVal('tab', r.n); showOverlay('WAVETABLE', spec.tab.e[r.n].toUpperCase()); return; }
  if (r.id === 'b:wav') { outlet(1, 'wav'); return; }
  if (seqClick(r, x, y)) return;
  if (r.id === 'logo') about = !about;
  else if (r.kind === 'knob') { drag = { id: r.id, k: r.k, y: y, v: vals[r.k] }; showOverlay(spec[r.k].n.toUpperCase(), fmt(r.k, vals[r.k])); }
  else if (r.kind === 'seg') { var sp = spec[r.k], iv = Math.min(r.n - 1, Math.floor(((x - r.x) / r.w) * r.n)); setVal(r.k, sp.type === 'enum' ? iv : sp.min + iv); }
  else if (r.kind === 'toggle') setVal(r.extra, vals[r.extra] > 0.5 ? 0 : 1);
  dirty = true;
}
function ondrag(x, y, but, cmd, shiftKey) {
  if (!drag) return;
  if (!but) { drag = null; dirty = true; return; }
  if (seqDrag(x, y, shiftKey)) return;
  var p = spec[drag.k], v = drag.v + ((drag.y - y) / (shiftKey ? 900 : 150)) * (p.max - p.min);
  setVal(drag.k, v); showOverlay(p.n.toUpperCase(), fmt(drag.k, Math.max(p.min, Math.min(p.max, v))));
}
function ondblclick(x, y) { var r = hit(x, y); if (r && r.kind === 'knob') { setVal(r.k, spec[r.k].init); showOverlay(spec[r.k].n.toUpperCase(), fmt(r.k, spec[r.k].init)); drag = null; } }
function onidle(x, y) { var r = hit(x, y), id = r ? r.id : null; if (id !== hover) { hover = id; dirty = true; setInfo(id); } }
function onidleout() { if (hover !== null) { hover = null; dirty = true; } }
function notifydeleted() { task.cancel(); listeners = []; }

//
// The plugins of the line have no sequencer (except STS-ACID, STS-909 and STS-808). Their face is built on the M4L
// device's v8ui code, which keeps its sequencer: the plugin build takes the device's sequencer files out and puts this one
// in their place. It answers the calls the rest of the device's code makes into them — nothing runs, nothing is drawn,
// and every key plays the sound.
var M = typeof M !== 'undefined' && M ? M : Q;   // the family's name for the engine's layout (the device's sequencer file set it)
// SQX / SQW / PX: the sequencer's place on the device's panel (0: nowhere); the SQ80's SQW is its wave ROM, set before: kept
var held = [], seqCur = -1, seqFlash = [], SQX = 0, SQW = typeof SQW !== 'undefined' ? SQW : 0, PX = 0, page = typeof page === 'number' ? page : 0;
function seqMidi() { return false; }      // the keys always play the sound
function seqParam() { }
function seqVoices() { }
function writePattern() { }
function writeArp() { }
function attachSteps() { }
function readSeq() { }
function seqTick() { return false; }      // nothing of the sequencer moves
function seqInfo() { return null; }
function seqClick() { return false; }
function seqDrag() { return false; }
function patternClick() { return false; }
function pageTabs() { }
function generatorBox() { }
function seqPanel() { }
function seqPage() { }
function patternBrowser() { }
function loadSavedPhrase() { }


//
// Presets and banks of the STS family's instruments (STS-MINI, STS-SQ80): the factory banks (built in), User (saved
// by itself next to the device as a .json file) and any bank loaded from a file. A preset is a sound only: the
// sequencer, its pattern and the arpeggiator are never touched. The preset bar sits on top of the display; its name
// opens the browser over it. Concatenated after the device's face. Injected by the build: PRODUCT (the device's
// name: files and messages), ON_ACCENT (text on the accent colour), FACTORY, SOUND_KEYS.

// a factory preset may hold only what differs from Init (the first preset): cleanPreset fills in the rest
var banks = FACTORY.map(function (b) { return { name: b.name, presets: b.presets.map(cleanPreset), factory: true }; });
var userBank = { name: 'User', presets: [], user: true }; banks.push(userBank);
var userLoaded = false, imports = [], curBank = 0, curPreset = 0, presetName = 'Init', snapshot = '', browse = null;
function capture(name) {
  var snd = {}; SOUND_KEYS.forEach(function (k) { snd[k] = Math.round(vals[k] * 100) / 100; });
  var o = { n: name, s: snd };
  if (typeof presetExtra === 'function') { var x = presetExtra(); if (x !== undefined && x !== null) o.x = x; }   // what a device keeps beside the knobs (STS-W8: its USER table)
  return o;
}
function stateKey() { var c = capture(''); return SOUND_KEYS.map(function (k) { return Math.round(c.s[k] * 10); }).join(','); }
function applyPreset(b, i) {
  var pr = banks[b].presets[i]; if (!pr) return;
  if (typeof applyPresetExtra === 'function') applyPresetExtra(pr.x);
  SOUND_KEYS.forEach(function (k) { if (pr.s[k] !== undefined) setVal(k, pr.s[k]); });
  curBank = b; curPreset = i; presetName = pr.n; snapshot = stateKey(); dirty = true;
}
function stepPreset(d) {
  var b = curBank, i = curPreset + d;
  while (i < 0 || i >= banks[b].presets.length) {   // walk on into the neighbouring banks
    if (i < 0) { b = (b - 1 + banks.length) % banks.length; i = banks[b].presets.length - 1; }
    else { b = (b + 1) % banks.length; i = 0; }
    if (banks[b].presets.length) break;
  }
  if (banks[b].presets.length) applyPreset(b, Math.max(0, Math.min(banks[b].presets.length - 1, i)));
}
function say(t) { showOverlay('PRESETS', t); }
// files: Max dictionaries read and write JSON
function readJson(path) { var d = new Dict(); d.import_json(path); return JSON.parse(d.stringify()); }
function writeJson(path, o) { var d = new Dict(); d.parse(JSON.stringify(o)); d.export_json(path); }
function bankDir() { var f = PATCHER && PATCHER.filepath ? '' + PATCHER.filepath : ''; var k = Math.max(f.lastIndexOf('/'), f.lastIndexOf('\\')); return k > 0 ? f.slice(0, k + 1) : ''; }
function userPath() { var d = bankDir(); return d ? d + PRODUCT + ' User Bank.json' : ''; }
var BANK_FORMAT = PRODUCT.toLowerCase() + '-bank';   // sts-mini-bank, sts-sq80-bank
function validBank(o) { return o && o.presets && o.presets.length !== undefined; }
function cleanPreset(p) {
  var init = FACTORY[0].presets[0].s, snd = {}; SOUND_KEYS.forEach(function (k) { snd[k] = p.s && p.s[k] !== undefined && isFinite(+p.s[k]) ? +p.s[k] : init[k]; });
  var o = { n: '' + (p.n || 'Preset'), s: snd }; if (typeof p.x === 'string') o.x = p.x; if (typeof p.c === 'string' && p.c.length < 24) o.c = p.c;
  return o;
}
function loadUserBank() {
  var path = userPath(); if (!path) return;
  try { var f = new File(path, 'read'); var exists = f.isopen; f.close(); if (!exists) return; } catch (e) { }   // nothing saved yet: no 'file not found' in the Max console
  try { var o = readJson(path); if (validBank(o)) { userBank.presets = o.presets.map(cleanPreset); (o.imports || []).forEach(function (q) { importBank(q, true); }); } } catch (e) { }
}
function saveUserBank() {
  var path = userPath(); if (!path) { say('no folder for the User bank — EXPORT it'); return false; }
  try { writeJson(path, { format: BANK_FORMAT, version: 1, name: 'User', presets: userBank.presets, imports: imports }); return true; } catch (e) { say('could not write the User bank'); return false; }
}
function importBank(path, quiet) {
  try {
    var o = readJson(path); if (!validBank(o) || !o.presets.length) { if (!quiet) say('not a ' + PRODUCT + ' bank'); return; }
    var name = '' + (o.name || path.replace(/^.*[\/\\]/, '').replace(/\.json$/i, ''));
    var b = { name: name, presets: o.presets.map(cleanPreset), path: path }, at = -1;
    banks.forEach(function (x, i) { if (x.path === path) at = i; });
    if (at >= 0) banks[at] = b; else banks.push(b);
    if (imports.indexOf(path) < 0) { imports.push(path); if (!quiet) saveUserBank(); }
    if (!quiet) { say('loaded ' + name); if (browse) browse.bank = at >= 0 ? at : banks.length - 1; }
  } catch (e) { if (!quiet) say('could not read that file'); }
}
// the dialogs' answers (from the patch)
function savename() {
  // [dialog] answers "symbol <text>": the word symbol is Max's type tag, not part of the name
  var parts = Array.prototype.slice.call(arguments); if (parts.length && ('' + parts[0]) === 'symbol') parts.shift();
  var name = parts.join(' ').replace(/^\s+|\s+$/g, ''); if (!name) return;
  if (typeof namingPattern !== 'undefined' && namingPattern) { namingPattern = false; savePatternNamed(name); return; }
  var pr = capture(name), at = -1; userBank.presets.forEach(function (p, i) { if (p.n === name) at = i; });
  if (at >= 0) userBank.presets[at] = pr; else { userBank.presets.push(pr); at = userBank.presets.length - 1; }
  var ub = banks.indexOf(userBank); curBank = ub; curPreset = at; presetName = name; snapshot = stateKey();
  if (saveUserBank()) say('saved to User: ' + name);
  if (browse) browse.bank = ub; dirty = true;
}
function loadbank(path) { importBank('' + path, false); dirty = true; }
function exportbank(path) {
  path = '' + path; if (!/\.json$/i.test(path)) path += '.json';
  var b = banks[browse ? browse.bank : curBank];
  try { writeJson(path, { format: BANK_FORMAT, version: 1, name: b.name, presets: b.presets }); say('exported ' + b.name); } catch (e) { say('could not write that file'); }
}
function deletePreset() {
  if (banks[curBank] !== userBank || !userBank.presets[curPreset]) { say('only User presets can be deleted'); return; }
  var n = userBank.presets[curPreset].n; userBank.presets.splice(curPreset, 1); curPreset = Math.max(0, curPreset - 1);
  if (saveUserBank()) say('deleted ' + n);
}
/** after the parameters are attached: the User bank, and whether the set holds Init or its own sound */
function startPresets() {
  if (!userLoaded) { userLoaded = true; loadUserBank(); if (typeof loadUserPatterns === 'function') loadUserPatterns(); }
  snapshot = stateKey(); var init = FACTORY[0].presets[0], same = SOUND_KEYS.every(function (k) { return Math.abs(vals[k] - init.s[k]) < 0.05; });
  presetName = same ? 'Init' : 'Live Set'; if (!same) snapshot = '';
}

// ==== drawing: the bar on the display, the browser over it ======================================================
function presetBar(x, y, w) {
  var by = y + 8, bh = 17, bk = banks[curBank], mod = snapshot && stateKey() !== snapshot, hb = hover === 'p:bank', hn = hover === 'p:name';
  R.push({ id: 'p:bank', kind: 'button', x: x + 8, y: by, w: 56, h: bh }, { id: 'p:prev', kind: 'button', x: x + 66, y: by, w: 16, h: bh },
    { id: 'p:name', kind: 'button', x: x + 82, y: by, w: w - 128, h: bh }, { id: 'p:next', kind: 'button', x: x + w - 46, y: by, w: 16, h: bh }, { id: 'p:save', kind: 'button', x: x + w - 28, y: by, w: 20, h: bh });
  rr(x + 8, by, w - 16, bh, 5); rgba([1, 1, 1], 0.04); g.fill();
  rr(x + 9, by + 1, 54, bh - 2, 4); rgba(browse ? ACCENT : [1, 1, 1], browse ? 0.92 : hb ? 0.12 : 0.07); g.fill();
  text(fit(bk.name.toUpperCase(), 48, F_BOLD, 7.5, 0.6), x + 36, by + 11.5, F_BOLD, 7.5, browse ? ON_ACCENT : DIM, 1, 0.5, 0.6);
  chevron(x + 74, by + 8.5, -1, hover === 'p:prev'); chevron(x + w - 38, by + 8.5, 1, hover === 'p:next');
  text(fit(presetName + (mod ? ' *' : ''), w - 136, F_MED, 9.5, 0), x + 82 + (w - 128) / 2, by + 12, F_MED, 9.5, hn ? ACCENT : INK, 1, 0.5, 0);
  var sx = x + w - 18, sy = by + 8.5, hs = hover === 'p:save'; rgba(hs ? ACCENT : DIM, 1); g.set_line_width(1.2);   // save: a disk
  rr(sx - 4.5, sy - 4.5, 9, 9, 1.5); g.stroke(); g.new_path(); g.rectangle(sx - 2.5, sy - 4.5, 5, 3); g.fill(); g.new_path(); g.rectangle(sx - 2.5, sy + 1, 5, 2.5); g.fill();
}
var PER_PAGE = 10;   // five rows: the page arrows sit under them
function browser(x, y, w, h) {
  var b = banks[browse.bank], ty = y + 30;
  rr(x + 1, y + 28, w - 2, h - 29, 6); rgba([0.025, 0.028, 0.032], 1); g.fill();
  // bank tabs, three at a time
  var first = Math.max(0, Math.min(browse.bank - 1, banks.length - 3));
  R.push({ id: 'br:tabprev', kind: 'button', x: x + 4, y: ty, w: 16, h: 16 }, { id: 'br:tabnext', kind: 'button', x: x + w - 20, y: ty, w: 16, h: 16 });
  if (banks.length > 3) { chevron(x + 12, ty + 8, -1, hover === 'br:tabprev'); chevron(x + w - 12, ty + 8, 1, hover === 'br:tabnext'); }
  for (var t = 0; t < Math.min(3, banks.length); t++) {
    var bi = first + t, tw = (w - 44) / 3, tx = x + 22 + t * tw, sel = bi === browse.bank, id = 'br:tab:' + bi, hot = hover === id;
    R.push({ id: id, kind: 'btab', bank: bi, x: tx, y: ty, w: tw - 3, h: 16 });
    rr(tx, ty, tw - 3, 16, 8); rgba(sel ? ACCENT : [1, 1, 1], sel ? 0.92 : hot ? 0.12 : 0.06); g.fill();
    text(fit(banks[bi].name.toUpperCase(), tw - 10, F_BOLD, 7.5, 0.5), tx + (tw - 3) / 2, ty + 11, F_BOLD, 7.5, sel ? ON_ACCENT : DIM, 1, 0.5, 0.5);
  }
  // the presets, two columns
  var pages = Math.max(1, Math.ceil(b.presets.length / PER_PAGE)); browse.page = Math.min(browse.page, pages - 1);
  var ly = ty + 21;
  if (!b.presets.length) text(b.user ? 'Save a sound with the disk' : 'Empty bank', x + w / 2, ly + 42, F_MED, 9, FAINT, 1, 0.5, 0);
  var onPage = Math.min(PER_PAGE, b.presets.length - browse.page * PER_PAGE), rows = Math.max(1, Math.ceil(onPage / 2));
  for (var k = 0; k < PER_PAGE; k++) {
    var pi = browse.page * PER_PAGE + k, pr = b.presets[pi]; if (!pr) break;
    var col = Math.floor(k / rows), row = k % rows, ix = x + 6 + col * ((w - 12) / 2), iy = ly + row * 13.5, iw = (w - 12) / 2 - 3;
    var cur0 = browse.bank === curBank && pi === curPreset, idp = 'br:p:' + pi, hp = hover === idp;
    R.push({ id: idp, kind: 'preset', bank: browse.bank, i: pi, x: ix, y: iy, w: iw, h: 13 });
    if (cur0 || hp) { rr(ix, iy, iw, 13, 4); rgba(cur0 ? ACCENT : [1, 1, 1], cur0 ? 0.18 : 0.07); g.fill(); }
    text(fit(pr.n, iw - 16, F_MED, 8.5, 0), ix + 6, iy + 9.5, F_MED, 8.5, cur0 ? ACCENT : INK, cur0 ? 1 : 0.88, 0, 0);
  }
  if (pages > 1) {
    var gy0 = y + h - 40;
    R.push({ id: 'br:pgprev', kind: 'button', x: x + w - 66, y: gy0, w: 16, h: 14 }, { id: 'br:pgnext', kind: 'button', x: x + w - 38, y: gy0, w: 16, h: 14 });
    chevron(x + w - 58, gy0 + 7, -1, hover === 'br:pgprev'); chevron(x + w - 30, gy0 + 7, 1, hover === 'br:pgnext');
    text((browse.page + 1) + '/' + pages, x + w - 44, gy0 + 10, F_BOLD, 7.5, DIM, 1, 0.5, 0);
  }
  // actions
  var fy = y + h - 21, ax = x + 6;
  [['br:load', 'LOAD', 40], ['br:export', 'EXPORT', 50], ['br:del', 'DELETE', 48, false, CORAL]].forEach(function (a) {
    if (a[0] === 'br:del' && !b.user) return;
    pill(a[0], ax, fy, a[2], 15, a[1], !!a[3], a[4] || ACCENT, 'button', null, 7); ax += a[2] + 3;
  });
  iconButton('br:close', x + w - 22, fy, 16, 15, function (cx, cy) { g.new_path(); g.move_to(cx - 3, cy - 3); g.line_to(cx + 3, cy + 3); g.move_to(cx + 3, cy - 3); g.line_to(cx - 3, cy + 3); g.stroke(); });
}

// ==== clicks ======================================================================================================
/** a click while the browser is open, or on the bar; true when handled */
function bankClick(r) {
  if (browse && (!r || (r.id.indexOf('br:') !== 0 && r.id.indexOf('p:') !== 0))) { browse = null; dirty = true; return true; }   // a click outside closes it
  if (!r) return false;
  if (r.kind === 'preset') applyPreset(r.bank, r.i);
  else if (r.kind === 'btab') { browse.bank = r.bank; browse.page = 0; }
  else if (r.id === 'br:tabprev') { browse.bank = (browse.bank - 1 + banks.length) % banks.length; browse.page = 0; }
  else if (r.id === 'br:tabnext') { browse.bank = (browse.bank + 1) % banks.length; browse.page = 0; }
  else if (r.id === 'br:pgprev') browse.page = Math.max(0, browse.page - 1);
  else if (r.id === 'br:pgnext') browse.page++;
  else if (r.id === 'br:load') outlet(1, 'open');
  else if (r.id === 'br:export') outlet(1, 'export');
  else if (r.id === 'br:del') deletePreset();
  else if (r.id === 'br:close') browse = null;
  else if (r.id === 'p:bank' || r.id === 'p:name') { browse = browse ? null : { bank: curBank, page: Math.floor(curPreset / PER_PAGE) }; about = false; }
  else if (r.id === 'p:prev') stepPreset(-1);
  else if (r.id === 'p:next') stepPreset(1);
  else if (r.id === 'p:save') { if (typeof namingPattern !== 'undefined') namingPattern = false; outlet(1, 'name'); }
  else return false;
  dirty = true; return true;
}
/** for the tests: what the bar shows */
function presetState() { return { name: presetName, modified: !!(snapshot && stateKey() !== snapshot), bank: banks[curBank].name, preset: curPreset, browsing: !!browse }; }
var BANK_INFO = ['Presets', '‹ › step through the presets; the name opens the browser (banks, LOAD, EXPORT); the disk saves the sound to the User bank. * = changed since loaded. Presets are sounds only: the sequencer is left alone (save patterns with the disk in the SEQ header).'];
