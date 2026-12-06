# Checklist — Zefan's Portfolio: *The Descent*

Spec: [`PRD.md`](PRD.md) · Handoff: [`HANDOFF.md`](HANDOFF.md)
Status legend: `[x]` done · `[ ]` to do · `[~]` waiting on Zefan
Last updated: 6 Dec 2026 (Phase 2 built; Phase 3 next)

**Progress:** Planning ✅ · Audio ✅ · ASCII engine + Water Table ✅ (pulled forward, 5 Dec) · Phase 1 ✅ built, ✋ Zefan's review · Water Table transition ✅ (T4) · Text by depth ✅ (T5) · Phase 2 ✅ built (II.1 ✅ · II.2 ✅ · II.3 ✅ · II.4 ✅ · II.5 ✅ · II.6 ✅ · II.7 ✅ · II.8 ✅, ✋ Zefan's review) · Phase 3 – 5 ⏳

Per-task log with preview videos: [`HANDOFF.md`](HANDOFF.md#build-checklist-per-task).

## 0. Planning & decisions
- [x] Data gathered from `web-porto` + `content/portfolio.json` (zip in this repo)
- [x] PRD written (v4) and all open questions answered
- [x] Concept: *The Descent*, 6 acts, 21 chapters + 2 interludes, ~10 min
- [x] Language: English first, Bahasa Indonesia toggle
- [x] Hosting: GitHub Pages from `jizeyverse`; domain (.com / .id) later
- [x] Closing line: *"You scrolled this deep… Still think it's basic?"*
- [x] Eye colour: crimson / black / white (+ cyan only in glitch)
- [x] Mini-games: yes · Phones: full experience · Act I: clean & plain
- [x] ASCII backgrounds: Water Table → Core, underground scenes, background first (from black) then UI (PRD §6c, v5)
- [x] Transitions between acts: each act entry has its own, better the deeper it goes; real 3D (engine, objects, UI) from the middle down (PRD §6d, v6)
- [~] ASCII scene list (PRD §6c table): Zefan confirms per phase review

## 1. Audio (ElevenLabs)
- [x] Rounds 1–4 of VO and SFX generated and reviewed (archive artifact: https://claude.ai/artifact/GqwaY88E3EU8cEeVrMCVNK)
- [x] SFX cut to 7 (click, chapter transition, the Eye) plus a new tense Eye ambience
- [x] Zefan picked: VO "R2 Deep Ray 3"; 02: 4, 03: 4, 43: 1 (eye_tension_loop), 44: 1, 45: 4, 46: 4, 47: 3
- [x] Chosen files trimmed, normalised and saved to `assets/audio/` (+ `audio.json` with triggers and gains)
- [x] Round-1 voice takes removed
- [x] PRD §6b updated to the 7-sound list

## 2. Phase 1 — Engine + Act I (Surface)
- [x] File structure: `index.html`, `css/`, `js/`, `assets/`, `content/en.json`, `content/id.json` · P1.1
- [x] Content files (EN + ID) from `portfolio.json`, translated · P1.1
- [x] Scroll → global `depth` (0–1) engine, chapter registry · P1.2
- [x] Depth gauge (0 m → -6,371 km, appears from Act II) · P1.2
- [x] Chapter marker (`II.4 · Little Tiam`) · P1.2
- [x] Journey minimap (click to jump) · P1.2
- [x] Resume prompt ("Continue from …?") via localStorage · P1.3
- [x] Skip-to-contact link · P1.2
- [x] EN/ID toggle (remembered) · P1.3
- [x] Sound system (reads `assets/audio/audio.json`) · P1.3
  - [x] Nothing plays until the visitor taps "Sound on" (or the first click at the Core: `sound.enable()`, wired in Phase 4)
  - [x] Mute button always visible, choice remembered (localStorage); hidden only in preview videos
  - [x] `ui_click` on interactive elements · `chapter_change` when a chapter starts (silent inside Act I)
  - [x] Eye sounds + VO lazy-loaded only when nearing Act VI (from V.2 Mantle)
- [x] I.1 Hello · I.2 About (one letter flickers) · I.3 Now (cursor trail, hairline crack), visual only, no extra sounds · P1.1
- [~] Zefan review ✋

## 3. Phase 2 — Act II (Soil)
- [x] II.1 The Crack (page tears, fall into soil) · the transition into Act II (PRD §6d) · P2.1
- [x] II.2 Burjo 2021 (night stall, day/night toggle) · P2.2
- [x] II.3 J&T 2024 (package-sorting mini-game, skippable) · P2.3
- [x] II.4 Little Tiam (scroll ladder, coffee pour; 3 roles, vice captain removed) · P2.4
- [x] II.5 Cultivia · Garden (growing plants, measure mini-game, animals) · P2.5
- [x] II.6 Cultivia · The Still (distillation, oil drips) · P2.6
- [x] II.7 Cultivia · Field Ledger (flip notebook; blank template, no real data) · P2.7
- [x] II.8 Fossils (SD/SMP/SMK, brush to reveal; stones lift out in 3D, relief lighting) · P2.8
- [ ] **ASCII background engine** (shared with the Eye later; plain WebGL2, no Three.js)
  - [x] Full-screen canvas behind everything; layers: ASCII bg (z 0) → 3D / sections (z 1) → UI, HUD (z 3) · T3
  - [x] Procedural scene shader → low-res buffer → coloured glyph grid (glyph atlas, glyph picked by what it draws) · T1
  - [x] Dense like Zefan's references: 3.5–4.5 px cells, height 1.3 × width, no row gaps · T1
  - [x] Reveal: black → random sparse → dense → full colour (~1.5 s); dissolve out; cancel/reverse mid-way · T1
  - [x] `chapter_change` plays as the reveal starts (`onStart` → sound, P1.3)
  - [x] UI reveal after the background, staggered (130 ms); exit in reverse (UI out, then bg to black) · T3
  - [x] Never blocks reading: text visible within ~2 s; fast scroll skips the reveal; scroll up replays in reverse · T3
  - [x] Text readability: dark pool behind text blocks (`.ascii-text`) · T3
  - [x] Stats line at the bottom (`water table · drips · ripples · flow · -40 m · fps`) · T2
  - [x] Performance: one scene renders at a time, the loop stops when nothing shows (and in hidden tabs), resolution drops after 2 slow seconds · T1
  - [x] Reduced motion → still frame + short fades · T1
  - [x] No WebGL → pre-rendered still · T2/T3
- [x] Interlude · Water Table scene: underground river of light, flows sideways, blue/teal, drips + ripples · T2
- [x] Interlude · Water Table on scroll: reveal, UI after background (in `index.html` since P1.1, driven by the depth engine since P1.2) · T3
- [x] Transition into the Water Table: brown page glitches → empty black → abstract numbers in depth → scene; reverse going up (PRD §6d) · T4
- [x] Text animation by depth: ink (I) → sediment (II) → bits (III) → shaft (IV) → signal (V) → gravity well (VI); GSAP from the middle down; all effects our own (PRD §6e) · T5
- [x] Text by depth, revision: IV–VI titles as Three.js 3D particle text (shaft tunnel, signal carrier, accretion disk) · T5
- [ ] Zefan review ✋

## 4. Phase 3 — Acts III–IV (Bedrock, Deep)
- [x] Vendor pinned Three.js into repo (0.187.0, pulled forward for the T5 revision; the ASCII engine doesn't need it)
- [ ] ASCII engine 3D mode: a camera (position, direction) and layers at true depths, for parallax and perspective shifts (PRD §6d)
- [ ] UI in 3D from Act III: pieces come in from depth on CSS 3D planes, tilt with the camera
- [ ] Transition into Act III: camera push through the numbers into multi-layer parallax rock
- [ ] Transition into Act IV: perspective shift, the view tilts down into the shaft, deep parallax
- [ ] III.1 The Seed (first 3D, pixel leaves, HTML typing) · ASCII bg: cracked rock face, light seeping
- [ ] III.2 Crystals (skill crystals, size = honest level) · ASCII bg: crystal cave, glints
- [ ] III.3 Roots (work skills → coding skills) · ASCII bg: glowing hanging roots, pulses
- [ ] IV.1 The Shaft (3D descent, project cards) · ASCII bg: mine shaft, swinging lamp
- [ ] IV.2 Sealed Chambers (data-driven, empty stays sealed) · ASCII bg: sealed vault seams, crimson veins
- [ ] IV.3 Method · ASCII bg leaks forward over the 3D scene edges
- [ ] Zefan review ✋

## 5. Phase 4 — Acts V–VI (Abyss, Core)
- [ ] Interlude · Pressure · background characters pile up denser and darker · the transition into Act V: dolly zoom, layers squeeze along depth and collapse to a point (PRD §6d)
- [ ] Transition into Act VI: free fall through many parallax layers of ASCII magma, the Eye rises out of the depth
- [ ] V.1 Signal (3D ASCII contact links) · ASCII bg: near-black cavern, static, sonar rings
- [ ] V.2 Mantle (free fall, gauge spins) · ASCII bg: magma rivers, rising embers
- [ ] VI.1 **The Eye** — WebGL eye → ASCII shader, crimson 3-tone
  - [ ] Sclera + veins, radial iris, pupil + highlight, lids, ASCII skin (= the Core's ASCII background, darkest + densest)
  - [ ] "JIZE ZONE" + closing line in ASCII, typed in sync with VO (the line already appears in sync with the VO, T5; still to do: in ASCII, with the eye)
  - [ ] Wake on scroll (lids open, focus)
  - [ ] Follow cursor / touch (+ tilt if allowed)
  - [ ] Idle blinks + saccades
  - [ ] Click → OVERDRIVE (RGB split, scramble, pupil snap, shake)
  - [ ] Sounds: `eye_tension_loop` fades in at the Core and out on Ascend; `eye_open` on wake, `blink`, `pupil_snap`, `overdrive`
  - [ ] Closing VO (`voice/closing.mp3`) plays once when the eye is fully open
  - [ ] Terminal HUD (`[ENGINE]`, `[MOUSE] yaw pitch pupil`, `[OVERDRIVE]`)
  - [ ] Adaptive resolution, 60 fps desktop
- [ ] VI.2 Ascend (rewind to surface; every ASCII scene flashes past upward, ends on the white page)
- [ ] Zefan review ✋

## 6. Phase 5 — Finishing
- [ ] Background music
- [ ] Manual theme toggle
- [ ] GitHub link (when tidy)
- [ ] New projects & certificates (Zefan sends)
- [ ] CV (when ready to publish)
- [ ] WebGL-off fallback, `prefers-reduced-motion` pass
- [ ] Performance pass (mobile), Lighthouse
- [ ] SEO meta, OG image, favicon
- [ ] GitHub Pages deploy + custom domain

## 7. Acceptance (from PRD §10)
- [ ] All 21 chapters + 2 interludes present, real data only
- [ ] Act I honestly looks basic; Act VI does not
- [ ] Water Table → Core: ASCII background first (from black), then UI; none above the Water Table
- [ ] Full scroll ≈ 10 minutes; minimap, resume, skip work
- [ ] Eye: follow, blink, wake, overdrive, name, VO + mute
- [ ] Only the 7 sounds + VO exist; nothing plays before "Sound on"
- [ ] 60 fps desktop eye; playable on mid-range phone
- [ ] No horizontal scroll at 360px; no console errors; EN/ID switches all copy
