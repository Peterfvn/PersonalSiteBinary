# Personal Site: Design Notes

A personal site for me first, not a resume. A lab notebook that only grows: nothing is cut for relevance, I just choose what's featured.

---

## Core concept: bits that build things

- A picture renders, dissolves into binary, and the binary flows into the next picture.
- **At rest, scenes are clean line drawings, not bits.** Bits only exist during a transition: the drawing breaks off piece by piece (sweeping left to right) into flying 0s/1s, and as each bit lands it turns back into that piece of the next drawing's lines.
- **The bits are visual, not literal.** Each umbrella *type* of project gets one artistic image of what that kind of work looks like, e.g. ML = a multilayer connected neural net, Compilers = an artistic take on what a compiler "looks like to the computer."
- **Point count:** undecided. A constant count makes transitions easier (the same bits travel between pictures), but it isn't required; extra bits could also fade in/out or split/merge. Decide while prototyping.
- **Scene lifecycle:** assemble → act → dissolve.
- **Acts:** each scene can have its own custom act. Reuse pieces (pulse along a path, color sweep, grid reflow, stack push/pop) only where it's natural.

### How scenes are made
- Draw each scene as an **SVG** (Inkscape, Figma, Illustrator, by hand). The site turns it into points.
- Two sampling styles, chosen per scene:
  - **Along paths** (`getPointAtLength`): line-art / blueprint look (circuits, trees, graphs).
  - **Fill sampling** (rasterize, then sample pixels): dense, image-like look (portrait, mark).
- **Precompute point sets to JSON at build time** so the browser doesn't parse SVGs on load.
- Render on canvas, WebGL if needed for tens of thousands of particles.

---

## Layout

- **Single screen, not a continuous scroll.** All categories live on one page.
- **Opening:** `{ Peterfvn }` types in one character at a time before the page appears. Prototyped: a caret blinks alone, the braces appear, then the letters type in at an uneven human pace, pushing the braces apart (centered). Each new letter flashes in the accent color and fades to normal; the caret then blinks and the name's idle animation takes over. Experiment: also try a version where bits form the name, and compare.
- **Home scene:** my mark/picture, which the bits return to when no category is selected.
- **Picking a category is the transition:** the bits dissolve and rebuild into that category's scene, and the side panel swaps to that category's projects. The animation is the navigation, replacing the language-dropdown pattern on Ottomated.
- **Project notes:** clicking a project opens a notes panel next to the scene (write-up, links, what I learned).
- Optional: `#compilers`-style hash in the URL so the back button works and I can send someone straight to a category. Still one page.
- Responsiveness: handle later. Lighter version on phones; respect `prefers-reduced-motion`.
- Keep text as real HTML, not canvas.

### Inspiration: Ottomated.net
Things I like: simple and readable; name renders at the start; small visual features that sit nicely (the globe); shows age; not a continuous scroll.
Things I don't love: repos hidden in per-language dropdown tabs.
Goal: keep the feel, don't copy it.

---

## Categories: umbrella types, one image each (still brainstorming)

Each category is a *type* of project with one artistic image. New projects join an existing type; a new image is only drawn when a new type opens.

| Type | Current projects | Image ideas |
|---|---|---|
| **Machine Learning & Data** | AMD agents & VMIN, neural spike data, 52TB audio pipeline | Multilayer connected neural net, signals pulsing forward through the layers (data could flow in as the input layer) |
| **Compilers & Languages** | C-like → MIPS compiler | Finalists: **parse tree drawn as a real (branching) tree**, possible act: grows branch by branch like a parser building it; **a block of code** (big curly braces around indented code lines) |
| **Systems** | CUDA B-Tree, MPI/OpenMP/pthreads/CUDA benchmarking | **Chosen: hypercube.** Act builds it up point → line → square → cube → 4D tesseract (nodes double each step), then it slowly rotates in 4D |
| **Hardware & Embedded** | IoT hygiene system; FPGA later | Leading: **chip with radiating traces** (symmetric, traces bend out at 45° to pads). Rejected: wafer, zoom chain, FPGA grid, transistor, CPU floorplan |

