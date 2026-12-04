# PRD — Zefan's Portfolio: *The Descent*

Status: **v4 · open questions answered** · 4 Dec 2026
Owner: Zefan (Zefanya Abrar Aditya Putra)

## 1. Summary
A new single-page portfolio, built from scratch. The old repos (`web-porto`, the zip in `jizeyverse`) are **data sources only**, not design or code references.

The site is built as a **descent**. The first screen looks like a plain beginner portfolio. Every scroll goes one layer deeper: texture, then motion, then 3D, then full interactive scenes. At the very bottom, the deepest point, a **3D ASCII eye** stares back at the visitor.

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
| II.4 | Little Tiam · 2024–25 | Waiter → barista → kitchen → vice captain in under a year | A **ladder** you climb by scrolling, one rung per role; a coffee pour animation at the barista step. |
| II.5 | Cultivia · Garden · 2025–now | Farmer, plant census & parameters, livestock | A **garden that grows** as you scroll; measure a plant with the cursor; poultry and a cow wander in the back. |
| II.6 | Cultivia · The Still | Distillation operator: garden material → essential oil | An animated **distillation still**: steam rises, the condenser cools, and oil drips drop by drop with scroll. |
| II.7 | Cultivia · Field Ledger | Documenter, purchasing, cash records; the garden-notes case study lives here | An **interactive field notebook**: flip pages for daily progress, shopping list, and cash book (blank template, never real Cultivia data). |
| II.8 | Fossils | Education: SD 2012–18, SMP 2018–21, SMK 2021–24 (Kartasura) | Three "fossil" artifacts in the rock, revealed by brushing with the cursor. |

### Interlude · Water Table
No text. An underground river of light flows sideways; the sound of water (if sound is on). A breath between the story of work and the story of code.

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
| IV.3 | Method | How I work: field habits applied to code (document everything, honest numbers, team first) | ASCII starts **leaking** into the scene edges; the scene is half 3D, half characters. |

### Interlude · Pressure
No text. The page **compresses**: margins squeeze in, the letters get crushed into ASCII, and the 3D scene shrinks to a point before Act V opens.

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

**Colour by act:** I white → II soil browns → III dark stone + first green pixel → IV deep grey with crimson veins → V black → VI black / crimson / white.

## 6. The Core (VI.1): 3D ASCII eye (top priority, maximum effort)
Reference: the video Zefan sent (`crimson_eye.py`, "3D Spherical Ink ASCII").

**Look**
- A 3D spherical eyeball rendered live in WebGL, then converted to **ASCII characters** by a shader (a character ramp such as ` .:-=+*#%@$&W`).
- 3-tone palette: **black, crimson, white**, plus **cyan** only during a glitch (red-cyan split).
- Layers: sclera with veins, a radial-fibre crimson iris, a black pupil with a highlight, upper and lower eyelids, and noisy ASCII "skin" around it.
- **Name & identity:** "ZEFAN" appears in ASCII, inside or around the iris, together with a short closing line.
- A small terminal-style HUD in the corner, a nod to the reference: `[ENGINE] Eye · Crimson :: 3D Spherical ASCII · 60 FPS`, `[MOUSE] yaw=+0.12 pitch=-0.04 pupil=1.02`, `[OVERDRIVE]`.

**Interaction**
| Trigger | Response |
|---|---|
| Arriving at the section (scroll) | The eye **wakes up**: the lids slowly open, the pupil focuses, and it locks onto the visitor. |
| Cursor / finger moves | The eye **follows** (yaw/pitch with easing). The pupil dilates or constricts with distance and speed. On phones it follows touch, and also tilt if the visitor allows it. |
| Idle | Random natural blinks and small saccades. |
| Click / tap | **OVERDRIVE**: a glitch, red-cyan split, characters scramble, the pupil snaps small, slight screen shake, about 1 second. |
| Sound | See §6b: core drone, eye open, blinks, overdrive glitch, pupil snap, and the closing voice line. |

