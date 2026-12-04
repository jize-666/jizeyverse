# Checklist — Zefan's Portfolio: *The Descent*

Spec: [`PRD.md`](PRD.md) · Handoff: [`HANDOFF.md`](HANDOFF.md)
Status legend: `[x]` done · `[ ]` to do · `[~]` waiting on Zefan

## 0. Planning & decisions
- [x] Data gathered from `web-porto` + `content/portfolio.json` (zip in this repo)
- [x] PRD written (v4) and all open questions answered
- [x] Concept: *The Descent*, 6 acts, 21 chapters + 2 interludes, ~10 min
- [x] Language: English first, Bahasa Indonesia toggle
- [x] Hosting: GitHub Pages from `jizeyverse`; domain (.com / .id) later
- [x] Closing line: *"You scrolled this deep… Still think it's basic?"*
- [x] Eye colour: crimson / black / white (+ cyan only in glitch)
- [x] Mini-games: yes · Phones: full experience · Act I: clean & plain

## 1. Audio (ElevenLabs)
- [x] Round 1 (4 VO takes, 49 SFX × 4) generated; rejected: VO had a tempo spike, revise all
- [x] Round 2: VO regenerated (deep, slow, sharp from the start, even tempo), 2 voices × 4 options
- [x] Round 2: 49 SFX × 4 options regenerated (#43 `core_drone_loop` has 3)
- [x] Picker artifact with labelled options per SFX and VO (https://claude.ai/artifact/1nqswWJfeW144RiAZvjUK8)
- [~] Zefan picks the VO (A1–A4 / B1–B4)
- [~] Zefan picks one option per SFX (unlisted = option 1, `x` = regenerate)
- [ ] Re-generate any SFX Zefan rejects
- [ ] Download chosen SFX → `assets/audio/sfx/<key>.mp3`
- [ ] Trim / normalise loudness; make loops seamless; compress (mp3 ~96–128 kbps)
- [ ] Remove round-1 voice takes once VO is chosen

## 2. Phase 1 — Engine + Act I (Surface)
- [ ] File structure: `index.html`, `css/`, `js/`, `assets/`, `content/en.json`, `content/id.json`
- [ ] Content files (EN + ID) from `portfolio.json`, translated
- [ ] Scroll → global `depth` (0–1) engine, chapter registry
- [ ] Depth gauge (0 m → -6,371 km, appears from Act II)
- [ ] Chapter marker (`II.4 · Little Tiam`)
- [ ] Journey minimap (click to jump)
- [ ] Resume prompt ("Continue from …?") via localStorage
- [ ] Skip-to-contact link
- [ ] EN/ID toggle (remembered)
- [ ] Sound system: "Sound on" prompt, mute button, per-act lazy load, loop crossfade by depth
- [ ] I.1 Hello · I.2 About (one letter flickers) · I.3 Now (cursor trail, hairline crack)
- [ ] Zefan review ✋

## 3. Phase 2 — Act II (Soil)
- [ ] II.1 The Crack (page tears, fall into soil)
- [ ] II.2 Burjo 2021 (night stall, day/night toggle)
- [ ] II.3 J&T 2024 (package-sorting mini-game, skippable)
- [ ] II.4 Little Tiam (scroll ladder, coffee pour)
- [ ] II.5 Cultivia · Garden (growing plants, measure mini-game, animals)
- [ ] II.6 Cultivia · The Still (distillation, oil drips)
- [ ] II.7 Cultivia · Field Ledger (flip notebook; blank template, no real data)
- [ ] II.8 Fossils (SD/SMP/SMK, brush to reveal)
- [ ] Interlude · Water Table
- [ ] Zefan review ✋

## 4. Phase 3 — Acts III–IV (Bedrock, Deep)
- [ ] Vendor pinned Three.js into repo
- [ ] III.1 The Seed (first 3D, pixel leaves, HTML typing)
- [ ] III.2 Crystals (skill crystals, size = honest level)
- [ ] III.3 Roots (work skills → coding skills)
- [ ] IV.1 The Shaft (3D descent, project cards)
- [ ] IV.2 Sealed Chambers (data-driven, empty stays sealed)
- [ ] IV.3 Method (ASCII starts leaking)
- [ ] Zefan review ✋

## 5. Phase 4 — Acts V–VI (Abyss, Core)
- [ ] Interlude · Pressure
- [ ] V.1 Signal (3D ASCII contact links)
- [ ] V.2 Mantle (free fall, gauge spins)
- [ ] VI.1 **The Eye** — WebGL eye → ASCII shader, crimson 3-tone
  - [ ] Sclera + veins, radial iris, pupil + highlight, lids, ASCII skin
  - [ ] "ZEFAN" + closing line in ASCII, typed in sync with VO
  - [ ] Wake on scroll (lids open, focus)
  - [ ] Follow cursor / touch (+ tilt if allowed)
  - [ ] Idle blinks + saccades
  - [ ] Click → OVERDRIVE (RGB split, scramble, pupil snap, shake)
  - [ ] Terminal HUD (`[ENGINE]`, `[MOUSE] yaw pitch pupil`, `[OVERDRIVE]`)
  - [ ] Adaptive resolution, 60 fps desktop
- [ ] VI.2 Ascend (rewind to surface)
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
- [ ] Full scroll ≈ 10 minutes; minimap, resume, skip work
- [ ] Eye: follow, blink, wake, overdrive, name, VO + mute
- [ ] 60 fps desktop eye; playable on mid-range phone
- [ ] No horizontal scroll at 360px; no console errors; EN/ID switches all copy
