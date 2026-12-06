# PRD — Zefan's Portfolio: *The Descent*

Status: **v6 · transitions between acts (§6d)** · 5 Dec 2026 (v5 added the ASCII backgrounds, §6c)
Owner: Zefan (Zefanya Abrar Aditya Putra)

## 1. Summary
A new single-page portfolio, built from scratch. The old repos (`web-porto`, the zip in `jizeyverse`) are **data sources only**, not design or code references.

The site is built as a **descent**. The first screen looks like a plain beginner portfolio. Every scroll goes one layer deeper: texture, then motion, then 3D, then full interactive scenes. From the middle of the journey (the Water Table) down, every scene sits on a **living ASCII background** that appears first, before any text (§6c). At the very bottom, the deepest point, a **3D ASCII eye** stares back at the visitor.

> Target reaction: from *"basic portfolio, must be a beginner"* to *"okay… this guy is a master being humble."*

## 2. Goals
1. **Subvert expectations:** a deliberately plain start, with skill revealed gradually by scrolling.
2. Tell the real story: from fieldwork (garden, F&B, logistics) to the digital world (learning web & AI since Feb 2026).
3. Make the final section (the Core) the most memorable thing on the site.
4. Make it easy to reach Zefan (WhatsApp, email, TikTok).

**Not in v1:** blog, CMS, backend, AI chatbot, visitor wall, background music, manual theme toggle (music and theme are for the finishing phase).

## 3. Audience
Potential clients and collaborators, recruiters, and the dev/creative community. Recruiters in a hurry get a small "skip to contact" link at the top.

## 4. Language
- **English** by default, **Bahasa Indonesia** as the second option (EN/ID toggle in the nav, choice remembered on the device).
- All copy is stored in one data file per language.

## 5. The Descent: a long journey (6 acts, 21 chapters + 2 interludes)
The site is **not a page, it's a trip**: about **55–65 screens of scroll, ~10 minutes** for someone who explores. Each chapter is its own scene with its own visual idea; the visual level climbs act by act. The story runs on two axes at once:
- **Depth:** from the surface down to the Earth's core.
- **Time:** from 2012 (school) to 2021 (first job) to 2026 (first line of code) to now.

**Always on screen (it appears gradually):**
- **Depth gauge:** starts at `0 m` and shows up from Act II, counting down to `-6,371 km` at the Core. It speeds up in the abyss.
- **Chapter marker:** a small `II.4 · Little Tiam` that changes per chapter.
- **Journey map:** a tiny vertical minimap of all chapters. Click a chapter to jump there.
- **Resume:** remembers the last chapter on this device ("Continue from II.4?").
- **Skip to contact:** a small link for recruiters in a hurry.

### Act I · Surface (`0 m`), looks basic
| # | Chapter | Content | Visual |
|---|---|---|---|
| I.1 | Hello | Name, one-line role, photo, two plain links | White page, default-looking fonts. Honestly basic. |
| I.2 | About | Bio: "my journey didn't start with code" | Still plain. One letter flickers once. |
| I.3 | Now | What I'm doing in 2026: Cultivia by day, web & AI by night | Plain list. The cursor leaves a faint trail; a hairline crack appears at the page bottom. |

