# Handoff — Zefan's Portfolio: *The Descent*

Last updated: 4 Dec 2026. Read this first, then [`PRD.md`](PRD.md) and [`CHECKLIST.md`](CHECKLIST.md).

## Where things are
| What | Where |
|---|---|
| Repo (new site lives here) | `jize-666/jizeyverse` |
| Working branch | `claude/fervent-dijkstra-gmt8cs` |
| Spec | `docs/PRD.md` (v4, all questions answered) |
| Task list | `docs/CHECKLIST.md` |
| Data source (read-only) | `portofolio-zefan-codespaces.zip` in this repo → `content/portfolio.json`, `public/assets/` (photo, garden-notes image) |
| Extra data source (read-only) | `jize-666/web-porto` (only "Surakarta, Indonesia" is used) |
| Closing VO takes | Round 1 takes in `assets/audio/voice/` are **superseded** (tempo spike). Round 2 options live in the picker artifact |
| SFX/VO generation ids | `docs/sfx-sessions.txt` (round 2: `key opt session generation`) |
| Picker (round 2) | Artifact "The Descent — pilih SFX & VO": https://claude.ai/artifact/1nqswWJfeW144RiAZvjUK8 |
| Cloud environment | personal env **"jizeyverse portfolio"**: allows `elevenlabsusercontent.com` for audio downloads |

## Rules that came from Zefan
- The old repos are **data only**, never design or code references.
- The PRD comes before building; each phase ends with a review by Zefan.
- Honest skill levels ("Basic", "Learning", "Work practice"). Never invent stats, awards, or results. The old site's numbers (28 projects etc.) are excluded on purpose.
- **Not published yet:** the CV, GitHub (coming later), music and theme toggle (finishing phase).
- Garden-notes case study: blank template only, never real Cultivia data.

## State right now
- ✅ PRD v4 done and pushed.
- ✅ Round 1 audio rejected by Zefan; **round 2 regenerated everything** (4 Dec 2026) in ElevenLabs flow **`VuL2HY6v6y2JANI5vV3Q`**: https://elevenlabs.io/app/flows/VuL2HY6v6y2JANI5vV3Q
  - VO brief: deep, slow, sharp from the first word, **no tempo spike**. Prompt `[deep voice] [slowly] You scrolled this deep... [long pause] Still think it's basic?`, stability 0.85, similarity 0.85, no mid-line tags.
  - VO options per voice: 1–2 = raw takes; 3–4 = takes 1–2 processed with `ffmpeg -af asetrate=44100*0.94,aresample=44100,atempo=0.904` (~15% slower, ~1 semitone lower, even tempo).
  - SFX: 49 × 4 options, except #43 core_drone_loop (3 options).