### Idle animations (first pass, prototyped)
Each fades in after the bits land; leaving mid-animation dissolves from the current state.
- **Name:** single bits float off the letters and drop back in; accent cursor blinks after the closing brace.
- **ML:** training shimmer. Connection weights slowly thicken and thin; every few seconds one node "drops out" (dims, ring goes dashed, its connections fade) and returns. (Forward-pass version rejected.)
- **Compilers (tree):** branches sway gently, more at the tips; 0s and 1s fall from the tips like leaves.
- **Compilers (code):** a faint highlight steps down the lines like a debugger, with a blinking cursor at the end of the current line.
- **Systems (hypercube):** slow 4D rotation. Messages pass between paired nodes one dimension at a time (the hypercube all-reduce pattern), and nodes flash when messages arrive.
- **Hardware (chip):** signals pulse out from the pins along each trace, light up the pads, and the core gently glows.

Design rule learned from Name and ML: **one balanced, centered, iconic shape in thin lines that reads in a second.** Avoid busy, lopsided diagrams.
| **Web** (only if there's enough for it) | AI Class-Advisor; maybe the IoT dashboard | TBD |

If Web doesn't have enough yet, the AI Class-Advisor sits under ML until it does.

Organizing idea: order the types as a **stack, from silicon up** (Hardware → Systems → Compilers → ML & Data → Web), so switching categories feels like moving up and down the stack.

Easter egg idea: Ulam spiral of primes (number theory / crypto coursework).

---

## Themes = different approaches to the whole site

Themes are not just color skins. Each theme is a different way of experiencing the site:
- **Binary** (first one): the bits animation described above.
- **Browser game**: explore the site as a game.
- **WebGPU**: a rendered scene.
- More later.

Architecture:
- **Content is completely separate from themes.** Projects, about, links, and experience live in plain data files (Markdown with frontmatter). Each theme reads the same content and presents it its own way.
- A theme can be a full page or app of its own, not just a layer on top.
- Smaller levels can exist inside a theme: skins (colors, fonts) and visual layers.
- Theme switcher that fits the vibe, e.g. `theme: binary ▾` in a corner.
- Default look: **dark**.

---

## Typography
Undecided; experiment. Fonts can belong to the theme.
Starting point to try: a mono (JetBrains Mono or IBM Plex Mono) for labels and details, a clean sans (Inter) for reading text.

---

## Personal section (the "globe" slot)

Small visual features that sit nicely, not necessarily a globe:
- **Uptime:** age as a live counter, e.g. `uptime: 23y 4m 12d`, possibly in hex or binary.
- **Now playing:** current video game, maybe hours played.
- **Exercise:** grid of days lit up when I worked out, like a GitHub contribution graph (on/off squares fit the binary theme).
- **Spinning ASCII donut** made of 0s and 1s, a nod to `donut.c`.
- Possibly bits forming a globe or a path: Oxford → Austin → Chicago.

Interests: mostly video games, exercise, and time with friends. Also learning languages and music. These can go in a short about blurb rather than widgets.

---

## My picture / mark
- A drawing of the profile picture I use on personal (non-work) accounts.
- It's the home scene, and can also be the favicon.
- Bold, high-contrast shapes sample into points best.

---

## Projects and links
- **Links are written by hand.** No GitHub API. I list each repo with my own description.
- Each project gets notes, shown in a notes panel next to its category's scene.

## Writing
- Blog: its own page, later.
- Notes: attached to each project.

## Experience & Education
- Can be included as a quiet timeline that only grows, rather than a pruned resume section.
- Experience: AMD ML Engineer Intern (May–Dec 2026); University of Mississippi Research Assistant (2024–2025); Global Teaching Project TA (2022–2023).
- Education: M.S. CS, UIC (expected Dec 2027); B.S. CS, University of Mississippi (May 2025).

---

## Tech direction
- **Astro**: static, fast, content in files, easy to drop in a canvas component.
- Content as Markdown/MDX files with frontmatter (title, date, tags, category).
- Point sets precomputed at build time.

---

## Open questions
- Final list of categories, and the image for each.
- Constant point count or not.
- Typography choices.
- What replaces the globe (or which mix of widgets).
- The mark/picture itself.
- Light theme or skins later?
- Which theme comes after binary.