### Act II · Soil (`-1 m` → `-40 m`), my working life: each job is one stratum and one scene
| # | Chapter | Content | Visual / interaction |
|---|---|---|---|
| II.1 | The Crack | Transition: the page **breaks** and we fall into the soil | The white page tears; paper fragments fall away and reveal earth. |
| II.2 | Burjo · 2021 | Night-shift waiter during the pandemic, online school in the morning | Illustrated night warung, warm lamp, 2D parallax; a **day/night toggle** shows school by day and the shift by night. |
| II.3 | J&T · 2024 | Freelance package sorting during school holidays | **Mini-game:** packages slide down a conveyor and the visitor drags them into the right bin. Score is optional and can be skipped. |
| II.4 | Little Tiam · 2024–25 | Waiter → barista → kitchen in under a year (vice captain left out, Zefan 5 Dec) | A **ladder** you climb by scrolling, one rung per role; a coffee pour animation at the barista step. |
| II.5 | Cultivia · Garden · 2025–now | Farmer, plant census & parameters, livestock | A **garden that grows** as you scroll; measure a plant with the cursor; poultry and a cow wander in the back. |
| II.6 | Cultivia · The Still | Distillation operator: garden material → essential oil | An animated **distillation still**: steam rises, the condenser cools, and oil drips drop by drop with scroll. |
| II.7 | Cultivia · Field Ledger | Documenter, purchasing, cash records; the garden-notes case study lives here | An **interactive field notebook**: flip pages for daily progress, shopping list, and cash book (blank template, never real Cultivia data). |
| II.8 | Fossils | Education: SD 2012–18, SMP 2018–21, SMK 2021–24 (Kartasura) | Three fossils in the rock, in layer order (SMK a leaf, SMP an ammonite, SD a trilobite, deepest), revealed by brushing with the cursor (a sideways scrub on touch); a cleaned stone lifts out in 3D (relief lighting, tilt) and shows its specimen tag. |

### Interlude · Water Table
No text. **The first ASCII background** (§6c): the brown page **glitches** and breaks into black, the empty black holds for a moment, abstract numbers stream up out of the depth, and they turn into an underground river of light, drawn in coloured characters and flowing sideways (§6d). A breath between the story of work and the story of code.

### Act III · Bedrock (`-40 m` → `-2 km`), the turn to digital
| # | Chapter | Content | Visual / interaction |
|---|---|---|---|
| III.1 | The Seed · Feb 2026 | The moment I started learning web & AI | A seed falls into rock; the **first 3D scene** wakes up. A line of HTML types itself and the seed sprouts **pixel leaves**. |
| III.2 | Crystals | Skills: HTML, CSS, JS, Three.js, Python, AI tools | **3D crystals** in the rock, one per skill. Size is honest: small = Basic. Hover to rotate; click to read. |
| III.3 | Roots | Work skills: documentation, service, teamwork, cash records, garden ops | Glowing **roots** connect each work skill to the coding crystals it feeds (for example documentation → clean code notes). |

### Act IV · Deep (`-2 km` → `-35 km`), the work
| # | Chapter | Content | Visual / interaction |
|---|---|---|---|
| IV.1 | The Shaft | Projects: this portfolio (the garden-notes case study links back to II.7) | The camera **descends a 3D mine shaft**; project cards hang in space and open into detail panels. |
| IV.2 | Sealed Chambers | Upcoming projects and certificates (Zefan adds more later) | Locked 3D chambers that open as new items are added to the data file. No fake content: an empty chamber just stays sealed. |
| IV.3 | Method | How I work: field habits applied to code (document everything, honest numbers, team first) | The ASCII background **leaks forward**: characters spill over the edges of the 3D scene, which ends up half 3D, half characters. |

### Interlude · Pressure
No text. The page **compresses**: margins squeeze in, the letters get crushed into ASCII, the background characters pile up denser and darker, and the 3D scene shrinks to a point before Act V opens.

### Act V · Abyss (`-35 km` → `-5,000 km`)
| # | Chapter | Content | Visual / interaction |
|---|---|---|---|
| V.1 | Signal | Contact: WhatsApp, email, TikTok (GitHub later) | Near-black. The links are **3D ASCII text** you can grab and tilt. |
| V.2 | Mantle | Pure visual interlude, no text | **Free fall** through ASCII magma and static; the depth gauge spins fast; heartbeat-like pulses. |

### Act VI · The Core (`-6,371 km`)
| # | Chapter | Content | Visual / interaction |
|---|---|---|---|
| VI.1 | The Eye | Name + closing line | **The ASCII eye.** See §6. |
| VI.2 | Ascend | "Back to the surface" | Button: the whole journey **rewinds upward** at high speed, back to the plain white page. |

**Colour by act:** I white → II soil browns → III dark stone + first green pixel → IV deep grey with crimson veins → V black → VI black / crimson / white. The ASCII backgrounds (§6c) follow the same colours.