- ✅ **Round 3 (Zefan's call, 4 Dec):** SFX cut to 7: 02 ui_click, 03 chapter_change, the Eye (44 eye_open, 45 blink, 46 overdrive, 47 pupil_snap) plus a NEW tense Eye ambience `43 eye_tension_loop` (node `j9QBQpcAqIr7jOxdqQyH`, replaces core_drone). Everything else in PRD §6b is dropped (PRD table still to be trimmed).
  - VO round 3: `eleven_multilingual_v2`, speed 0.7, stability 1, style 0, text `You scrolled this deep. <break time="1.2s" /> Still think it's basic.` (period, so no rising end). Each phrase is then time-stretched and pitch-matched with `tools/audio/vo_fix.py` (analysis: `tools/audio/vo_an.py`) (rubberband) to the same syllable rate and f0 (1.8 syl/s @ 95 Hz or 1.5 syl/s @ 85 Hz), plus presence EQ, compression, loudnorm -16 LUFS.
- ✅ **VO round 4:** Zefan rejected the time-stretched round 3 ("jangan di slowmo") and wants the **"God" voice = Deep Ray** (`tHX3st5GOLcIi8WJRtqa`). Current approach: each phrase generated separately with eleven_v3 (stability Robust, `[slowly] [deep voice]`; nodes `dZ1dFKCHMpNN6TggEJSa` and `ZtlbkCeNqPFkOtfhzkne`), best-matching pair picked with `tools/audio/vo_pair.py`, joined with a 1.2 s gap by `tools/audio/vo_join.sh` (trim + loudness only, no tempo/pitch change). Best pair G1 = P1 gen `jG3oPMJpM9LNGMMxWWzN` + P2 gen `LQSOJ1MPt3a3jGRnNXgR`. `tools/audio/vo_fix.py` (stretch) is **not** to be used. Backup full takes: Final Boss gens `7iyToxJ569hF7cwmgQ6e`, `Hk62ZZb7Qi9cSSP7HeFO`; Joe (`RsWhJadjwfxA0DsrtYJe`) gen `PTPRnt5E4z0GX0ogZR8g`.
- ⚠️ **ElevenLabs credits ran out on 4 Dec** (18 left). No more generations until Zefan tops up.
- ⏳ **Waiting on Zefan:** picks from the picker (format `VO: A3` + `03: 2, 10: 4, 17: x`; unlisted = 1, `x` = regenerate).
- ⏳ No site code yet. A first draft from before the concept changed was discarded on purpose.

## Next steps
1. When Zefan sends picks: fetch the chosen generation URLs (`creative_get_generations`, up to 4 generation ids per call, ids from `docs/sfx-sessions.txt`), download to `assets/audio/sfx/<key>.mp3` and `assets/audio/voice/closing.mp3`, trim and normalise, delete the old round-1 VO takes, commit. Regenerate anything marked `x`.
   - Download URL = the generation's `preview_url` path with `content.mp3` (signed; fetch fresh). VO options 3–4 are not in ElevenLabs: rebuild them from takes 1–2 with the ffmpeg line above.
2. Start **Phase 1** (engine + Act I); see CHECKLIST §2.
3. Stop for Zefan's review at the end of each phase.

## ElevenLabs node map
| # | Key | Node id |
|---|---|---|
| VO-A | Deep Ray (voice `tHX3st5GOLcIi8WJRtqa`) | `BaqvZQhnUBTnRPWSqmmf` |
| VO-B | Final Boss (voice `d3qrd1ge6zWDvUxIeXiH`) | `ieTEA2kHM6z1RWFyhTjR` |
| 01 | ui_hover | `LPAKBhz6qBXzOinigmr8` |
| 02 | ui_click | `ZuYpr4oXIZDNQ9ms2iVt` |
| 03 | chapter_change | `3Zlmu8zftheO92K02NUX` |
| 04 | depth_tick | `KRWf18yp7E2DOOc1fjmA` |
| 05 | lang_toggle | `LHegXbmwtZOmEbLZ06NK` |
| 06 | flicker | `gimrAPtSaHJRcY612cMC` |
| 07 | hairline_crack | `B84ijceHfOZjPQi4S3kZ` |
| 08 | paper_tear | `ojjSAoOC1oBZbzLmkRbK` |
| 09 | fall_soil | `EpHFFIyKCIGIR0VFxzi2` |
| 10 | night_stall_loop | `Um9YoSijkkoQMCcz6N9M` |
| 11 | morning_loop | `SJ4g2PyWYzuK2DSaQSS6` |
| 12 | conveyor_loop | `pDJNGx3c3mR13gXhCQdC` |
| 13 | box_correct | `FyRpWWjfbpF6CLudhjXm` |
| 14 | box_wrong | `iLh2AB5Lvs3z2gTflih3` |
| 15 | ladder_step | `hqvHBqxi9oFwXoHjD7Ne` |
| 16 | coffee_pour | `QJ8kcbnWAN5KEeIW6ATw` |
| 17 | wok_sizzle | `Am3uu9ZUmJx2i0vayoU4` |
| 18 | garden_loop | `RqI6nPwpDPEJGVB7KH2S` |
| 19 | sprout_grow | `xCzSD4UHgVdqEGxusvPP` |
| 20 | chicken | `Fg8z2f0OUlu45kzmWKg5` |
| 21 | cow | `3URzW1QRLHUlsQ9luf3z` |
| 22 | still_boil_loop | `mJsmPJwzGl8VQYk1rAeH` |
| 23 | oil_drip | `UKtsMfo309eCpWV7qXZG` |
| 24 | page_flip | `Bt3I2useppHw2uwSLFtl` |
| 25 | pencil | `kCJbX3SQ5g6Nh751CbUw` |
| 26 | brush_dust | `tYtj9bCyuSiUPuATsaZS` |
| 27 | fossil_reveal | `1mvZ9QwloQlI7pHu0Nh4` |
| 28 | river_loop | `F8Qane1YFVzYGEvvSd1M` |
| 29 | seed_fall | `4OZMcFK80d6eSCLqUyt0` |
| 30 | typing | `bNr1Fgw5Yu9fFMcrY0ef` |
| 31 | digital_bloom | `1ZSyLCJGQvDRjJCSPfjF` |
| 32 | crystal_hum_loop | `tqMdmSI9wUKdnwN8a2yg` |
| 33 | crystal_ping | `McZIYBVpmN1L0XmU4vwE` |
| 34 | root_glow | `6NcFe9moQOWzx2yK0sMA` |
| 35 | shaft_loop | `ykMdeeaYFyimsYTI2KGS` |
| 36 | slab_open | `wwG4DnXd5vuVvVDtVpcR` |
| 37 | chamber_locked | `wj8mei0yZjhsblfodGBp` |
| 38 | static_loop | `vAE9zYUr3g6kDu0xNdP7` |
| 39 | pressure_groan | `jmWQcRwh22XNTjV4ePyT` |
| 40 | sonar_ping | `oJgrjSybyK6CqhZ30Kb7` |
| 41 | mantle_loop | `jgcJL2UifU7dASNhwgcL` |
| 42 | heartbeat | `UfnK2dWJC9HnTYLuTwEs` |
| 43 | core_drone_loop | `qPYAUDiR7tXmqdGgT7RU` |
| 44 | eye_open | `na0WN1pmMwlFFNLkps4y` |
| 45 | blink | `0rGrimnCIZu1ROT3kbc3` |
| 46 | overdrive | `b86y15jiMXgiZA3CMBWa` |
| 47 | pupil_snap | `tH4AFUI1PuuWorlndoik` |
| 48 | ascend | `q9iiKI1OSKT5jGw3ixd8` |
| 49 | surface_return | `NXA3Q1I7J15tnO4yqzLh` |

Ignore node `q4EvShre11rmjarIkKQf` (empty, left over from a cost estimate).

## Reference
- The ASCII eye reference is Zefan's video (`crimson_eye.py`, "3D Spherical Ink ASCII"). It is not stored in the repo; key traits are written in PRD §6.
- Contact data shown on the site: WhatsApp +62 821-3590-2520, zeyvee116@gmail.com, TikTok @tanzuyuuu.
