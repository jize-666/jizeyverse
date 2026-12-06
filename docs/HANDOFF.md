# Handoff — Zefan's Portfolio: *The Descent*

Last updated: 6 Dec 2026. Read this first, then [`PRD.md`](PRD.md) and [`CHECKLIST.md`](CHECKLIST.md).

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
| ASCII engine | `js/ascii/engine.js` (+ `css/ascii.css`); dev pages in `dev/`; preview recorder `tools/preview/record.mjs` |
| Audio tools | `tools/audio/` (`vo_an.py` analysis, `vo_pair.py`, `vo_join.sh`; `vo_fix.py` = time-stretch, **do not use**) |
| All generation ids (round 2) | `docs/sfx-sessions.txt` (`key opt session generation`) |
| Every VO take ever made | Artifact "The Descent — semua VO": https://claude.ai/artifact/GqwaY88E3EU8cEeVrMCVNK |
| ElevenLabs flow | `VuL2HY6v6y2JANI5vV3Q`: https://elevenlabs.io/app/flows/VuL2HY6v6y2JANI5vV3Q |
| Cloud environment | personal env **"jizeyverse portfolio"**: allows `elevenlabsusercontent.com` for audio downloads |

## Rules that came from Zefan
- **Every task ends with a preview video** (sent to Zefan) and a tick in the build checklist below. **Format (5 Dec): 9:16, 15–30 s, compressed** (the recorder's default: 720×1280, CRF 28). Preview frames are **clean**: no buttons (no sound toggle, replay, exit or sample-text controls); only the stats / fps line may show.
- **ASCII is dense** ("rapet banget"), like his three reference videos: tiny, nearly square characters, no row gaps.
- The old repos are **data only**, never design or code references.
- The PRD comes before building; each phase ends with a review by Zefan.
- Honest skill levels ("Basic", "Learning", "Work practice"). Never invent stats, awards, or results. The old site's numbers (28 projects etc.) are excluded on purpose.
- **Not published yet:** the CV, GitHub (coming later), music and theme toggle (finishing phase).
- Garden-notes case study: blank template only, never real Cultivia data.
- **Sound stays sparse:** only click, chapter transition and the Eye (+ closing VO). Do not add sounds back without asking.
- **VO:** deep, slow, sharp, even tempo from start to end. Zefan picks by ear; do not re-process the chosen file (no slowmo / pitch tricks) without asking.
- **ASCII backgrounds (5 Dec):** only from the Water Table (middle of the journey) down to the Core, never on the first screens. Background first, dissolving in from black; the UI comes after it, step by step. Scenes are underground and our own; the reference videos are for technique only, never copied.
- **Text animation (5 Dec):** minimal at the surface, maximal at the Core, one effect per act, all our own (no ready-made effects). From the middle (Water Table) down, text animation runs on GSAP (js/type, PRD §6e).
- **Transitions (5 Dec):** never a plain cut to black. Into the Water Table: the brown page glitches → empty black → abstract numbers → the ASCII scene. **Every act entry gets its own transition, each better than the one above; from the middle down they are real 3D** (engine, objects, and the UI too): multi-layer parallax, deep parallax, perspective shift (PRD §6d).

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
- ✅ **ASCII engine and the Water Table** built first (Zefan, 5 Dec), T1–T3 below.
- ✅ **Phase 1 (engine + Act I)** built (Zefan: "oke lanjut", 5 Dec): P1.1–P1.3 below, waiting for Zefan's review.
- ✅ **T4 · Transition into the Water Table** (Zefan asked, 5 Dec).
- ✅ **T5 · Text animation by depth** (Zefan asked, 5 Dec): ink → sediment → bits → shaft → signal → gravity well; GSAP from the middle down; IV–VI titles as Three.js 3D particles (revision). Below.
- ✅ **Phase 2 (Act II · Soil)** built (Zefan: "oke lanjut task", 5 Dec): P2.1–P2.8 below, waiting for Zefan's review. Closing VO now plays at the Core in sync with the line (T5, 6 Dec). The plan for every later act transition is PRD §6d (built with each phase). The site is `index.html`; chapters not built yet are stand-ins that show their real content plainly.

## Build checklist (per task)
Each task: commit, record a clean preview video, send it to Zefan, tick it here.
Record with `node tools/preview/record.mjs <page> <out.mp4> <seconds> [phone|tall|desktop] [actions json]` (fake clock, 30 fps; phone = 9:16, 360×640 @2x → 720×1280, CRF 28; tall = 390×844; it warns outside 15–30 s). Actions: `[t0,y0,t1,y1]` scrolls (y may be a section id, `"seed+200"`), `{"t0","t1","mouse":[[x,y],…]}` moves the mouse (a plain arrow is drawn, headless has no cursor), `{"t","click"|"hover"|"eval"}`. Videos are not kept in git; re-record from the pages when needed.

- [x] **T1 · ASCII engine** (5 Dec) · `js/ascii/engine.js`, `css/ascii.css`, `assets/fonts/` (JetBrains Mono, OFL)
  - [x] Two passes in WebGL2: scene shader per character cell → glyph atlas at full resolution
  - [x] Dense cells: 3.5 px (phone) / 4 px / 4.5 px (wide), height 1.3 × width → ~112 × 188 characters on a phone
  - [x] Reveal from black: veil fade, then random per-cell dissolve (scrambled glyphs first), ~1.5 s; dissolve out ~0.9 s
  - [x] `show(id)` / `hide({unveil})` return promises; a newer call cancels the older one; half-done tweens reverse in proportional time
  - [x] Only one scene renders; the loop stops when nothing shows; fps watchdog lowers resolution after 2 slow seconds
  - [x] Reduced motion: scene frozen, short fades
  - [x] Dev page `dev/ascii-engine.html` (test card, loops in/out; keys S / H) · preview: `t1-ascii-engine.mp4`, phone, 8 s
- [x] **T2 · Water Table scene** (5 Dec) · `js/ascii/scenes/water-table.js`
  - [x] Cave ceiling with stalactites drawn as `\ v /`; dense rock glyphs `% # @ & 8 $`, lit from below
  - [x] River of light flowing sideways: streaks `. - ~ =`, white-hot core, sparkles `*`
  - [x] Drips: a drop swells at a stalactite tip, falls, splashes, and sends a ripple across the river
  - [x] Cave wall lit by the river with moving caustics, dark recesses (still filled, never empty), motes drifting up
  - [x] Near bank of pebbles `o O`, lit along the waterline
  - [x] Stats line with live counts: `water table · drips · ripples · flow · -40 m · fps`
  - [x] No-WebGL still `assets/ascii/water-table.webp` (1600 px, 320 KB; re-make with `record.mjs "dev/water-table.html?still" assets/ascii/water-table.webp 1.5 desktop`)
  - [x] Dev page `dev/water-table.html` · previews: `t2-water-table-phone.mp4` (10 s), `t2-water-table-desktop.mp4` (8 s)
- [x] **T3 · Chapter reveal on scroll** (5 Dec) · `js/ascii/chapters.js`
  - [x] The section under the middle of the screen picks the background: none above the Water Table, black for chapters whose scene isn't built (`data-ascii=""`), else the scene
  - [x] Order in: old UI out (newest first) → background (black, then dissolve) → new UI `[data-reveal]` one by one (130 ms apart) → stats line
  - [x] Order out: UI first, then the background back to black, or away entirely when going back up into Act II
  - [x] Fast scroll (> 4 px/ms) skips the slow parts; scrolling back up replays; a newer chapter cancels a half-finished reveal
  - [x] Text readable ~1.6 s after entering a chapter from another ASCII chapter, ~2.2 s from Act II
  - [x] `.ascii-text` dark pool behind text; reduced motion = no slide, short fades
  - [x] No WebGL2: the scene's still fades in instead (checked with `?nogl`)
  - [x] `onSceneStart` hook for `chapter_change`; it plays once Phase 1's sound system (Sound on / mute) exists
  - [x] Dev page `dev/water-table-flow.html` (II.8 and III.1 are stand-ins; HUD is a stand-in for Phase 1's) · preview: `t3-water-table-scroll.mp4`, phone, 16.5 s

- [x] **P1.1 · Site structure, content EN/ID, Act I** (5 Dec) · `index.html`, `css/site.css`, `js/main.js`, `js/i18n.js`, `js/surface.js`, `content/en.json`, `content/id.json`, `assets/img/profile.webp`
  - [x] All copy in one file per language; the page holds keys only (`data-i18n`, `data-i18n-html`, `data-i18n-attr`, `data-list`); nothing shows until the copy is in
  - [x] Translated from `portfolio.json` with honest levels (Basic / Learning / Work practice); no CV, no old-site numbers, no GitHub
  - [x] I.1 Hello: photo, name, one-line role, Surakarta, two plain links (WhatsApp, Email); a plain white nav bar with "Skip to contact"
  - [x] I.2 About: the bio; the "o" in "code" flickers once (stutter, then a crimson `#` `%` for two frames), once per visit
  - [x] I.3 Now: by day (Cultivia) / by night (web & AI); the mouse leaves a faint trail (mouse and pen only); a hairline crack spreads from left of centre to both edges as the page bottom comes up
  - [x] Every later chapter is already in the page as a stand-in with its real content (Act II on soil browns; from the Water Table down on the ASCII layer, III.1 onward black until their scenes exist); the Water Table runs in `index.html`
  - [x] Previews: `p1-1-act1-phone.mp4` (18.5 s, phone), `p1-1-act1-desktop.mp4` (12 s, desktop, cursor trail)

- [x] **P1.2 · Depth engine, chapter registry, HUD** (5 Dec) · `js/registry.js`, `js/depth.js`, `js/hud.js`; `js/ascii/chapters.js` now driven by the depth engine
  - [x] Registry: all 23 chapters in scroll order, each with its depth range (0 m → -40 m in Act II, -2 km at the end of Act III, -35 km Act IV, -5,000 km after the Mantle, -6,371 km early in VI.1); titles from the language files
  - [x] Depth engine: one state per scroll frame (`depth` 0–1, chapter, progress inside it, metres); "fast" when scrolling > 4 px/ms, jumping, or skipping chapters
  - [x] From Act II the plain bar turns into the HUD: "Zefan" gives way to the chapter marker (`II.4 · Little Tiam · 2024–25`), the depth gauge appears top right (`-16 m`, `-2.4 km`, `-6,371 km`; `-6.371 km` in ID)
  - [x] Minimap on the right edge: one tick per chapter, gaps between acts, longer ticks for passed chapters, longest for "you are here"; tap opens the list with names, tap a name to go there (Esc / tapping outside closes)
  - [x] "Skip to contact" (always in the bar) jumps to V.1 Signal; any `[data-jump]` link jumps the same way, skipping reveals on the way
  - [x] In ASCII chapters the HUD is part of the reveal: it leaves with the old UI and comes back first, after the background; the marker changes name while it is hidden
  - [x] Preview: `p1-2-hud-phone.mp4` (27 s, phone: Act I → HUD appears → Act II → Water Table reveal → minimap jump to Signal → minimap jump back to Little Tiam → skip to contact)

- [x] **P1.3 · Resume, EN/ID toggle, sound** (5 Dec) · `js/resume.js`, `js/sound.js`, language toggle in `js/main.js`
  - [x] Resume: the last chapter (from II.1 on) is saved on this device; next visit the plain first page offers "Continue from II.4 · Little Tiam · 2024–25?" with Continue / Start at the top; it closes when the visitor scrolls on their own; the Ascend button forgets it
  - [x] EN/ID: a plain `ID` / `EN` button in the bar; every text swaps in place (HUD, minimap, gauge number format included), half-finished reveals stay as they are; the choice is remembered; the other language is fetched in the background
  - [x] Sound: nothing loads or plays until "Sound on" (in the bar; on phones in the HUD it shrinks to `♪`); the choice is remembered (a remembered "on" waits for the first tap, as browsers require); mute turns the audio off at once
  - [x] `ui_click` on every link and button; `chapter_change` when a chapter starts (as its scene begins to dissolve in, or at once without one), at most one per 0.7 s; **Act I stays silent** (the plain page), it starts at II.1
  - [x] The Eye's five sounds and the closing voice are fetched only once the journey reaches V.2 Mantle (and only with sound on); `sound.enable()` is ready for Phase 4's "first click at the Core"
  - [x] Previews never show the sound button (`html.capture`); the recorder turns the page's logged sounds into the video's audio track at their audio.json gains
  - [x] Fixes: the ASCII still layer and chapter II.6 shared the id `still`, which threw the depth engine off around II.5–II.6 (visible for a moment in the P1.2 video); sections are now looked up inside `main` only and ids are unique. No sideways scroll at 360 px (the crack stops at the edges, the dark pool behind text is clipped)
  - [x] Preview: `p1-3-resume-lang-sound-phone.mp4` (23.5 s, phone, with sound: resume → Continue → ID → scroll Act II → minimap to the Water Table → EN → III.1)

- [x] **T4 · Transition into the Water Table** (5 Dec) · `js/glitch.js`, `js/ascii/engine.js`, `js/ascii/chapters.js`, `js/depth.js`
  - [x] Down: the brown page glitches for 0.75 s (it jolts and skews, colour spikes, torn soil bands, red/cyan split lines, noise blocks; black bands eat it) → cut to black → empty black 0.45 s → abstract numbers (digits 0–9 added to the glyph atlas) → the Water Table dissolves out of them; `chapter_change` plays as the numbers start
  - [x] The numbers are in depth: four layers stream toward the viewer from a drifting vanishing point (parallax between layers); near ones swell into flickering clusters; a faint grain of digits behind
  - [x] Up: the scene sinks back through the numbers to black, then the black breaks apart over the soil (0.48 s)
  - [x] Every ASCII chapter change now goes through the numbers too (scene → numbers → black → numbers → next scene)
  - [x] The Water Table section carries the Act II soil colour, so the whole screen is brown when it glitches; fast scrolls and reduced motion skip the glitch; jumps (journey map, skip, resume) dip to black and back (a curtain), then the reveal plays where they land
  - [x] Fix: scroll speed is now measured once per frame (it was measured in the scroll event, whose times can bunch up; under the recorder's fake clock a normal scroll read as "fast" and skipped reveals)
  - [x] Preview: `t4-water-table-transition-phone.mp4` (12 s, phone, with sound: II.8 → glitch → black → numbers → Water Table → back up to II.8)

- [x] **T5 · Text animation by depth** (Zefan, 5 Dec: "text animasi, minimalis → maksimalis sesuai tema; dari tengah ke titik terendah pakai GSAP"; "jangan pakai yang sudah ada, buat baru") · `js/type/` (`index.js`, `split.js`, `shallow.js`, `deep.js`), `vendor/gsap/gsap.min.js`, hooks in `js/ascii/chapters.js` and `js/main.js`
  - [x] All effects are new and our own (no stock presets or ready-made text plugins); our own splitter (`<tx-w>` words, `<tx-c>` letters, `<tx-i>` masks: own tag names so page rules for `span` never catch them); our own glyph decoder
  - [x] The ladder, one effect per act, heavier with depth: I Surface **ink** (lines settle out of a soft blur, basic on purpose) · II Soil **sediment** (title words drop in crooked and settle like clods, the meta line packs together, the rest comes in layer by layer) · III Bedrock **bits** (letters flip up out of the rock as 0/1 tiles and land as letters, lines rise out of their slots) · IV Deep **shaft** (the text block lies flat in the depth and swings up to face you, letters rise out of the dark through the ASCII ramp ` .:-=+*#%@`, rows hinge up) · V Abyss **signal** (tuning in: letters jitter and skew in steps, red/blue ghosts split and rejoin, rows wipe in while their text decodes) · VI Core **gravity well** (letters pulled in from everywhere in 3D, spinning and blurred, collapse into the name, a shockwave from the centre, then a slow heartbeat)
  - [x] Acts I–II run on plain JS (rAF); from the middle down on **GSAP 3.15.1** (core only, vendored, about 73 KB), fetched on the way down (from II.6 on), so the shallow acts never load it
  - [x] Shallow chapters play when their copy is on screen and reset once the chapter has left, so they play again on the way back; deep chapters play as their text comes in after the background (js/ascii/chapters.js) and end when it goes
  - [x] Screen readers get the whole text (aria-label) while it is split; EN/ID mid-animation ends the animation with the new text shown; reduced motion: no movement above the middle, a plain fade below; fast skips show the text at once
  - [x] Preview: `t5-type-by-depth.mp4` (30 s, phone, with sound: I.1 → I.2 → II.1/II.2 → jump III.1 → IV.1 → V.1 → VI.1; the jumps go through the journey-map path, so each one clicks)
  - [x] **Revision, IV–VI in 3D** (Zefan, 5 Dec: "IV deep – VI core masih kurang, jangan malas"; "maksud gw animasi textnya, jika gsap kurang, gunakan three js") · `js/type/glyphs3d.js`, `vendor/three/` (0.187.0)
    - [x] The deep titles are now particle text on Three.js: the title is drawn to a canvas at its page position, sampled into points (fewer on phones), and each act has its own vertex shader; GSAP tweens the uniforms; the camera is set so z = 0 matches page pixels, so the particles land exactly on the DOM title, which then takes over (real text stays)
    - [x] IV shaft: a tunnel of ASCII-cell rings rushes past; the title's cells climb the shaft with two motion-trail echoes, gather, swing up and land with a jolt; the walls fade; the headlamp sweep and hinged rows stay
    - [x] V signal: an RGB carrier line, static that tunes into a wave, torn bands snapping into the letters, the red/blue split closing; rows typed behind a cursor; idle tears
    - [x] VI core: a tilted accretion disk of glyph dust spirals in, the name's points fall in on spirals, a white flash and a double shockwave ring, letters knocked out and back, the line thrown out of the core, then a heartbeat inside a faint halo
    - [x] Three.js is fetched from the Water Table on (with GSAP), only when the act needs it; the text waits hidden until both are there; one renderer per title, disposed (context released) when the chapter ends; no WebGL or reduced motion → the plain decode / fade
    - [x] Note: Three ships as the unminified module build (minifying it in this sandbox was not allowed); it is lazy, so the top of the site never loads it
    - [x] Preview: `t5-type-by-depth-v2.mp4` (30 s, phone, with sound: I.1 → I.2 → II.2 → III.1 → IV.1 → V.1 → VI.1)
  - [x] **Revision 2** (Zefan, 5 Dec: "text transisi dari vertical ke normalnya kasar banget"; "nick di core ganti JIZE ZONE"; "particle nya burem, ga jelas")
    - [x] IV: the block swings up in one long smooth move (power3.inOut, no snap, smaller jolt); the cells crossfade straight into the page title (no second decode over them, so nothing doubles); the rows tilt up softly from a shallow angle (−38°, no push into depth, no overshoot) and settle slowly
    - [x] VI: the name at the Core is now **JIZE ZONE** (EN/ID); its particles land as crisp square cells on a grid (no soft dots, no jitter, about 2.5× more of them) a good half second before the collapse, so the name reads clearly as a mosaic; the disk's dust keeps off the letters as they form; the points go out under the flash and the page name carries on, so there is no blurred double; the halo orbits outside the name, never across it
    - [x] Preview: `t5-type-by-depth-v3.mp4` (40 s at Zefan's ask, so VI is not cut: I.1 → I.2 → II.2 → III.1 → IV.1 → V.1 → VI.1 with the heartbeat)
  - [x] **Revision 3, the closing line** (Zefan, 5 Dec: "animasi text 'you think it's basic' kurang serem")
    - [x] After the name lands, a silence (~1 s); then the line is whispered out of the dark word by word at an uneven pace (each word comes up dark red and blurred, then clears; a long pause after the full stop)
    - [x] The longest pause, then the last word "basic?" cuts in hard: red, bold, big on its own line, an RGB jolt and a screen jerk
    - [x] It never keeps still again: its letters shiver in small stepped jumps, red ink swells under some letters and drips off, and every few seconds the whole line flickers out like a failing light, one letter showing a wrong glyph for an instant and a red afterimage drifting off
    - [x] No new sound (sound stays sparse); all of it ends and is removed when the chapter goes; reduced motion: the plain fade
    - [x] Preview: `t5-core-line.mp4` (24 s, phone, with sound: V.1 → VI.1, the name, the whispered line, "basic?", drips and flickers)
  - [x] **Closing voice added** (Zefan, 6 Dec: "tambahin vo nya") · `voice/closing.mp3` is cued from the text (`createType({ cue })` → `sound.play('closing')`), as the line starts
    - [x] The words are written in time with the voice: their onsets were read off the file's loudness envelope (You 0 · scrolled .65 · this 1.25 · deep 1.7 · [the voice's own pause] · Still 4.05 · think 4.55 · it's 4.95 · basic? 5.15 s, `VO` in `js/type/deep.js`), so "basic?" cuts in as it is said
    - [x] Only with sound on (as every sound); if the file is not loaded yet (a jump straight to the Core), the voice starts as soon as it is, from where it should be by then (skipped if more than 1.2 s late); the text keeps the same timing either way
    - [x] Preview: `t5-core-vo.mp4` (24 s, phone, with sound: V.1 → VI.1, the closing line with its voice)

- [x] **P2.1 · II.1 The Crack** (5 Dec) · `js/crack.js`, `#crack` in `index.html` / `css/site.css` · the transition into Act II (PRD §6d)
  - [x] The white page carries on as a sheet of paper (a tall section with a sticky stage, 260svh); the I.3 hairline runs down into it
  - [x] The paper is a jittered mesh of ~150 shards; jagged cracks open ahead of each shard, nearest the crack's origin first (not every seam shows, so pieces read as bigger fragments)
  - [x] Shards come loose one after another and drop toward you: they grow, drift outward, spin and turn over (the back of the paper is greyer), with a shadow on the soil
  - [x] Behind them, the soil, painted once per size: strata, grains, pebbles, fine roots hanging from just under the surface; then "Below the surface" comes up
  - [x] Driven by scroll, so scrolling back up puts the paper back together; reduced motion: shards fade instead of falling; only draws while on screen
  - [x] Recorder: 9:16 by default, 15–30 s warning, compressed (Zefan's new preview rule)
  - [x] Preview: `p2-1-the-crack.mp4` (21 s, 9:16, with sound: I.3 → the page cracks and falls → soil + text → back up (the paper reassembles) → down to II.2)

- [x] **P2.2 · II.2 Burjo 2021** (5 Dec) · `js/burjo.js`, `#burjo` in `index.html` / `css/site.css` · content `burjo.morning/night/switch` in EN/ID
  - [x] A scene cut into the soil (a jagged pocket): sky, city with lit windows, power lines and a street lamp, the street, the warung (cream wall, sachet shelves, menu board, clock, green BURJO sign "WARUNG MAKAN · BUKA 24 JAM", zinc awning, snack strips, green tiled counter, glass case, kettle with steam), a table and red/blue stools
  - [x] Night (default): dark, warm bulb glow that flickers, steam over the bowls, a moth, clock at 23.40; Morning: blue sky and sun, the clock at 07.00, the table holds a phone showing the class grid and a book (night shifts, online school in the morning)
  - [x] Toggle ☀ Morning / ☾ Night in the copy (`aria-pressed`, keyboard); the switch fades over ~0.7 s
  - [x] Layers move at different speeds with scroll (parallax); the text comes up after the scene; only animates while on screen
  - [x] Reusable Act II scene pattern: `.scene` (200svh) > sticky `.scene-stage` with a canvas and a copy band at the bottom (a left column on wide screens)
  - [x] Fix: the closed journey map's hidden labels still took width, so it caught taps across ~250 px on the right of the screen (the Night button was untappable on phones); labels now take no space until the map opens
  - [x] Fix: recorder section offsets like `burjo-300` parsed wrong
  - [x] Preview: `p2-2-burjo.mp4` (22 s, 9:16, with sound: II.1 → Burjo at night → Morning → Night → scroll on → into II.3)

- [x] **P2.3 · II.3 J&T 2024, the parcel-sorting mini-game** (5 Dec) · `js/jnt.js`, `js/pocket.js`, `#jnt` in `index.html` / `css/site.css` · content `jnt.game/hint/parcel/bin/score` in EN/ID
  - [x] A sorting hall in a pocket of the soil: corrugated wall, steel columns with hazard bands, racks of parcels, fluorescent tubes (one flickers), concrete floor with a lane line; parallax with scroll
  - [x] Parcels drop out of a hatch with rubber flaps, slide down a chute onto the belt (moving ribs, rollers, red guard) and pass a scanner arch with a sweeping red line; unsorted ones tip into the return slot at the end
  - [x] Three carts: SLO · Solo (red), KTS · Kartasura (yellow), BYL · Boyolali (blue); each parcel's label shows its code and colour. Right cart: green flash, the parcel drops in and stacks in the cart; wrong cart: red shake, the parcel goes back on the belt
  - [x] Drag (mouse, pen, touch: parcels take the touch, so dragging never scrolls the page; a swipe anywhere else still does), tap a parcel then a cart, or keyboard (Enter on a parcel, Enter on a cart, Esc lets go)
  - [x] Score `sorted 6 · wrong 1` appears only after the first try; hint under the carts: "Drag each parcel to the cart with its code. Or just scroll on." Nothing waits for the game (skippable by scrolling)
  - [x] Reduced motion: the belt stands still, three parcels wait on it, a sorted one is replaced in place. Only runs while on screen
  - [x] Section 240svh (more pinned time to play than the 200svh scenes); the shared soil-pocket outline moved to `js/pocket.js` (Burjo uses it too, same outline)
  - [x] Recorder: new `drag` action (`{"t0","t1","drag":"<sel>","to":"<sel with {dest}>"}`) so previews can play the game
  - [x] Checked: tap-then-cart on a touch phone, keyboard, reduced motion, EN/ID swap (hint, score, aria labels), no sideways scroll at 360 px, no console errors
  - [x] Preview: `p2-3-jnt.mp4` (22 s, 9:16, with sound: Burjo → J&T → six right sorts and one wrong drop that bounces back → scroll on into II.4)

- [x] **P2.4 · II.4 Little Tiam, the ladder** (5 Dec) · `js/tiam.js`, `#little-tiam` in `index.html` / `css/site.css`
  - [x] A three-storey cutaway of the restaurant in a cave in the soil (roof with red lanterns), a ladder up its left side; a small crew figure climbs it as you scroll down (the site descends, the career climbs). One floor per role, held for a third of the pinned scroll (section 320svh), the climb at the start of the next third
  - [x] Floors light up as the figure arrives: 1 Waiter (dining room, marble tables, ceiling fan, iced tea; the figure holds a tray), 2 Barista (coffee counter; a long-spout kettle pours a pulled-coffee stream and the glass fills with scroll, then steams; the figure holds a cup), 3 Kitchen (hood, ladles, a wok tossing over blue/orange flame, stock pot; chef's cap and ladle)
  - [x] Kopitiam green-and-white tiles; each floor's sign takes the role's name from the copy list (follows EN/ID); the current role is marked in the list
  - [x] Phones: the copy band stays short while climbing; the paragraph and tags open at the top rung and the camera keeps the floor above the band. Wide: copy column on the left, everything open
  - [x] **Vice captain removed** (Zefan, 5 Dec: "vice kapten, ilangin aja"): no 4th floor; copy now "Three roles in under a year" / "Tiga peran dalam kurang dari setahun", text ends at the kitchen, the "Division coordination" tag dropped; PRD §5 row updated
  - [x] Reduced motion: no fan, flicker, toss or splash; climb and fill still follow the scroll
  - [x] Preview: `p2-4-tiam.mp4` (22.5 s, 9:16, with sound: J&T → waiter → climb → barista pour fills → climb → kitchen, copy opens → into II.5)
  - [x] Revision (Zefan: "transisi barista ke kitchen nya kasar"): the copy band opened mid-climb in one step and the camera jumped with it. Now the paragraph and tags open only after the figure arrives on the top rung, eased over 0.6 s (driven by `js/tiam.js`, not a CSS transition), the camera glides after the band, each climb takes half of its share of scroll (was 35 %) and the figure and camera follow more softly
  - [x] Preview: `p2-4-tiam-v2.mp4` (22.5 s, 9:16, with sound, same path)

- [x] **P2.5 · II.5 Cultivia · Garden** (5 Dec) · `js/garden.js`, `#garden` in `index.html` / `css/site.css` · content `garden.hint/leaves` in EN/ID
  - [x] One role, three duties, one beat each over the pinned scroll (section 320svh); the current duty is marked in the copy, phones show only that one (the band stays short)
  - [x] 1 Farmer: raised beds on black mulch in three rows (depth), plants sprout, grow leaf pairs and flower with scroll; the cutaway below ground shows their roots growing; sky, sun, drifting clouds, two hill layers with parallax
  - [x] 2 Plant census & parameters, the measuring game: point at a plant or tap it and a yellow tape rises beside it with a tag `B-02 · 68 cm · 10 leaves` (code, height, leaves; follows EN/ID). Left alone, the tape measures plant after plant by itself. Hint under the ground line: "Point at or tap a plant to measure it"
  - [x] 3 Livestock: the view pans to the pen (phones): a cow that ambles, stops to graze and swishes its tail, a hen with three chicks following her (the breeding), two more hens pecking, a coop, hay, a trough
  - [x] Phones crop most of the sky so the garden fills the space; wide screens show the whole world right of the copy column
  - [x] Reduced motion: no sway, drifting or wandering; growth, pan and measuring still work
  - [x] Plant codes and measurements are part of the toy (made up), not Cultivia data
  - [x] Preview: `p2-5-garden.mp4` (23 s, 9:16, with sound: II.4 → plants grow → the tape measures by itself → a pointer sweeps across the plants → pan to the pen → into II.6)

- [x] **P2.6 · II.6 Cultivia · The Still** (5 Dec) · `js/still.js`, `#still` in `index.html` / `css/site.css` · content `still.parts` in EN/ID
  - [x] Steam distillation as a cutaway in a workshop in the soil (woven-bamboo wall, plank floor, firewood), run by scroll over a 300svh pin; scrolling up runs it back
  - [x] Order: leaves from the garden fall into the still (lid lifted) → fire lit in the brick furnace → water boils (bubbles, gauge needle rises, wisp from the valve) → steam rises through the leaves → a hot pulse runs along the gooseneck → condenser coil hot orange at the top, cooled blue at the bottom, cold water in at the bottom, warm out at the top → separator: water below, oil floating on top → oil drips from the side tap into an amber bottle, one drop each time the scroll adds one (36 in all)
  - [x] Each part is named as it starts working: Still / Condenser / Separator / Essential oil (ID: Ketel suling / Kondensor / Separator / Minyak atsiri)
  - [x] Reduced motion: no flicker, bubbles or travelling pulses; every stage still follows the scroll
  - [x] Preview: `p2-6-still.mp4` (21 s, 9:16, with sound: II.5 → loading → fire → boil → vapour → condenser → drops fill the bottle → into II.7)

- [x] **P2.7 · II.7 Cultivia · Field Ledger** (5 Dec) · `js/ledger.js`, `#ledger` in `index.html` / `css/site.css` · content `ledger.book` in EN/ID
  - [x] A top-spiral field notebook on a wooden work table in the soil (props drawn around it: pencil, phone, calculator, receipts). Three pages, one per duty, turned by scroll over the spiral (CSS 3D flip about the top edge, the page below shaded as it lifts); scrolling up turns them back
  - [x] Pages: Daily garden notes (documenter; follows the garden-notes case study layout: date, area, photo box, today's activity / target & actual / problems & follow-up), Shopping list (purchasing; item, brand, qty, price, tick boxes), Cash book (finance assistant; date, description, in, out, balance; daily · monthly)
  - [x] Every page is a BLANK template and says so: "Blank template · not a real Cultivia document" (ID: "Template kosong · bukan dokumen asli Cultivia"). No real Cultivia data anywhere
  - [x] Index tabs under the notebook (Progress / Shopping / Cash) jump to that page with a smooth scroll; the current duty is marked in the copy (phones show only that one; the note is hidden on phones)
  - [x] Phones: the notebook sits below the depth gauge and above the copy band; wide screens: right of the copy column
  - [x] Reduced motion: pages snap instead of turning; tabs jump without the smooth scroll
  - [x] Revision (Zefan 5 Dec, "ga pas line"): shopping list and cash book rows are now real grid cells on the same columns as the headers (one shared grid per page), so every ruled line sits under its header (Item / Brand / Qty / Price / ✓; Date / Description / In / Out / Balance)
  - [x] Preview: `p2-7-ledger.mp4` (24 s, 9:16, with sound: II.6 → notebook on the table → pages turn by scroll → tab to Cash → tab back to Progress → into II.8)

- [x] **P2.8 · II.8 Fossils** (5 Dec, "with a 3D touch" as Zefan asked) · `js/fossils.js`, `#fossils` in `index.html` / `css/site.css` · content `fossils.meta/hint/kinds/dig` in EN/ID
  - [x] The rock face at the bottom of the soil: strata (browner on top, greyer below), pebbles, hairline cracks, a field brush on a ledge; three stones in their own sockets, one per school, in the order the layers were laid down: SMK nearest the top (a leaf imprint), SMP (an ammonite), SD deepest and oldest (a trilobite)
  - [x] Each stone starts under a crust of dust. Brushing: mouse, just sweep over it; touch, a sideways scrub (the stones are `touch-action: pan-y`, so a vertical swipe still scrolls). A dashed brush ring shows where it cleans; specks of dust fly off with the stroke; once most of the dust is gone the rest blows away
  - [x] The 3D touch, our own relief lighting (plain 2D canvas, no library, Act II is above the middle): each stone is a height field (nodule dome + the fossil's whorls and ribs, segments and swept-back pleurae, or veins pressed in) turned into normals once; every frame a lamp lights it (it follows the brush, later the tilt), so the ridges catch the light as it moves
  - [x] Cleaned, the stone lifts out of its socket toward you (CSS 3D: translateZ, a growing drop shadow, a small pop) and tilts with the pointer or sways on its own; its specimen tag (kind, school, years) comes up beside it; the list in the copy lights that school (wide screens; on phones the tags carry it and the list stays for screen readers)
  - [x] Nothing waits for the game: scrolling on past the chapter uncovers any stone still buried; keyboard: Enter on a stone uncovers it (each stone is a button with its own label); reduced motion: stones already clean and lifted, nothing sways
  - [x] The Act II title animation (sediment) runs on its copy like the other soil chapters; the section is 240svh so there is time to brush
  - [x] Preview: `p2-8-fossils.mp4` (24 s, 9:16, with sound: II.7 → II.8 → brush the three stones → tilt the ammonite → down into the Water Table through the glitch)

## Next steps
1. **Zefan reviews Phase 1** (P1.1–P1.3 videos, and the Water Table T1–T3). Open questions for him: is a silent Act I right for `chapter_change`? Should the EN/ID and "Skip to contact" links also stay out of preview videos?
2. **Phase 2 is built** (P2.1–P2.8): Zefan reviews Phase 2; see CHECKLIST §3. From Phase 3 on, each act's transition (PRD §6d) is built with that act: real 3D from the middle down.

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
