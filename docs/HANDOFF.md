# Handoff — Zefan's Portfolio: *The Descent*

Last updated: 5 Dec 2026. Read this first, then [`PRD.md`](PRD.md) and [`CHECKLIST.md`](CHECKLIST.md).

## Where things are
| What | Where |
|---|---|
| Repo (new site lives here) | `jize-666/jizeyverse` |
| Working branch | `claude/fervent-dijkstra-gmt8cs` |
| Spec | `docs/PRD.md` (v5; §6b = final 7-sound list, §6c = ASCII backgrounds) |
| Task list | `docs/CHECKLIST.md` |
| Data source (read-only) | `portofolio-zefan-codespaces.zip` in this repo → `content/portfolio.json`, `public/assets/` (photo, garden-notes image) |
| Extra data source (read-only) | `jize-666/web-porto` (only "Surakarta, Indonesia" is used) |
| **Final audio** | `assets/audio/voice/closing.mp3`, `assets/audio/sfx/*.mp3`; triggers + suggested gains in `assets/audio/audio.json` |
| Audio tools | `tools/audio/` (`vo_an.py` analysis, `vo_pair.py`, `vo_join.sh`; `vo_fix.py` = time-stretch, **do not use**) |
| All generation ids (round 2) | `docs/sfx-sessions.txt` (`key opt session generation`) |
| Every VO take ever made | Artifact "The Descent — semua VO": https://claude.ai/artifact/GqwaY88E3EU8cEeVrMCVNK |
| ElevenLabs flow | `VuL2HY6v6y2JANI5vV3Q`: https://elevenlabs.io/app/flows/VuL2HY6v6y2JANI5vV3Q |
| Cloud environment | personal env **"jizeyverse portfolio"**: allows `elevenlabsusercontent.com` for audio downloads |

## Rules that came from Zefan
- The old repos are **data only**, never design or code references.
- The PRD comes before building; each phase ends with a review by Zefan.
- Honest skill levels ("Basic", "Learning", "Work practice"). Never invent stats, awards, or results. The old site's numbers (28 projects etc.) are excluded on purpose.
- **Not published yet:** the CV, GitHub (coming later), music and theme toggle (finishing phase).
- Garden-notes case study: blank template only, never real Cultivia data.
- **Sound stays sparse:** only click, chapter transition and the Eye (+ closing VO). Do not add sounds back without asking.
- **VO:** deep, slow, sharp, even tempo from start to end. Zefan picks by ear; do not re-process the chosen file (no slowmo / pitch tricks) without asking.
- **ASCII backgrounds (5 Dec):** only from the Water Table (middle of the journey) down to the Core, never on the first screens. Background first, dissolving in from black; the UI comes after it, step by step. Scenes are underground and our own; the reference videos are for technique only, never copied.

## State right now
- ✅ PRD v5 done (v5 adds §6c ASCII backgrounds; the scene list there is a draft Zefan confirms per phase).
- ✅ **Audio done (5 Dec).** Zefan's picks are installed:

| File | Pick | Generation |
|---|---|---|
| `voice/closing.mp3` | "R2 Deep Ray 3": Deep Ray ("Voice of God", `tHX3st5GOLcIi8WJRtqa`), eleven_v4, round-2 take 1 slowed with `asetrate=44100*0.94,atempo=0.904` | `sU3DNYTuPW8liHBFDTaq` |
| `sfx/ui_click.mp3` | 02 opt 4 | `UaihFaR8tiiq0Pwzywl3` |
| `sfx/chapter_change.mp3` | 03 opt 4 | `4xIoy47Ld7OfVQN0SuTe` |
| `sfx/eye_tension_loop.mp3` | 43 opt 1 (new tense Eye ambience, 20 s seamless loop) | `HnresgWwnZWtdD0p7ADY` |
| `sfx/eye_open.mp3` | 44 opt 1 | `htHhJopuCeyazy4uL5DF` |
| `sfx/blink.mp3` | 45 opt 4 | `qbEyeUaHmKEJsfc7iUMv` |
| `sfx/overdrive.mp3` | 46 opt 4 | `7OeJDXuYP9TujWGESut6` |
| `sfx/pupil_snap.mp3` | 47 opt 3 | `WG3OU5UDFrwAkplZYyoZ` |

  Processing: edge silence trimmed (tails kept), one-shots peak -3 dBFS, loop -26 LUFS, voice -16 LUFS, mp3 128 kbps.
- ⚠️ **ElevenLabs credits are almost gone** (18 left on 4 Dec). Any new audio needs a top-up first.
- ⏳ No site code yet. A first draft from before the concept changed was discarded on purpose.

## Next steps
1. Start **Phase 1** (engine + Act I); see CHECKLIST §2. The ASCII background engine comes at the end of Phase 2, with the Water Table.
2. Stop for Zefan's review at the end of each phase.

## Audio history (short)
1. Round 1: 2 voices on eleven_v4 with emotion tags → rejected, tempo spiked mid-line.
2. Round 2: all 49 SFX + VO regenerated (`[deep voice] [slowly]`, stability 0.85; options 3–4 slowed by ffmpeg).
3. Round 3: SFX cut from 49 to 7 + new Eye ambience. VO time-stretched to match phrases → rejected ("jangan di slowmo").
4. Round 4: raw takes only (God voice per phrase on v3, plus Final Boss / Joe / Obsidian full takes). Credits ran out.
5. Zefan listened to every take in the archive and chose round-2 Deep Ray option 3.

## ElevenLabs node map (kept sounds only)
| Key | Node id |
|---|---|
| VO · Deep Ray (God) | `BaqvZQhnUBTnRPWSqmmf` (full line), `dZ1dFKCHMpNN6TggEJSa` / `ZtlbkCeNqPFkOtfhzkne` (v3 per phrase) |
| ui_click | `ZuYpr4oXIZDNQ9ms2iVt` |
| chapter_change | `3Zlmu8zftheO92K02NUX` |
| eye_tension_loop | `j9QBQpcAqIr7jOxdqQyH` |
| eye_open | `na0WN1pmMwlFFNLkps4y` |
| blink | `0rGrimnCIZu1ROT3kbc3` |
| overdrive | `b86y15jiMXgiZA3CMBWa` |
| pupil_snap | `tH4AFUI1PuuWorlndoik` |

The flow also holds nodes for the 42 dropped sounds and the other voices (Final Boss `ieTEA2kHM6z1RWFyhTjR`, Joe `XtBziZSKbJzEhQWisyg1`, Obsidian `inB6JrP50a6LngTa8FlN`); they are unused.

## Reference
- The ASCII eye reference is Zefan's video (`crimson_eye.py`, "3D Spherical Ink ASCII"). It is not stored in the repo; key traits are written in PRD §6.
- The ASCII background references are two more videos from Zefan (`afrizal fikri asketik.py`: a girl on a swing through the seasons; `liminal_space_field.py`: a moonlit daisy field). Not stored in the repo; what to borrow (coloured glyph mosaic, living particles, reveal from black, stats line) is written in PRD §6c.
- Contact data shown on the site: WhatsApp +62 821-3590-2520, zeyvee116@gmail.com, TikTok @tanzuyuuu.