## 6. The Core (VI.1): 3D ASCII eye (top priority, maximum effort)
Reference: the video Zefan sent (`crimson_eye.py`, "3D Spherical Ink ASCII").

**Look**
- A 3D spherical eyeball rendered live in WebGL, then converted to **ASCII characters** by a shader (a character ramp such as ` .:-=+*#%@$&W`).
- 3-tone palette: **black, crimson, white**, plus **cyan** only during a glitch (red-cyan split).
- Layers: sclera with veins, a radial-fibre crimson iris, a black pupil with a highlight, upper and lower eyelids, and noisy ASCII "skin" around it.
- **Name & identity:** "JIZE ZONE" (Zefan, 5 Dec: the nick, not "ZEFAN") appears in ASCII, inside or around the iris, together with a short closing line.
- A small terminal-style HUD in the corner, a nod to the reference: `[ENGINE] Eye · Crimson :: 3D Spherical ASCII · 60 FPS`, `[MOUSE] yaw=+0.12 pitch=-0.04 pupil=1.02`, `[OVERDRIVE]`.

**Interaction**
| Trigger | Response |
|---|---|
| Arriving at the section (scroll) | The eye **wakes up**: the lids slowly open, the pupil focuses, and it locks onto the visitor. |
| Cursor / finger moves | The eye **follows** (yaw/pitch with easing). The pupil dilates or constricts with distance and speed. On phones it follows touch, and also tilt if the visitor allows it. |
| Idle | Random natural blinks and small saccades. |
| Click / tap | **OVERDRIVE**: a glitch, red-cyan split, characters scramble, the pupil snaps small, slight screen shake, about 1 second. |
| Sound | See §6b: tense ambience loop, eye open, blinks, overdrive glitch, pupil snap, and the closing voice line. |

