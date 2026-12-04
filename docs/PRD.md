# PRD — Zefan's Portfolio: *The Descent*

Status: **Draft v2, waiting for approval** · 4 Dec 2026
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

## 5. The Descent: depth levels
Depth increases continuously with scroll progress. There is no hard cut; each level bleeds into the next.

| Depth | Section | Look | Feel |
|---|---|---|---|
| L0 · Surface | Hero | White background, default-looking fonts, plain text links, small photo. Looks like a first-week HTML template, but neat. | "Basic." |
| L1 · Topsoil | About | Still plain. Small hints: a letter that flickers, the cursor leaves a faint trail, a hairline crack on the page edge. | "Hm?" |
| L2 · Soil | Journey | The background shifts into earth tones. The 5 jobs are **soil strata** (Burjo 2021 → Cultivia 2025), with 2D parallax, roots growing on scroll, and filters. | "Oh, that's nice." |
| L3 · Bedrock | Skills | The first real 3D: skill objects (Three.js) that float, rotate, and react to the cursor. Levels are still shown honestly ("Basic"). | "Wait, that's 3D." |
| L4 · Deep | Projects + Education | A full 3D scene: the camera moves down a shaft, and project cards hang in 3D space. ASCII starts leaking into the scene's edges. | "This isn't basic." |
| L5 · Abyss | Contact | Near-black. Contact links rendered as ASCII/3D text; the scene dissolves into characters. | "…" |
| **L6 · The Core** | Finale | **The ASCII eye.** See §6. | "Master being humble." |

The page keeps getting darker the deeper you go: L0 white → L2 soil brown → L4 dark → L6 black/crimson.

## 6. The Core: 3D ASCII eye (top priority, maximum effort)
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
| Sound | Starts only after the first click: a low ambient hum plus glitch sounds (generated with Web Audio). Mute button always visible. |

**Quality bar:** desktop at 60 fps; phones run the **full experience** too (Zefan's choice). Rendering resolution adapts to keep frame rate up, but the effect itself is not simplified.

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
- **Three.js** (pinned version, vendored into the repo) for the L3–L6 scenes; custom GLSL shaders for the ASCII pass and the eye.
- Scroll drives one global `depth` value (0–1) that every layer reads.
- A 3D scene only renders while it is on screen.
- If WebGL isn't available, show a static ASCII image of the eye plus plain content.
- `prefers-reduced-motion`: the content is still fully readable, and heavy motion is toned down.
- **Hosting:** GitHub Pages from the `jizeyverse` repo; custom domain (.com or .id) later.

## 9. Phases
1. **Surface → Soil (L0–L2):** structure, data, EN/ID, plain hero, strata journey.
2. **Bedrock → Abyss (L3–L5):** Three.js skills, 3D project shaft, ASCII leak, contact.
3. **The Core (L6):** the ASCII eye with all interactions and sound. This is the biggest phase.
4. **Finishing:** background music, theme toggle, new projects and certificates, GitHub link, domain, performance pass.

Zefan reviews at the end of each phase.

## 10. Acceptance criteria
- Every section uses real data, with no placeholders.
- First impression (L0) honestly looks basic; by L6 nobody would call it basic.
- The eye follows the cursor/touch, blinks, wakes on scroll, goes into overdrive on click, shows the name, and plays sound after a click with mute available.
- Desktop at 60 fps on the eye; playable on a mid-range phone.
- No horizontal scroll at 360px; no console errors; the EN/ID toggle switches all copy.

## 11. Open questions
1. **Closing line at the Core:** what should the eye "say"? Proposal: *"You scrolled this deep. Still think it's basic?"* or something quieter and humble.
2. **How basic is L0?** Clean-and-plain (proposal), or deliberately cringe ("Welcome to my website!!")?
3. **Eye colour:** keep crimson exactly as in the video, or tie it to the soil/green story (for example a crimson iris with a green glitch)?
