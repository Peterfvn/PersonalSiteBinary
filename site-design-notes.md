# Personal Site: Design Notes

A personal site for me first, not a resume. A lab notebook that only grows: nothing is cut for relevance, I just choose what's featured.

---

## What's built

- **Opening:** `{ Peterfvn }` types in, then moves to the top as the page appears.
- **One page, no long scroll.** Picking a category is the transition: the drawing dissolves into bits, the bits build the next one, and the project list swaps.
- **Center, with nothing picked:** a donut of 0s and 1s (a nod to `donut.c`) or a block of code, at random.
- **Categories, from silicon up:**

| Category | Drawing | What it does |
|---|---|---|
| Hardware & Embedded | Chip with traces | Signals pulse out along the traces |
| Systems | Hypercube | Builds up from a point to 4D, then rotates |
| Compilers | Parse tree | Sways and drops bits like leaves |
| Machine Learning | Neural network | Weights shimmer, a node drops out now and then |

- **Projects:** hand-written lists with GitHub links. A long list gets a box, a bit scrollbar and edges that dissolve.
- **Small things:** live age, arrow keys, phone layout, reduced motion.

## Rules to keep

- At rest, drawings are clean lines. Bits only show up during a transition (the donut is the exception).
- One balanced, centered, iconic shape in thin lines that reads in a second. No busy, lopsided diagrams.
- Each category is a *type* of project. A new project joins an existing type; a new drawing is only made for a new type.
- Links and descriptions are written by hand. No GitHub API.
- Text is real HTML, not canvas.
- Dark, monospace, one accent color.

---

## Ideas

### Next
- **Project notes:** click a project to open a panel with a write-up, links and what I learned.
- **Category links:** `#compilers` in the URL, so the back button works and I can send someone straight to a category.
- **My mark:** a drawing of the profile picture I use on personal accounts, as a center drawing and the favicon. Bold, high-contrast shapes work best.

### Personal section
- **Now playing:** current video game, maybe hours played.
- **Exercise:** a grid of days lit up when I worked out, like a GitHub contribution graph.
- **Uptime:** age as `uptime: 23y 4m 12d`, possibly in hex or binary.
- **Places:** bits forming a globe or a path, Oxford → Austin → Chicago.
- **Blurb:** video games, exercise, time with friends, learning languages, music.
- **Easter egg:** Ulam spiral of primes.

### Bigger
- **Experience and education:** a quiet timeline that only grows.
  - AMD, ML Engineer Intern (May–Dec 2026); University of Mississippi, Research Assistant (2024–2025); Global Teaching Project, TA (2022–2023).
  - M.S. CS, UIC (expected Dec 2027); B.S. CS, University of Mississippi (May 2025).
- **Blog:** its own page.
- **FPGA project:** would go under Hardware.
- **Web category:** only if there are enough projects. AI Class-Advisor sits under ML until then.
- **Themes:** each one a different way to experience the whole site, not just new colors. Binary is the first; a browser game and a WebGPU scene could follow. They would all read the same content files, with a switcher like `theme: binary ▾` in a corner.

---

## Tried and dropped

- **Long lists:** pages, "show more", a grid of names, a filter.
- **Block of code:** folding and compiling animations.
- **Hardware drawings:** wafer, zoom chain, FPGA grid, transistor, CPU floorplan.
- **ML animation:** a forward pass through the layers.

## Open questions

- What goes in the personal section, and where?
- What does the mark look like?
- Is a light version worth it?
- Which theme comes after binary?