**Quality bar:** desktop at 60 fps; phones run the **full experience** too (Zefan's choice). Rendering resolution adapts to keep frame rate up, but the effect itself is not simplified.

## 6b. Sound design
Sound is a core part of the journey. Every sound plays **only after the visitor turns sound on** (one tap on a "Sound on" prompt at the start, or the first click at the Core). A mute button is always visible, and the choice is remembered. All audio is generated with **ElevenLabs** (Zefan's credits), exported as compressed files, and lazy-loaded per act.

**Closing voice (VI.1):** *"You scrolled this deep… Still think it's basic?"* in a deep, sharp "voice of God". It plays as the closing line is written at the Core (cued from the text since 6 Dec; Phase 4's eye keeps that moment), and the words appear in sync with it.

Sound is kept **sparse on purpose** (Zefan, 5 Dec 2026: the full 49-sound list was too busy). Only clicks, chapter transitions and the Eye make sound. Files and suggested gains: `assets/audio/audio.json`.

| Key | Where | Sound |
|---|---|---|
| ui_click | global | crisp small click |
| chapter_change | global | low soft whoosh when a chapter starts |
| eye_tension_loop | VI.1 | tense ambience loop: low drone, uneasy swell, thin high tone ("being watched") |
| eye_open | VI.1 | slow eyelid opening |
| blink | VI.1 | quick soft blink |
| overdrive | VI.1 | harsh digital glitch burst on click |
| pupil_snap | VI.1 | sharp tight contraction click |

## 6c. ASCII backgrounds (Water Table → Core)
Reference: two videos Zefan sent on 5 Dec 2026 (`afrizal fikri asketik.py` and `liminal_space_field.py`). They are not stored in the repo. Only the **technique** is borrowed: a whole scene drawn in small coloured characters that is alive (rain, petals, fireflies, wind in the grass), with a tiny stats line at the bottom. The scenes themselves are our own, and they are all **underground**.

**Where:** it starts at the **Water Table**, the exact middle of the journey, and runs to the Core. Acts I–II have no ASCII background, so the change is felt. From the Water Table on, **every chapter has its own ASCII scene** behind the content, each one darker and heavier than the one before (heavier glyphs, less light).

**Order of appearance (every chapter from the Water Table on):**
1. The previous scene sinks back through numbers to **black** (Zefan said black or white is fine; black suits the underground). Coming from the page (the Water Table), the page glitches to black instead (§6d).
2. **Empty black** for a moment, then **abstract numbers**: digits flicker up in clusters and stream toward the viewer (Zefan, 5 Dec).
3. **The background comes first.** The numbers turn into the scene: characters change in random order, scattered at first, then denser, then the full coloured scene, in about **1.5 s**. `chapter_change` plays as the numbers start.
4. **Then the UI**, one piece at a time: chapter marker, heading, text, cards, 3D objects (about 100–150 ms apart).
5. Leaving the chapter runs it backwards: the UI goes first, then the background sinks back through the numbers to black.
- The visitor never waits: the text is readable within about 2 s, and scrolling quickly past a chapter skips its reveal. Scrolling back up replays it in reverse.
- With `prefers-reduced-motion`, the background is a still frame and the reveal is a short fade.

**Look**
- **Dense:** tiny, nearly square characters packed with no gaps (about 3.5–4.5 px each, so a phone screen holds roughly 110 × 190 of them), as in Zefan's three reference videos. The scene reads as a mosaic first and as letters only up close.
- A grid of monospace characters, each with its own colour, as in the references. Characters are chosen by **what they draw**, not only by brightness: `~ -` water, `| / \` roots and beams, `* +` sparkles, `^ '` embers, `# @ % &` dense rock.
- Everything moves a little all the time (drips, dust, glints, pulses), so the scene feels alive even when the visitor stops scrolling.
- **Stats line:** a thin monospace line at the bottom edge, like the references, e.g. `water table · drops 312 · flow +0.8 · -40 m`. It leads into the Eye's terminal HUD at the Core.
- Text stays readable: the background is dimmed behind text blocks.

**Scenes** (draft, to be confirmed in each phase review)
| Where | Scene | What moves | Colours |
|---|---|---|---|
| Water Table | An underground river of light flowing sideways through a cave | ripples, drips from the ceiling, reflections on the walls | deep blue / teal on black |
| III.1 The Seed | A rock face with a thin crack, light seeping through | falling dust, the crack glow pulsing | dark stone + the first green |
| III.2 Crystals | A crystal cave | glints and twinkles, a slow sweep of light | dark stone, pale green and white glints |
| III.3 Roots | Roots hanging from the ceiling, glowing from inside | pulses of light running down the roots, falling soil grains | dark brown and stone, green glow |
| IV.1 The Shaft | An old mine shaft seen from above: timber beams, rails, a hanging lamp | the lamp swaying, dust, depth parallax with scroll | deep grey, warm lamp light, crimson veins |
| IV.2 Sealed Chambers | A stone wall with sealed vault seams | the seams breathing light, falling grit | deep grey, crimson veins |
| IV.3 Method | The same rock, now leaking forward over the 3D scene | characters spilling onto the 3D edges | deep grey, crimson |
| Pressure | The whole background squeezes; characters pile up | compression, crushing | grey to black |
| V.1 Signal | A near-black cavern with faint static | sonar-like rings pulsing from the links | black, dim crimson |
| V.2 Mantle | Rivers of magma in free fall | molten churn, embers rising, heat shimmer | black, crimson, white-hot |
| VI.1 The Eye | The background becomes the Eye's noisy ASCII skin (§6): the darkest, densest scene | slow noise, reacts to overdrive | black / crimson / white |
| VI.2 Ascend | Every scene flashes past upward in reverse, ending on the plain white page | the rewind | all, then white |

**Layers (back to front):** ASCII background → 3D scene (transparent) → UI (text, cards) → fixed HUD (gauge, marker, minimap, mute).

## 6d. Transitions between acts (Zefan, 5 Dec 2026)
Every time the journey **enters a new act** (or interlude) it gets its own transition, and **each one is better than the one above it**. Above the middle they are flat (paper, glitch). **From the middle down they are real 3D**: the engine renders true depth (a moving camera, layers at different distances), the objects are 3D, and the UI moves in 3D too (CSS perspective: pieces come in from depth, tilt with the camera). Ideas Zefan named: multi-layer parallax, deep parallax, perspective shift.

| Entering | Transition | Built in |
|---|---|---|
| Act II · Soil | The Crack: the white page tears, paper fragments fall away and reveal earth (II.1) | Phase 2 |
| Water Table | **Glitch**: the brown page jolts sideways, its colours spike, torn soil bands, red/cyan split lines and blocks of noise; black bands eat it → **empty black** (~0.45 s) → **abstract numbers** in four depth layers streaming toward the viewer from a drifting vanishing point (near ones swell into flickering clusters: the first taste of 3D) → the scene. Going back up: the scene sinks through the numbers to black, and the black breaks apart over the soil | ✅ T4 |
| Act III · Bedrock | First full 3D transition: the camera pushes forward through the numbers into the rock; the rock is several ASCII layers at different depths sliding past each other (multi-layer parallax); the UI arrives on 3D planes out of depth | Phase 3 |
| Act IV · Deep | **Perspective shift**: the whole view (ASCII rock, 3D scene, UI planes) tilts down into the shaft and the camera drops, deep parallax all the way down | Phase 3 |
| Pressure → Act V · Abyss | **Dolly zoom**: the layers squeeze together along the depth axis, everything collapses to a point (the Pressure interlude), then opens onto black | Phase 4 |
| Act VI · The Core | **Free fall** through many parallax layers of ASCII magma (V.2 Mantle), ending as the Eye rises out of the depth | Phase 4 |

- Inside an act, chapter to chapter, the background goes back through the numbers to black and in again (§6c); from Act III on the camera also drifts in 3D between chapters.
- A fast scroll or a jump (journey map, skip to contact) skips the slow parts; reduced motion: short fades only.

## 6e. Text animation by depth (Zefan, 5 Dec 2026)
Text gets livelier the deeper it is: **minimal at the surface, maximal at the Core**, one effect per act, each fitting its layer. Every effect is our own (Zefan: no ready-made ones). Acts I–II use plain JS; **from the middle (the Water Table) down, text animation runs on GSAP** (core, vendored); **from Act IV down the titles are 3D particle text on Three.js** (Zefan: "jika gsap kurang, gunakan three js").

| Act | Effect |
|---|---|
| I · Surface | Ink: lines settle out of a soft blur (basic on purpose) |
| II · Soil | Sediment: title words drop in crooked and settle; the meta line packs together; the rest comes in layer by layer |
| III · Bedrock | Bits: letters flip up as 0/1 tiles and land as letters; lines rise out of their slots |
| IV · Deep | Shaft (3D particles): a tunnel of ASCII-cell rings; the title's cells climb the shaft with motion trails and gather into the title, which swings up to face you and lands with a jolt; headlamp sweep; rows hinge up |
| V · Abyss | Signal (3D particles): an RGB carrier line; static tunes into a wave; torn bands snap into the letters; the red/blue split closes; rows typed behind a cursor; the signal tears now and then |
| VI · Core | Gravity well (3D particles): a tilted accretion disk spirals in; the name's points fall in on spirals; flash, double shockwave ring knocks the letters out and back; after a silence the line is whispered word by word and its last word ("basic?") cuts in red, then shivers, drips and flickers; heartbeat in a halo |

## 7. Content & data sources
| Data | Source |
|---|---|
| Profile, journey, skills, projects, education | `content/portfolio.json` (zip in `jizeyverse`), translated to English |
| Location "Surakarta, Indonesia" | `web-porto` (approved for display) |
| Photo, garden-notes image | zip `public/assets/` |
| Contact | WhatsApp +62 821-3590-2520, email zeyvee116@gmail.com, TikTok @tanzuyuuu |

**Excluded:** the CV (not ready to publish), the statistics from the old site (28 projects etc., which don't match the real data), placeholder awards and certificates, and GitHub (added once it's tidied up). More projects and certificates will come later, so the data structure must make them easy to add.

**Honesty rule:** skill levels stay true ("Basic", "Learning", "Work practice"). The craft of the site itself is the proof of skill; nothing gets inflated.

## 8. Technical approach
- Static site, no build step: `index.html` + `css/` + `js/` + `assets/`, with ES modules.
- **GSAP** (3.15.1, core only, vendored into the repo, loaded on the way down) for the text animation from the Water Table down (§6e).
- **Three.js** 0.187.0 is vendored (`vendor/three/`, the unminified ES module build, ~420 KB gzipped) and loaded from the Water Table on, first for the Act IV–VI particle titles (§6e).
- **Three.js** (pinned version, vendored into the repo) for the Act III–VI scenes; custom GLSL shaders for the ASCII pass and the eye.
- **One ASCII engine** (`js/ascii/engine.js`, plain WebGL2, no Three.js) for both the backgrounds and the Eye: each background is a small procedural shader scene (no video files), rendered at low resolution and turned into coloured characters through a glyph atlas. The reveal runs in steps: empty black, abstract numbers (0–1), then a per-character random threshold against the scene's 0–1 progress value. From Act III down the scenes become real 3D (a camera with position and direction, layers at true depths) for the §6d transitions; the UI gets CSS 3D (perspective, `translateZ`) to match. The page-to-ASCII glitch is `js/glitch.js`. Only the current scene renders (plus the next one during a transition); it pauses when off-screen or when the tab is hidden; character size and frame rate adapt on phones. Without WebGL each scene falls back to a pre-rendered still.
- Scroll drives one global `depth` value (0–1) that every layer reads.
- A 3D scene only renders while it is on screen.
- If WebGL isn't available, show a static ASCII image of the eye plus plain content.
- `prefers-reduced-motion`: the content is still fully readable, and heavy motion is toned down.
- **Hosting:** GitHub Pages from the `jizeyverse` repo; custom domain (.com or .id) later.

## 9. Phases
1. **Engine + Act I:** scroll/depth engine, depth gauge, chapter marker, journey map, resume, EN/ID, the plain surface.
2. **Act II · Soil:** The Crack, Burjo, the J&T mini-game, the Little Tiam ladder, Cultivia (Garden, Still, Field Ledger), Fossils, then the **ASCII background engine** and its first scene, the Water Table interlude. (Zefan asked on 5 Dec to build the engine and the Water Table first, before Phase 1.)
3. **Acts III–IV:** the Seed, skill crystals, roots, the 3D shaft, sealed chambers, the ASCII leak, each with its ASCII background.
4. **Acts V–VI:** the Pressure interlude, Signal, Mantle free fall, **the ASCII eye** (the biggest single piece), Ascend, each with its ASCII background.
5. **Finishing:** background music, theme toggle, new projects and certificates, GitHub link, domain, performance pass.

Zefan reviews at the end of each phase.

## 10. Acceptance criteria
- Every section uses real data, with no placeholders.
- All 21 chapters and both interludes are present; the first impression (Act I) honestly looks basic, and by Act VI nobody would call it basic.
- A full scroll takes about 10 minutes; the journey map, resume, and skip-to-contact all work.
- From the Water Table to the Core, every chapter shows its ASCII background first (dissolving in from black) and only then its UI; nothing above the Water Table uses it.
- The eye follows the cursor/touch, blinks, wakes on scroll, goes into overdrive on click, shows the name, and plays sound after a click with mute available.
- Desktop at 60 fps on the eye; playable on a mid-range phone.
- No horizontal scroll at 360px; no console errors; the EN/ID toggle switches all copy.

## 11. Decisions (answered by Zefan)
1. **Closing line at the Core:** *"You scrolled this deep. Still think it's basic?"*
2. **Act I:** clean and plain, not cringe.
3. **Eye colour:** crimson, exactly as in the reference video.
4. **Length:** about 10 minutes, hence 21 chapters + 2 interludes.
5. **Mini-games:** yes (package sorting, fossil brushing, plant measuring, notebook).
6. **ASCII backgrounds** (5 Dec 2026): from the Water Table to the Core, underground scenes of our own, in the style of Zefan's two reference videos. The background always appears first (from black), then the UI. See §6c.
