# STS-W8 — parameters

Every parameter the host sees, in host order (the order is the parameter id: `dsp/W8Params.h`). Ranges are in the
parameter's own units; the interface may show some of them in friendlier ones (a cutoff in Hz, a time in ms).
All 71 are automatable and saved with your project.

- [Global](#global)
- [SUB](#sub)
- [ENV1](#env1)
- [ENV2](#env2)
- [ENV3](#env3)
- [LFO](#lfo)
- [Key](#key)
- [Velocity](#velocity)
- [Mod Wheel](#mod-wheel)
- [Touch](#touch)
- [Bend](#bend)

## Global

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 0 | Wavetable | Bright Sweep · Hollow · Pulse Width · Sync Saw · Sync Square · Resonant Low · Resonant Band · Vowels · Choir · Talk · Drawbars · Harmonic Walk · Odd Even · Comb · Bells · FM One · FM Two · Metal · Fold · Drive · Bend · Bits · Steps · Noise Bank · Strings · Brass · Pluck · Keys · Bass · Double Saw · Ring · Shapes · User | Bright Sweep |
| 1 | OSC Wave | 0 … 63 | 40 |
| 2 | Upper Wavetable | Off · On | On |
| 3 | Character | Clean · 8-Bit · Raw | 8-Bit |
| 7 | OSC Level | 0 … 100 % | 100 % |
| 8 | SUB Level | 0 … 100 % | 100 % |
| 9 | ENV1 > Waves | −100 … 100 % | 0 % |
| 10 | Cutoff | 0 … 100 % | 100 % |
| 11 | Emphasis | 0 … 100 % | 0 % |
| 12 | ENV1 > Filter | −100 … 100 % | 0 % |
| 13 | Filter Slope | 24 dB · 12 dB | 24 dB |
| 14 | Emphasis Compensation | 0 … 100 % | 0 % |
| 27 | VCA Law | Curve · Linear | Curve |
| 32 | Wheel > LFO Amount | 0 … 100 % | 0 % |
| 63 | Voice Mode | Mono · Poly | Poly |
| 64 | Poly Voices | 2 … 8 | 8 |
| 65 | Legato | Off · On | On |
| 66 | Hold | Off · On | Off |
| 67 | Glide | 0 … 100 % | 0 % |
| 68 | Bend Range | 0 … 12 | 2 |
| 69 | Volume | 0 … 100 % | 25 % |
| 70 | Master Tune | −100 … 100 % | 0 % |

## SUB

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 4 | SUB Mode | Off · Offset · Direct | Off |
| 5 | SUB Wave | 0 … 63 | 0 |
| 6 | SUB Detune | 0 … 100 % | 0 % |

## ENV1

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 15 | ENV1 Attack | 0 … 100 % | 0 % |
| 16 | ENV1 Decay | 0 … 100 % | 50 % |
| 17 | ENV1 Sustain | 0 … 100 % | 0 % |
| 18 | ENV1 Release | 0 … 100 % | 30 % |

## ENV2

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 19 | ENV2 Attack | 0 … 100 % | 0 % |
| 20 | ENV2 Decay | 0 … 100 % | 50 % |
| 21 | ENV2 Sustain | 0 … 100 % | 100 % |
| 22 | ENV2 Release | 0 … 100 % | 25 % |

## ENV3

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 23 | ENV3 Attack | 0 … 100 % | 0 % |
| 24 | ENV3 Decay | 0 … 100 % | 30 % |
| 25 | ENV3 Amount | −100 … 100 % | 0 % |
| 26 | ENV3 Destination | OSC Pitch · SUB Pitch · Both Pitch · SUB Wave | OSC Pitch |

## LFO

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 28 | LFO Wave | Triangle · Ramp Down · Ramp Up · Square | Triangle |
| 29 | LFO Rate | 0 … 100 % | 45 % |
| 30 | LFO Delay | 0 … 100 % | 0 % |
| 31 | LFO Sync | Free · Key | Free |
| 58 | LFO > Waves | −100 … 100 % | 0 % |
| 59 | LFO > Filter | −100 … 100 % | 0 % |
| 60 | LFO > Loudness | −100 … 100 % | 0 % |
| 61 | LFO > OSC Pitch | −100 … 100 % | 0 % |
| 62 | LFO > SUB Pitch | −100 … 100 % | 0 % |

## Key

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 33 | Key > Waves | −100 … 100 % | 0 % |
| 34 | Key > Filter | −100 … 100 % | 0 % |
| 35 | Key > Loudness | −100 … 100 % | 0 % |
| 36 | Key > OSC Pitch | −100 … 100 % | 0 % |
| 37 | Key > SUB Pitch | −100 … 100 % | 0 % |

## Velocity

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 38 | Velocity > Waves | −100 … 100 % | 0 % |
| 39 | Velocity > Filter | −100 … 100 % | 0 % |
| 40 | Velocity > Loudness | −100 … 100 % | 0 % |
| 41 | Velocity > OSC Pitch | −100 … 100 % | 0 % |
| 42 | Velocity > SUB Pitch | −100 … 100 % | 0 % |

## Mod Wheel

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 43 | Mod Wheel > Waves | −100 … 100 % | 0 % |
| 44 | Mod Wheel > Filter | −100 … 100 % | 0 % |
| 45 | Mod Wheel > Loudness | −100 … 100 % | 0 % |
| 46 | Mod Wheel > OSC Pitch | −100 … 100 % | 0 % |
| 47 | Mod Wheel > SUB Pitch | −100 … 100 % | 0 % |

## Touch

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 48 | Touch > Waves | −100 … 100 % | 0 % |
| 49 | Touch > Filter | −100 … 100 % | 0 % |
| 50 | Touch > Loudness | −100 … 100 % | 0 % |
| 51 | Touch > OSC Pitch | −100 … 100 % | 0 % |
| 52 | Touch > SUB Pitch | −100 … 100 % | 0 % |

## Bend

| # | Parameter | Range | Default |
|--:|:--|:--|:--|
| 53 | Bend > Waves | −100 … 100 % | 0 % |
| 54 | Bend > Filter | −100 … 100 % | 0 % |
| 55 | Bend > Loudness | −100 … 100 % | 0 % |
| 56 | Bend > OSC Pitch | −100 … 100 % | 0 % |
| 57 | Bend > SUB Pitch | −100 … 100 % | 0 % |


[← back to the README](../README.md)