**Quality bar:** desktop at 60 fps; phones run the **full experience** too (Zefan's choice). Rendering resolution adapts to keep frame rate up, but the effect itself is not simplified.

## 6b. Sound design
Sound is a core part of the journey. Every sound plays **only after the visitor turns sound on** (one tap on a "Sound on" prompt at the start, or the first click at the Core). A mute button is always visible, and the choice is remembered. Loops crossfade by depth so the soundscape changes as you descend. All audio is generated with **ElevenLabs** (Zefan's credits), exported as compressed files, and lazy-loaded per act.

**Closing voice (VI.1):** *"You scrolled this deep… Still think it's basic?"* in a deep, sharp "voice of God". It plays once when the eye fully opens, and the ASCII text types itself in sync.

| # | Key | Where | Sound |
|---|---|---|---|
| 1 | ui_hover | global | very short soft paper tick |
| 2 | ui_click | global | crisp small mechanical click |
| 3 | chapter_change | global | low soft whoosh with earthy rumble |
| 4 | depth_tick | gauge | single soft mechanical counter tick |
| 5 | lang_toggle | nav | small paper flip |
| 6 | flicker | I.2 | short fluorescent-light buzz flicker |
| 7 | hairline_crack | I.3 | thin plaster hairline crack creak |
| 8 | paper_tear | II.1 | large sheet of paper tearing slowly |
| 9 | fall_soil | II.1 | falling whoosh ending in a muffled thud into soft dirt |
| 10 | night_stall_loop | II.2 | night street-food stall: wok sizzle, distant motorbikes, crickets |
| 11 | morning_loop | II.2 | Indonesian village morning, birdsong, distant rooster |
| 12 | conveyor_loop | II.3 | warehouse conveyor belt rolling hum |
| 13 | box_correct | II.3 | cardboard box dropped onto a pile, satisfying thud |
| 14 | box_wrong | II.3 | short dull low buzzer |
| 15 | ladder_step | II.4 | footstep on a metal ladder rung |
| 16 | coffee_pour | II.4 | espresso machine steam and coffee pouring |
| 17 | wok_sizzle | II.4 | short wok sizzle burst |
| 18 | garden_loop | II.5 | tropical garden: birds, insects, rustling leaves |
| 19 | sprout_grow | II.5 | soft organic creak of a growing plant stem |
| 20 | chicken | II.5 | chickens clucking nearby |
| 21 | cow | II.5 | distant cow moo |
| 22 | still_boil_loop | II.6 | liquid bubbling in a copper still, steam hiss |
| 23 | oil_drip | II.6 | single oil drop into a glass vial, resonant plink |
| 24 | page_flip | II.7 | notebook page flip |
| 25 | pencil | II.7 | pencil scribbling on paper |
| 26 | brush_dust | II.8 | soft bristles brushing dust off stone |
| 27 | fossil_reveal | II.8 | stone fragment falling away, low resonant tone |
| 28 | river_loop | Water Table | underground river in a cave, echoey |
| 29 | seed_fall | III.1 | tiny seed hitting rock with a cave echo |
| 30 | typing | III.1 | short mechanical keyboard typing burst |
| 31 | digital_bloom | III.1 | soft rising digital shimmer chime |
| 32 | crystal_hum_loop | III.2 | resonant glass crystal hum |
| 33 | crystal_ping | III.2 | glassy crystal tap ping |
| 34 | root_glow | III.3 | low warm electrical swell |
| 35 | shaft_loop | IV.1 | mine elevator descending, cable creak, metal rumble |
| 36 | slab_open | IV.1 | heavy stone slab sliding open |
| 37 | chamber_locked | IV.2 | heavy metal latch thunk, locked |
| 38 | static_loop | IV.3 | glitchy digital data static crackle |
| 39 | pressure_groan | Pressure | deep metal hull groaning under pressure |
| 40 | sonar_ping | V.1 | deep sonar ping |
| 41 | mantle_loop | V.2 | roaring rushing wind with deep rumble |
| 42 | heartbeat | V.2 | slow deep heartbeat |
| 43 | core_drone_loop | VI.1 | dark low cinematic drone |
| 44 | eye_open | VI.1 | slow, subtle, wet eyelid opening |
| 45 | blink | VI.1 | quick soft eyelid blink |
| 46 | overdrive | VI.1 | harsh digital glitch burst with distortion |
| 47 | pupil_snap | VI.1 | sharp tight metallic contraction click |
| 48 | ascend | VI.2 | massive accelerating upward whoosh |
| 49 | surface_return | VI.2 | calm outdoor wind with birds |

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
- **Three.js** (pinned version, vendored into the repo) for the Act III–VI scenes; custom GLSL shaders for the ASCII pass and the eye.
- Scroll drives one global `depth` value (0–1) that every layer reads.
- A 3D scene only renders while it is on screen.
- If WebGL isn't available, show a static ASCII image of the eye plus plain content.
- `prefers-reduced-motion`: the content is still fully readable, and heavy motion is toned down.
- **Hosting:** GitHub Pages from the `jizeyverse` repo; custom domain (.com or .id) later.

## 9. Phases
1. **Engine + Act I:** scroll/depth engine, depth gauge, chapter marker, journey map, resume, EN/ID, the plain surface.
2. **Act II · Soil:** The Crack, Burjo, the J&T mini-game, the Little Tiam ladder, Cultivia (Garden, Still, Field Ledger), Fossils, the Water Table interlude.
3. **Acts III–IV:** the Seed, skill crystals, roots, the 3D shaft, sealed chambers, the ASCII leak.
4. **Acts V–VI:** the Pressure interlude, Signal, Mantle free fall, **the ASCII eye** (the biggest single piece), Ascend.
5. **Finishing:** background music, theme toggle, new projects and certificates, GitHub link, domain, performance pass.

Zefan reviews at the end of each phase.

## 10. Acceptance criteria
- Every section uses real data, with no placeholders.
- All 21 chapters and both interludes are present; the first impression (Act I) honestly looks basic, and by Act VI nobody would call it basic.
- A full scroll takes about 10 minutes; the journey map, resume, and skip-to-contact all work.
- The eye follows the cursor/touch, blinks, wakes on scroll, goes into overdrive on click, shows the name, and plays sound after a click with mute available.
- Desktop at 60 fps on the eye; playable on a mid-range phone.
- No horizontal scroll at 360px; no console errors; the EN/ID toggle switches all copy.

## 11. Decisions (answered by Zefan)
1. **Closing line at the Core:** *"You scrolled this deep. Still think it's basic?"*
2. **Act I:** clean and plain, not cringe.
3. **Eye colour:** crimson, exactly as in the reference video.
4. **Length:** about 10 minutes, hence 21 chapters + 2 interludes.
5. **Mini-games:** yes (package sorting, fossil brushing, plant measuring, notebook).
