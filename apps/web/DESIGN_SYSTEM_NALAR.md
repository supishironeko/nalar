# NALAR Design System

Blueprint for @GPT 6.3 Astra. Scope: `apps/web` only.

**The code in the appendices is tested, not illustrative.** It was applied to a scratch copy of commit `0fee749`, built with `build:pages` settings, and run through the repo's own checks in Edge:

| Check | Result |
|---|---|
| `full-platform.spec.ts` + `smoke.spec.ts` | 63/63 |
| `App.test.tsx` + `Account.test.tsx` | 8/8 |
| `tsc`, `oxlint --deny-warnings apps/web/src` | clean |
| Home JS (gzip) | 120.0 KiB of 250 (was 118.9) |
| Extra axe run: all routes, menu, drawer and hover state, light and dark, 360 and 1366 px | 0 serious or critical |
| Sideways scroll: 6 pages × 9 widths (320–1920) × 4 root font sizes (100–200%) | 0 of 216 |
| Token contrast | 200 of 200 pairs pass |

Not tested: Firefox, WebKit, and macOS or Android fonts. Run those Playwright projects before release.

## How to implement

1. Add `src/styles/tokens.css` (Appendix A).
2. Replace `src/styles/index.css` and `src/styles/lab.css` (Appendices B and C). They keep every class name the tests and simulators use.
3. Make the two small edits to `renderers.css` (Appendix D).
4. Add `src/brand.tsx` (Appendix E).
5. Apply the TSX diff (Appendix F). It is against `0fee749`. `git apply --3way` works from the repo root.
6. Run typecheck, lint, unit tests, `build:pages`, `check:bundle` and E2E.

`packages/contracts/src/config.ts`, its test, `.env.example` and `.env.pages` already say `NALAR` in the working tree. The diff does not touch them.

---

## 1. Brand and direction: Precision Cognitive Observatory

NALAR is an observatory for reasoning. Learners point an instrument at an algorithm, advance it one step and read what changed. Every visual idea comes from that: graduated dials, brass bearings, a dark instrument screen on a bright desk.

### What looked dated, and what replaces it

| Before | Why it felt old | Now |
|---|---|---|
| Beige page, beige panels | No figure and ground, everything on one plane | Cool mist canvas, white surfaces, three shadow levels |
| `4px 5px 0` offset shadows | Reads as a 2000s print effect | Soft shadows tinted with the ink color, plus a 1px top highlight |
| 1px rules between every row | Looks like an unstyled document | Cards, spacing and one hairline only inside lists |
| Default selects and square buttons | Browser chrome from another era | Own chevron, 2.75rem controls, press and glow states |
| One blue for everything | 41 modules look the same | Six domain accents, always paired with a letter code |
| Segoe UI headings | Office document voice | Bahnschrift (DIN), the lettering of instruments and road signs |
| Static figure | The best idea on the page looked like a diagram | A dark instrument in both themes, with a dial that turns on every step |

**Spend the boldness in one place: the Home instrument.** Catalog, Settings and About stay quiet. Do not add a second dial, gradient text, glass cards or more glow.

### Emblem

An N drawn as a four-node path inside an open compass ring. The start node is hollow. The path leaves through the gap in the ring and ends on a brass node, which is the bearing.

- `viewBox="0 0 28 28"`, component `Emblem` in Appendix E.
- Ring and ticks: `--border-strong`, 1.5 wide. Path: `--accent`, 2.6 wide, round joins. End node: `--warm`, r 2.9.
- It uses tokens, so light and dark need no variants.
- Minimum size 24px. On brand hover the needle rotates 8°. It rotates in the loading state too.
- The favicon is a simplified version without the ring, on a dark tile, as an inline `data:` SVG. CSP already allows `img-src data:`. Do not link an icon file: the subpath test rejects any `href="/…"` outside `/pahamin/assets/`.

### Where the name goes

| Place | Content |
|---|---|
| `index.html` `<title>` and `document.title` | `NALAR · Navigasi Algoritma, Logika, Arsitektur, dan Rekayasa` |
| Header | Emblem + `NALAR`. The full name sits beside it from 84rem up |
| Home hero | Full name above the `h1`. `::first-letter` colors N, A, L, A, R without splitting the words for screen readers |
| About | First card: name, full name, five letter tiles |
| Loading (`AppContext`) | Emblem, `NALAR`, full name, centered |
| Footer | `NALAR` + full name, no links |

- The full name is a proper name. Keep it Indonesian in both languages and mark it `lang="id"`.
- The Home `h1` stays the question about `git add`. Unit and E2E tests look for it, and it is a better opening than a slogan.
- `FULL_NAME` lives in `brand.tsx`, **not** in `appConfig`. `Account.test.tsx` mocks `./config` with three fixed keys, so a new key would be `undefined` there.
- **Do not rename:** `/pahamin/`, `@pahamin/*`, the `pahamin` database name, the `pahamin-progress` export format, or `pahamin-progress.json`. Renaming the last three would break saved progress and backups.

---

## 2. Color tokens

Full source: Appendix A.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--canvas` | `#eef2f7` | `#0a1120` | Page, recessed boards |
| `--surface` | `#ffffff` | `#121b2e` | Cards, inputs |
| `--surface-raised` | `#ffffff` | `#1a253c` | Controls, menus, selected tab |
| `--panel` | `#e6ecf4` | `#1c2840` | Table heads, neutral chips |
| `--glass` | `rgb(248 250 253 / .9)` | `rgb(12 19 35 / .9)` | Sticky header only |
| `--ink` / `--muted` | `#101a2c` / `#4a5870` | `#edf2fb` / `#a9b7cf` | Text |
| `--line` | `#d3dbe7` | `#2b3a56` | Decorative hairlines |
| `--border-strong` | `#75839a` | `#7486a6` | Control borders (≥3:1) |
| `--accent` / `--on-accent` | `#1a4fc4` / `#ffffff` | `#8fb5ff` / `#0a1733` | Actions, links, focus |
| `--warm` / `--warm-soft` | `#b8690a` / `#f8eddd` | `#f0ae4e` / `#352913` | Brass: "this changed". Shapes only |
| `--alert` | `#8f3d06` | `#ffb877` | Text on or about a change |
| `--danger` | `#a92419` | `#ff9c8f` | Destructive buttons, rejected data |
| `--green` | `#17683f` | `#74dba6` | Passed, done |

`--accent-soft`, `--green-soft`, `--shadow-sm/md/lg` and `--glow` are derived in the shared block.

### Domain accents

| `data-domain` | Domain | Light | Dark |
|---|---|---|---|
| A | Algoritma | `#1f55c9` | `#8fb5ff` |
| B | Sistem operasi | `#a2440c` | `#ffad7d` |
| C | Jaringan | `#0a686f` | `#6cd5db` |
| D | Basis data | `#a02a70` | `#ff9fcf` |
| E | Matematika | `#506709` | `#c3d66b` |
| F | Rekayasa & cloud | `#6440bd` | `#c5b3ff` |

Set `data-domain` on the card or title bar. Children read `--domain` and `--domain-soft`. Domain color goes on code chips, icon tiles, meters and route stops. It never goes on buttons or links, and never appears without its letter.

### Four rules that prevent bugs

1. **Never override `--accent` per domain.** Simulators D, E and F read `--accent` for data marks. Use `--domain`.
2. **Derived tokens must be declared again on every dark scope.** `var()` inside a custom property resolves where it is declared. That is why `.nocturne`, `.console` and `.notes pre` are listed in the shared block.
3. **Keep the old names** `--blue`, `--orange`, `--onblue`, `--edge` and `--panel`. The simulators use them 46 times.
4. **`--surface` and `--danger` were optional fallbacks in `DomainDRenderers.tsx`.** Defining them changes D, E and F. The diff points `paper` at `--surface` and `surface` at `--panel`, so panels stay white and table heads stay tinted. Rejected data now turns red instead of orange, which is intended.

### Contrast

Computed with the WCAG 2.x formula. `glass*` is the worst case: the header over the opposite extreme (dark instrument in light mode, ink-white in dark mode). `sheen` is the strongest point of the hover light. The lowest text ratio is **5.05:1**.

<details><summary>All 100 pairs per theme</summary>

| Foreground | Background | Light | Dark | Need |
|---|---|---:|---:|---:|
| `ink` | canvas | 15.49 | 16.78 | 4.5 |
| `ink` | surface | 17.41 | 15.30 | 4.5 |
| `ink` | raised | 17.41 | 13.61 | 4.5 |
| `ink` | panel | 14.65 | 13.10 | 4.5 |
| `ink` | glass* | 13.50 | 12.90 | 4.5 |
| `muted` | canvas | 6.39 | 9.30 | 4.5 |
| `muted` | surface | 7.19 | 8.48 | 4.5 |
| `muted` | raised | 7.19 | 7.54 | 4.5 |
| `muted` | panel | 6.05 | 7.26 | 4.5 |
| `muted` | glass* | 5.57 | 7.15 | 4.5 |
| `accent` | canvas | 6.31 | 9.18 | 4.5 |
| `accent` | surface | 7.10 | 8.36 | 4.5 |
| `accent` | raised | 7.10 | 7.44 | 4.5 |
| `accent` | panel | 5.97 | 7.16 | 4.5 |
| `accent` | glass* | 5.50 | 7.05 | 4.5 |
| `alert` | canvas | 6.58 | 11.11 | 4.5 |
| `alert` | surface | 7.40 | 10.13 | 4.5 |
| `alert` | raised | 7.40 | 9.01 | 4.5 |
| `alert` | panel | 6.23 | 8.67 | 4.5 |
| `alert` | glass* | 5.74 | 8.54 | 4.5 |
| `danger` | canvas | 6.32 | 9.34 | 4.5 |
| `danger` | surface | 7.11 | 8.51 | 4.5 |
| `danger` | raised | 7.11 | 7.57 | 4.5 |
| `danger` | panel | 5.98 | 7.29 | 4.5 |
| `danger` | glass* | 5.51 | 7.18 | 4.5 |
| `green` | canvas | 6.05 | 11.15 | 4.5 |
| `green` | surface | 6.80 | 10.17 | 4.5 |
| `green` | raised | 6.80 | 9.04 | 4.5 |
| `green` | panel | 5.72 | 8.71 | 4.5 |
| `green` | glass* | 5.27 | 8.57 | 4.5 |
| `on-accent` | accent | 7.10 | 8.64 | 4.5 |
| `on-accent` | accent-hover | 9.37 | 10.84 | 4.5 |
| `on-accent` | green | 6.80 | 10.50 | 4.5 |
| `on-accent` | alert | 7.40 | 10.46 | 4.5 |
| `surface` | danger | 7.11 | 8.51 | 4.5 |
| `accent` | accent-soft | 5.97 | 6.79 | 4.5 |
| `ink` | accent-soft | 14.66 | 12.41 | 4.5 |
| `muted` | accent-soft | 6.05 | 6.88 | 4.5 |
| `alert` | warm-soft | 6.39 | 8.37 | 4.5 |
| `muted` | warm-soft | 6.21 | 7.01 | 4.5 |
| `accent` | warm-soft | 6.13 | 6.92 | 4.5 |
| `ink` | warm-soft | 15.05 | 12.65 | 4.5 |
| `green` | green-soft | 5.77 | 8.07 | 4.5 |
| `accent` | viz accent tint on canvas | 5.43 | 7.78 | 4.5 |
| `alert` | viz alert tint on canvas | 5.56 | 9.13 | 4.5 |
| `green` | viz green tint on canvas | 5.24 | 9.30 | 4.5 |
| `alert` | viz warm tint on canvas | 5.80 | 9.30 | 4.5 |
| `accent` | warm tint on canvas | 5.56 | 7.68 | 4.5 |
| `danger` | danger tint 10% on surface | 6.02 | 7.15 | 4.5 |
| `dom-a` | surface | 6.56 | 8.36 | 4.5 |
| `dom-a` | canvas | 5.84 | 9.18 | 4.5 |
| `dom-a` | panel | 5.52 | 7.16 | 4.5 |
| `dom-a` | soft | 5.55 | 6.79 | 4.5 |
| `dom-a` | sheen 14% | 5.30 | 6.36 | 4.5 |
| `muted` | dom-a sheen 14% | 5.81 | 6.45 | 4.5 |
| `surface text` | dom-a | 6.56 | 8.36 | 4.5 |
| `dom-b` | surface | 6.23 | 9.43 | 4.5 |
| `dom-b` | canvas | 5.55 | 10.35 | 4.5 |
| `dom-b` | panel | 5.25 | 8.08 | 4.5 |
| `dom-b` | soft | 5.29 | 7.64 | 4.5 |
| `dom-b` | sheen 14% | 5.05 | 7.14 | 4.5 |
| `muted` | dom-b sheen 14% | 5.82 | 6.42 | 4.5 |
| `surface text` | dom-b | 6.23 | 9.43 | 4.5 |
| `dom-c` | surface | 6.52 | 9.97 | 4.5 |
| `dom-c` | canvas | 5.80 | 10.93 | 4.5 |
| `dom-c` | panel | 5.48 | 8.53 | 4.5 |
| `dom-c` | soft | 5.53 | 7.91 | 4.5 |
| `dom-c` | sheen 14% | 5.28 | 7.35 | 4.5 |
| `muted` | dom-c sheen 14% | 5.83 | 6.26 | 4.5 |
| `surface text` | dom-c | 6.52 | 9.97 | 4.5 |
| `dom-d` | surface | 6.86 | 9.09 | 4.5 |
| `dom-d` | canvas | 6.10 | 9.98 | 4.5 |
| `dom-d` | panel | 5.77 | 7.79 | 4.5 |
| `dom-d` | soft | 5.76 | 7.38 | 4.5 |
| `dom-d` | sheen 14% | 5.48 | 6.91 | 4.5 |
| `muted` | dom-d sheen 14% | 5.74 | 6.44 | 4.5 |
| `surface text` | dom-d | 6.86 | 9.09 | 4.5 |
| `dom-e` | surface | 6.39 | 10.76 | 4.5 |
| `dom-e` | canvas | 5.69 | 11.81 | 4.5 |
| `dom-e` | panel | 5.38 | 9.22 | 4.5 |
| `dom-e` | soft | 5.46 | 8.50 | 4.5 |
| `dom-e` | sheen 14% | 5.22 | 7.88 | 4.5 |
| `muted` | dom-e sheen 14% | 5.87 | 6.21 | 4.5 |
| `surface text` | dom-e | 6.39 | 10.76 | 4.5 |
| `dom-f` | surface | 6.98 | 9.22 | 4.5 |
| `dom-f` | canvas | 6.21 | 10.11 | 4.5 |
| `dom-f` | panel | 5.87 | 7.90 | 4.5 |
| `dom-f` | soft | 5.90 | 7.40 | 4.5 |
| `dom-f` | sheen 14% | 5.62 | 6.90 | 4.5 |
| `muted` | dom-f sheen 14% | 5.80 | 6.35 | 4.5 |
| `surface text` | dom-f | 6.98 | 9.22 | 4.5 |
| `border-strong` | canvas | 3.42 | 5.12 | 3 |
| `warm` | canvas | 3.69 | 9.76 | 3 |
| `accent` | canvas (focus) | 6.31 | 9.18 | 3 |
| `border-strong` | surface | 3.84 | 4.67 | 3 |
| `warm` | surface | 4.15 | 8.90 | 3 |
| `accent` | surface (focus) | 7.10 | 8.36 | 3 |
| `border-strong` | panel | 3.23 | 4.00 | 3 |
| `warm` | panel | 3.49 | 7.62 | 3 |
| `accent` | panel (focus) | 5.97 | 7.16 | 3 |
</details>

`--warm` is for shapes and borders. Use `--alert` for text. Disabled controls are exempt from contrast rules.

---

## 3. Type, space and surfaces

### Type

No web fonts and no font requests.

| Role | Stack | Used for |
|---|---|---|
| `--display` | Bahnschrift, DIN Alternate, Avenir Next, then system | Headings, wordmark, big numbers |
| `--sans` | Aptos, Segoe UI Variable, then system | Everything people read or press |
| `--mono` | Cascadia Mono, SF Mono, Consolas | Code, IDs, counters |

Android and Linux fall back to the system font. The layout does not depend on Bahnschrift's width.

- `h1` 1.9–2.9rem fluid. Home `h1` 2.35–4rem. `h2` 1.5rem. Card title 1.22rem. Body 1rem / 1.6. Smallest text 0.75rem.
- `tabular-nums` on counters, times, tables and stats.
- Sentence case everywhere. No all-caps labels. `NALAR` is capitals because it is an acronym.

### Space and radius

`--s1` to `--s7`: 0.25, 0.5, 0.75, 1, 1.5, 2.25, 3.5rem. Radius: controls 0.5, inner boards 0.8, cards 1.25rem. Pills are for navigation, status chips and search only.

### Elevation

| Level | Token | Where |
|---|---|---|
| Recessed | `--canvas` inside a card | Boards, graph, terminal log, stat strip inside a card |
| Rest | `--shadow-sm` | Buttons, lab title bar |
| Card | `--shadow-md` | Cards, filters, notes, controls |
| Float | `--shadow-lg` | Instrument, dialogs, hovered card, mobile menu |
| Focus of action | `--glow` | Hovered primary button, focused search, step pulse |

Never put a shadowed card inside a card. Recess the inner one.

### Components

| Component | Rule |
|---|---|
| Header | Sticky, `--glass`, `blur(16px)`. Static when the viewport is very short or text is very large |
| Primary button | Accent fill, top highlight, one light sweep on hover. One per view region |
| Button | 2.75rem high (2.35rem in `.compact`), sinks 1px when pressed |
| Select | `appearance: none`, chevron drawn with one `conic-gradient` in `currentColor` |
| Tabs | Recessed tray, raised selected tab, `aria-pressed` as before |
| Chip | `.chip` for status, `.chip.code` for IDs. `data-status` colors it. Text always states the status |
| Meter | `<span class="meter" aria-hidden><i style="--p:0.4"></i></span>`. The number must be in text next to it |
| Code and terminal | Dark palette in both themes: `.nocturne`, `.console`, `.notes pre` |
| Quiz option | Whole row is the target. The selected row gets an accent border |

---

## 4. Motion

Motion shows cause and effect in the simulator. Everything else is a response to the pointer.

| Effect | Where | Timing |
|---|---|---|
| Dial turns 18° | `.dial`, `--turn` = demo step | 0.9s |
| Dashes flow along the connector data just crossed | `.connector.live`: step 2 (add), step 4 (commit) | 0.7s × 4, then stops |
| Letter settles into the changed card | `.changed b` | 0.42s spring |
| Ring around the changed card | `.sheet.changed::after` | 0.9s × 2 |
| Timeline, meter and step track fill | `scaleX(var(--p))` | 0.35–0.5s |
| Card lift, border color, pointer light | `.hoverable`, `[data-spot]` | 0.24s |
| Button press | `translateY(1px)` | 0.14s |
| Canvas glow on each lab step | `data-pulse` 0/1 swaps two identical keyframes, which restarts the animation without a remount | 0.7s |
| Entrance | `.enter > *`, 0.8rem rise, 45ms stagger, at most 5 delays | 0.36s |
| Dialog and drawer | Rise or slide in | 0.16s |

Rules:

- **Never fade text.** axe measures contrast mid-animation, so an `opacity` entrance is a random failure. Entrances use `transform` only. Only text-free pseudo-elements may fade.
- Animate `transform`, `opacity`, `box-shadow` and `border-color` only.
- Nothing loops forever. Playwright waits for an element to stop moving before it clicks, and WCAG 2.2.2 limits motion to 5 seconds.
- Keep the dialog at or under 0.2s. Every prediction step in every test waits for it.
- Dialogs close at once. React unmounts them and tests expect `dialog[open]` to be gone.

**Pointer light.** `useSpotlight()` runs once in `Shell`. One passive listener, one write per frame, skipped on touch and reduced motion. Add `data-spot` to a card and it works. `.hero` is a `data-spot` as well, and its light is drawn on `.sky`.

**Reduced motion.** Both `prefers-reduced-motion` and `data-motion="reduced"` stop all animation and transitions, including `::before`, `::after` and `::backdrop`. The old in-app setting missed pseudo-elements. They also set `--lift` and `--press` to 0. New hover movement must use those tokens.

---

## 5. Pages

### Shell

- Order: skip link, header, notices, `main`, dialog. Footer goes after `main`.
- Navigation collapses under 68rem into a panel below the header. The `Menu` button is unchanged.
- **The footer has no navigation links.** Tests find `Progres` and `Settings` by exact link name and fail on a duplicate.

### Home

```
[emblem NALAR | full name]   nav pills                Glosarium  ID/EN  theme
 Navigasi Algoritma, …       ┌ index.html  F01          Langkah 2 / 4 ┐
 Apa yang berubah            │ [Working] ┄┄> [Staging] ┄┄> [HEAD]     │  dial behind
 setelah git add?            │ ━━━━━━━━━━━━━──────────  timeline      │
 [Coba satu langkah] Buka lab│ <h1>…</h1>  explanation                │
                             └────────────────────────────────────────┘
 [ 41 modul | 6 bidang | 16 jam | 0 tuntas ]
 Jelajahi bidang                                        ( search      o )
 [ A · wide          ] [ B ] [ C ]
 [ D ] [ E ] [ F · wide          ]
```

- `.figure` gets `nocturne`. F01 moves from the eyebrow to a chip in the figure head, because it describes the demo.
- Stats are computed from `catalog` and saved progress. Do not hard-code them or add invented ones such as user counts.
- A is wide because it has no prerequisite. F is wide because it holds the demo. Wide cards list five modules, others three.
- The dial is hidden under 58rem, where it would cross the text.

### Explore

- Filter card, count, then `.cards` with `auto-fill minmax(20rem, 1fr)`.
- Card: ID chip and status chip, `h2`, domain, level and estimate, link. `.stretch` makes the whole card clickable with one real link.
- The filter card is not sticky. On a phone it would cover half the screen, and the URL already keeps the filters.
- The link text includes the module ID for screen readers, so 41 links are not all "Buka lab".

### Paths

Two columns: goal, prerequisites, meter and next step on the left, a numbered route on the right. Completed stops turn green. The number stays, and the check icon in the link carries the meaning.

### Challenges

Same grid as Explore. Chips: module ID, level, `Lulus` when passed.

### Lab

- Title bar card: ID chip, `h1`, status chip, scenario, actions.
- Canvas card, then controls card with counter and step track, then tools. Notes sit in a sticky card on the right.
- F01: three recessed boards, dotted graph, dark terminal, diff with tinted lines.
- Other simulators: `.lab-canvas` is the card, `.viz-board` is recessed. When a board is a single `.box`, its own frame is removed.
- One column under 68rem. Terminal, Berkas and Diff become tabs under 44rem.
- Do not make the controls sticky. They are a grid item, so sticky has no room to move, and moving them before the canvas would break the reading order.

### Progress

- Stat strip inside the summary card, then bookmarks, history and backup as cards.
- The strip is `aria-hidden`. The original sentence stays for screen readers and tests, with class `sr`.
- Record titles stay plain text, not links (see section 6).

### Settings and About

`.reading` column, 48rem, one card per topic. About opens with the NALAR card. Text is unchanged.

### Glossary and dialogs

Drawer: 28rem, rounded left corners, hairline between terms. Dialog: 34rem. Backdrop: dark with a 3px blur.

---

## 6. Compatibility checklist

### Text and names

- [ ] Shell: `Lewati ke konten`, `Glosarium`, `Tema gelap`, `Tema terang`, `ID/EN — English`, `ID/EN — Bahasa Indonesia`, `Menu`, and nav links `Beranda`, `Jelajahi`, `Jalur`, `Tantangan`, `Progres`, `Pengaturan`, `Tentang` (English: `Settings`)
- [ ] Home: `Apa yang berubah …` / `What changes after …`, `Coba satu langkah`, `Coba lagi`, searchbox `Cari modul`, button `Cari`
- [ ] Explore: `Jelajahi modul`, `41 / 41 modul`, combobox `Bidang`, `Reset filter` / `Reset filters`
- [ ] Lab controls: `Maju` / `Next`, `Reset`, `Urungkan`, `Penanda` with `aria-pressed`, `Buka glosarium`
- [ ] Lab notes: `Latihan`, `Periksa Jawaban`, `Petunjuk 1`, `Lulus` label, `Kirim kuis`, `Ulangi kuis`, `Skor · 100%`, `Terbaik 100%`
- [ ] Prediction dialog: `Prediksi sebelum commit`, `A` `B` `C`, `Jalankan dan lihat hasil`
- [ ] F01: `Perintah Git`, log `Riwayat terminal`, `Bandingkan`, `Nama berkas`, `Buat`, `Editor · index.html`, `Simpan perubahan`, tabs `Terminal` `Berkas` `Diff`, heading `Diff`
- [ ] Progress: `Progres saya`, `Ekspor JSON`, `Impor JSON`, `Atau tempel JSON`, `Reset progres lokal`, `Batal`, `Ya, hapus`, `Belum ada penanda.`, `Belum ada aktivitas.`, `Modul diimpor · n`, `Impor gagal`, `Kuis terbaik 100%`
- [ ] Settings: `Layanan belum dikonfigurasi`, `Lanjutkan sebagai tamu`, `Sinkronkan sekarang`, `Gunakan cloud`, `Keluar`, `Saya setuju …`, `Tersinkron`
- [ ] Other: drawer named `Glosarium`, searchbox `Cari istilah`, `Istilah tidak ditemukan`, `Tutup`, `404`, `Kembali ke beranda`, loading texts starting with `Memuat` / `Loading`

### Selectors

- [ ] `main#main` with `tabIndex={-1}`, `html[lang]`, `html[data-theme]`
- [ ] `.figurehead .mono`: exactly one, text exactly `Langkah n / 4`
- [ ] `.sheet`: exactly three, each with exactly one `<b>`. `.sheet.changed`: exactly one after each step
- [ ] `.annotation`
- [ ] `.controls .mono`: the counter must be the first one, format `n/m`
- [ ] `.labtitle` contains the status text. `.snapshots b`: third one is HEAD
- [ ] `.canvas`, `.lab-canvas`, `.mobiletools`, `section.box`, `log pre.error`
- [ ] `aside h2`, `aside dl`, `aside fieldset`, `fieldset p.pass`, `aside p.pass`, `aside div.pass[aria-live]`
- [ ] `dialog[open]`, `drawer dt`
- [ ] Routes and hash URLs: `/`, `/explore?q=&domain=`, `/paths`, `/challenges`, `/lab/:id?tab=&challenge=&preset=`, `/progress`, `/settings`, `/about`

### Traps found while prototyping

- [ ] **Explore has one `p[aria-live]` in `main`.** A second live paragraph breaks the count test
- [ ] **Home has one searchbox.** Do not add a search field to the header
- [ ] **`Sorting` appears once on Explore**, so no tag or variant chips that repeat a title
- [ ] **On Progress, the first `<section>` in `main` contains `1 latihan lulus`** inside a single text node. Splitting it into `<b>1</b> latihan lulus` breaks the unit test
- [ ] **Do not label a stat `Pelajaran selesai`.** The history already shows that text and the test expects one match
- [ ] **Progress records keep the exact classes `row spread ruled`** and are not links. The bookmark link must be the only link with the module's name
- [ ] **History items end with the reference ID.** Put nothing after it. The list stays an `<ol>`
- [ ] **`role="list"` on `<ol>` fails oxlint.** Use `list-style-type: ''` instead
- [ ] With a sticky header, some full-page screenshots show the header mid-page, because the test scrolled before capturing. That is a capture artifact

### Responsive and text size

- [ ] Layout breakpoints are `@container shell (…rem)`, not `@media (…em)`. `em` in a media query ignores the page's font size, so 200% text on a laptop used to keep the desktop layout. Container `rem` follows it
- [ ] Breakpoints: 84, 68, 58, 44, 38 and 20rem
- [ ] Every grid column is `minmax(0, 1fr)` or `minmax(min(100%, Xrem), 1fr)`
- [ ] Full-bleed backgrounds use `100cqi`, never `100vw`, which includes the scrollbar
- [ ] Wide content scrolls inside its own box, and that box has `tabIndex={0}`
- [ ] No fixed heights on anything that holds text

### Accessibility

- [ ] Focus: 3px `--accent` outline, 3px offset. Never `outline: none` without a replacement
- [ ] `scroll-padding-top` clears the sticky header, so focused items are not hidden behind it
- [ ] Controls at least 2.35rem, so above the 24px minimum
- [ ] Color never carries meaning alone: changed, passed and domain all have text or an icon
- [ ] Decoration is `aria-hidden`: `.sky`, connectors, meters, step track, emblem
- [ ] `forced-colors` and `prefers-reduced-transparency` blocks stay in
- [ ] Known and unchanged: axe reports moderate `heading-order` in labs, because board `h3`s come before the notes `h2`. The suite only fails on serious and critical

### Budget and security

- [ ] No new dependency. Home JS stays near 120 KiB
- [ ] No external font, image, script or icon file. CSP is unchanged
- [ ] CSS only draws gradients, masks and inline SVG

---

## Appendix A: `src/styles/tokens.css` (new)

````css
/* NALAR tokens. Palettes hold raw colors only. Everything derived sits in the shared block below,
   because a var() inside a custom property resolves where it is declared, not where it is used. */
:root {
  color-scheme: light;
  --canvas: #eef2f7;
  --surface: #ffffff;
  --surface-raised: #ffffff;
  --panel: #e6ecf4;
  --glass: rgb(248 250 253 / 0.9);
  --ink: #101a2c;
  --muted: #4a5870;
  --line: #d3dbe7;
  --border-strong: #75839a;
  --accent: #1a4fc4;
  --accent-hover: #143f9f;
  --on-accent: #ffffff;
  --warm: #b8690a;
  --warm-soft: #f8eddd;
  --alert: #8f3d06;
  --danger: #a92419;
  --green: #17683f;
  --dom-a: #1f55c9;
  --dom-b: #a2440c;
  --dom-c: #0a686f;
  --dom-d: #a02a70;
  --dom-e: #506709;
  --dom-f: #6440bd;
  --shade: 24 42 78;
  --edge-light: rgb(255 255 255 / 0.9);
}
:root[data-theme='dark'],
.nocturne,
.console,
.notes pre {
  color-scheme: dark;
  --canvas: #0a1120;
  --surface: #121b2e;
  --surface-raised: #1a253c;
  --panel: #1c2840;
  --glass: rgb(12 19 35 / 0.9);
  --ink: #edf2fb;
  --muted: #a9b7cf;
  --line: #2b3a56;
  --border-strong: #7486a6;
  --accent: #8fb5ff;
  --accent-hover: #b0cbff;
  --on-accent: #0a1733;
  --warm: #f0ae4e;
  --warm-soft: #352913;
  --alert: #ffb877;
  --danger: #ff9c8f;
  --green: #74dba6;
  --dom-a: #8fb5ff;
  --dom-b: #ffad7d;
  --dom-c: #6cd5db;
  --dom-d: #ff9fcf;
  --dom-e: #c3d66b;
  --dom-f: #c5b3ff;
  --shade: 0 4 14;
  --edge-light: rgb(255 255 255 / 0.07);
}
:root,
.nocturne,
.console,
.notes pre {
  --accent-soft: color-mix(in srgb, var(--accent) 11%, var(--surface));
  --green-soft: color-mix(in srgb, var(--green) 11%, var(--surface));
  --grid: color-mix(in srgb, var(--accent) 8%, transparent);
  --shadow-sm: 0 1px 2px rgb(var(--shade) / 0.1), inset 0 1px 0 var(--edge-light);
  --shadow-md: 0 1px 2px rgb(var(--shade) / 0.08), 0 8px 20px -8px rgb(var(--shade) / 0.22),
    inset 0 1px 0 var(--edge-light);
  --shadow-lg: 0 2px 4px rgb(var(--shade) / 0.1), 0 28px 56px -18px rgb(var(--shade) / 0.42),
    inset 0 1px 0 var(--edge-light);
  --glow: 0 0 0 1px color-mix(in srgb, var(--accent) 55%, transparent),
    0 10px 28px -10px color-mix(in srgb, var(--accent) 60%, transparent);
  /* Names the 41 simulators already use. Keep them. */
  --blue: var(--accent);
  --orange: var(--warm);
  --onblue: var(--on-accent);
  --edge: var(--border-strong);
}
[data-domain='A'] { --domain: var(--dom-a); }
[data-domain='B'] { --domain: var(--dom-b); }
[data-domain='C'] { --domain: var(--dom-c); }
[data-domain='D'] { --domain: var(--dom-d); }
[data-domain='E'] { --domain: var(--dom-e); }
[data-domain='F'] { --domain: var(--dom-f); }
[data-domain] {
  --domain-soft: color-mix(in srgb, var(--domain) 11%, var(--surface));
}
:root {
  --sans: 'Aptos', 'Segoe UI Variable Text', 'Segoe UI', system-ui, -apple-system, 'Roboto', sans-serif;
  --display: 'Bahnschrift', 'DIN Alternate', 'Avenir Next', 'Segoe UI Variable Display', 'Segoe UI', system-ui,
    sans-serif;
  --mono: 'Cascadia Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
  --r-sm: 0.5rem;
  --r-md: 0.8rem;
  --r-lg: 1.25rem;
  --s1: 0.25rem;
  --s2: 0.5rem;
  --s3: 0.75rem;
  --s4: 1rem;
  --s5: 1.5rem;
  --s6: 2.25rem;
  --s7: 3.5rem;
  --header-h: 4.25rem;
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --lift: -3px;
  --press: 1px;
}
````

## Appendix B: `src/styles/index.css` (replace)

````css
@import './tokens.css';
@import './lab.css';

/* ---------- 1. Base ---------- */
:root {
  font-family: var(--sans);
  background: var(--canvas);
  color: var(--ink);
  line-height: 1.6;
  scroll-padding-top: calc(var(--header-h) + 1rem);
}
:root[data-scale='large'] {
  font-size: 125%;
}
:root[data-presentation='true'] {
  font-size: 135%;
  --muted: var(--ink);
}
* {
  box-sizing: border-box;
  min-width: 0;
}
/* Layout breakpoints are container queries in rem, so 200% text gets the compact layout too. */
#root {
  container: shell / inline-size;
  min-height: 100dvh;
}
body,
h1,
h2,
h3,
dd,
dl,
pre {
  margin: 0;
}
body {
  overflow-wrap: anywhere;
}
.nocturne,
.console,
.notes pre {
  background: var(--surface);
  color: var(--ink);
}
h1,
h2,
h3,
.display {
  font-family: var(--display);
  line-height: 1.15;
  text-wrap: balance;
  letter-spacing: -0.018em;
  font-weight: 650;
}
h1 {
  font-size: clamp(1.9rem, 1.3rem + 2.4vw, 2.9rem);
  margin-bottom: var(--s5);
}
h2 {
  font-size: 1.5rem;
  margin: 0.5rem 0;
}
h3 {
  font-size: 1.1rem;
  margin: 0.6rem 0;
}
p {
  margin: 0.75em 0 1em;
}
small,
time {
  color: var(--muted);
  font-size: 0.87rem;
}
li {
  margin: 0.45rem 0;
}
ul,
ol {
  padding-inline-start: 1.6rem;
}
li::marker {
  font-family: var(--mono);
  color: var(--accent);
}
code,
pre,
.mono,
textarea {
  font-family: var(--mono);
}
code,
pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.mono,
time,
td,
.num {
  font-variant-numeric: tabular-nums;
}
code,
.blue {
  color: var(--accent);
}
.error,
.remove,
.notice {
  color: var(--alert);
}
.pass,
.add,
.checked {
  color: var(--green);
}
.pass {
  font-weight: 600;
}
dt {
  font-weight: 700;
  margin-bottom: 0.3rem;
}
dd {
  margin-bottom: 0.75rem;
}
::selection {
  background: var(--accent);
  color: var(--on-accent);
}
a {
  color: var(--accent);
  font-weight: 650;
  text-underline-offset: 0.23em;
  text-decoration-thickness: 1px;
}
a:hover {
  text-decoration: underline;
}
a.row,
a.brand,
a.card,
nav a {
  text-decoration: none;
}
:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}
svg.lucide {
  width: 1.18em;
  height: 1.18em;
  stroke-width: 1.9;
  flex: none;
  vertical-align: middle;
}

/* ---------- 2. Layout helpers ---------- */
.row,
.eyebrow,
.brand,
.sheet small,
.snapshot small,
.pass {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}
.full {
  width: 100%;
}
.grow {
  flex: 1 1 10rem;
}
.spread {
  justify-content: space-between;
}
.compact {
  gap: 0.35rem;
}
.compact button,
.compact select {
  min-height: 2.35rem;
  padding-block: 0.4rem;
}
.compact button {
  padding-inline: 0.6rem;
}
.stack {
  display: grid;
  gap: 0.5rem;
}
.ruled + .ruled {
  border-top: 1px solid var(--line);
}
.ruled {
  padding-block: 0.9rem;
}
.scroll,
.graphscroll {
  overflow: auto;
}
.split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s4);
}
.skip,
.sr {
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
.skip:focus {
  inset: 0.75rem auto auto 0.75rem;
  z-index: 60;
  width: auto;
  height: auto;
  background: var(--surface-raised);
  border-radius: var(--r-sm);
  box-shadow: var(--shadow-lg);
  padding: 0.8rem 1.1rem;
}
main,
.mast,
.colophon {
  width: min(100% - 2rem, 77rem);
  margin-inline: auto;
}
main {
  padding-block: var(--s6) var(--s7);
}
main:focus {
  outline: none;
}
.pagehead {
  max-width: 48rem;
  margin-bottom: var(--s5);
}
.pagehead h1 {
  margin-bottom: 0.5rem;
}
.pagehead p {
  color: var(--muted);
  font-size: 1.06rem;
  margin: 0;
}

/* ---------- 3. Controls ---------- */
button,
a,
input,
select,
textarea,
summary {
  touch-action: manipulation;
}
button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  border-radius: var(--r-sm);
  min-height: 2.75rem;
  padding: 0.5rem 0.8rem;
  max-width: 100%;
}
select,
input[type='checkbox'],
input[type='radio'],
button,
summary {
  cursor: pointer;
}
button {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-weight: 600;
  font-size: 0.92rem;
  line-height: 1.3;
  background: linear-gradient(var(--surface-raised), var(--surface));
  box-shadow: var(--shadow-sm);
  transition:
    transform 0.14s var(--ease),
    box-shadow 0.18s var(--ease),
    border-color 0.14s;
}
button:hover:not(:disabled) {
  border-color: var(--accent);
  box-shadow: var(--shadow-md);
}
button:active:not(:disabled) {
  transform: translateY(var(--press));
  box-shadow: none;
}
button[aria-pressed='true'] {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
}
button:disabled {
  opacity: 0.5;
  box-shadow: none;
  cursor: default;
}
button.primary,
.cta {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: var(--accent);
  color: var(--on-accent);
  border-color: transparent;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.28),
    var(--shadow-md);
}
button.primary:hover:not(:disabled) {
  background: var(--accent-hover);
  border-color: transparent;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.28),
    var(--glow);
}
/* One pass of light on hover. It sits under the label and never loops. */
button.primary::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 -60%;
  width: 45%;
  z-index: -1;
  transform: skewX(-18deg);
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.16), transparent);
}
button.primary:hover:not(:disabled)::before {
  transform: translateX(420%) skewX(-18deg);
  transition: transform 0.6s var(--ease);
}
button.danger {
  background: var(--danger);
  color: var(--surface);
  border-color: transparent;
}
input::placeholder,
textarea::placeholder {
  color: var(--muted);
  opacity: 1;
}
input:hover,
select:hover,
textarea:hover {
  border-color: var(--accent);
}
input:not([type='checkbox'], [type='radio'], [type='range']):focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline-offset: 0;
  border-color: var(--accent);
}
select {
  appearance: none;
  text-overflow: ellipsis;
  white-space: normal;
  padding-inline-end: 2.2rem;
  background-image: conic-gradient(from -45deg at 50% 100%, currentColor 90deg, transparent 0);
  background-position: right 0.85rem center;
  background-size: 0.7rem 0.35rem;
  background-repeat: no-repeat;
}
option {
  background: var(--surface);
  color: var(--ink);
}
input[type='checkbox'],
input[type='radio'] {
  accent-color: var(--accent);
  width: 1.2rem;
  height: 1.2rem;
  min-height: 0;
  margin: 0 0.6rem 0 0;
  vertical-align: middle;
  flex: none;
}
input[type='file'] {
  padding: 0.4rem;
  border-style: dashed;
}
::file-selector-button {
  font: 600 0.88rem var(--sans);
  color: var(--accent);
  background: var(--accent-soft);
  border: 0;
  border-radius: calc(var(--r-sm) - 0.15rem);
  padding: 0.45rem 0.8rem;
  margin-inline-end: 0.7rem;
  cursor: pointer;
}
label {
  display: block;
  font-weight: 600;
  margin: 1rem 0;
}
label select,
label textarea,
label input:not([type='checkbox'], [type='radio']) {
  display: block;
  width: 100%;
  margin-top: 0.35rem;
  font-weight: 400;
}
textarea {
  resize: vertical;
}

/* ---------- 4. Card, chip, meter ---------- */
.card {
  position: relative;
  isolation: isolate;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  padding: var(--s5);
  color: var(--ink);
}
/* Pointer light. [data-spot] cards receive --mx and --my from useSpotlight(). */
[data-spot]::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    17rem circle at var(--mx, 50%) var(--my, 0%),
    color-mix(in srgb, var(--domain, var(--accent)) 14%, transparent),
    transparent 72%
  );
  transition: opacity 0.25s;
}
.hoverable {
  transition:
    transform 0.24s var(--ease),
    box-shadow 0.24s var(--ease),
    border-color 0.18s;
}
@media (hover: hover) {
  [data-spot]:hover::before {
    opacity: 1;
  }
  .hoverable:hover {
    transform: translateY(var(--lift));
    border-color: var(--domain, var(--accent));
    box-shadow: var(--shadow-lg);
  }
}
.hoverable:focus-within {
  border-color: var(--domain, var(--accent));
}
.eyebrow {
  font: 650 0.9rem/1.4 var(--display);
  color: var(--domain, var(--accent));
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  width: fit-content;
  padding: 0.2rem 0.6rem;
  border-radius: 99rem;
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.45;
  color: var(--muted);
  background: var(--panel);
}
.chip.code {
  font-family: var(--mono);
  border-radius: 0.4rem;
  color: var(--domain, var(--accent));
  background: var(--domain-soft, var(--accent-soft));
}
.chip[data-status='completed'] {
  color: var(--green);
  background: var(--green-soft);
}
.chip[data-status='in_progress'],
.chip[data-status='opened'] {
  color: var(--accent);
  background: var(--accent-soft);
}
.meter {
  display: block;
  height: 0.45rem;
  border-radius: 99rem;
  overflow: hidden;
  background: var(--panel);
  box-shadow: inset 0 0 0 1px var(--line);
}
.meter > i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--domain, var(--accent));
  transform: scaleX(var(--p, 0));
  transform-origin: left;
  transition: transform 0.5s var(--ease);
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
  gap: var(--s4);
}
.cards > .card {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1.25rem;
}
.cards h2 {
  font-size: 1.22rem;
  margin: 0;
}
.cards p {
  margin: 0;
  color: var(--muted);
}
.cards .foot {
  margin-top: auto;
  padding-top: 0.5rem;
}
/* One real link per card, stretched over it. */
.stretch::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: var(--r-lg);
}

/* ---------- 5. Header, notices, footer ---------- */
header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--glass);
  backdrop-filter: blur(16px) saturate(1.5);
  border-bottom: 1px solid var(--line);
}
.mast {
  min-height: var(--header-h);
  gap: 1.1rem;
  padding-block: 0.4rem;
}
.brand {
  flex-wrap: nowrap;
  gap: 0.6rem;
  color: var(--ink);
}
.brand:hover {
  text-decoration: none;
}
.emblem {
  width: 2.1rem;
  height: 2.1rem;
  flex: none;
}
.emblem .needle {
  transform-origin: 14px 14px;
  transition: transform 0.5s var(--spring);
}
.brand:hover .needle {
  transform: rotate(8deg);
}
.wordmark {
  font: 700 1.4rem/1 var(--display);
  letter-spacing: 0.07em;
}
.brand small {
  display: none;
  max-width: 11.5rem;
  font: 500 0.75rem/1.3 var(--display);
  border-left: 1px solid var(--line);
  padding-left: 0.7rem;
}
nav {
  display: flex;
  gap: 0.15rem;
}
nav a {
  font-size: 0.93rem;
  font-weight: 600;
  padding: 0.5rem 0.75rem;
  color: var(--muted);
  border-radius: 99rem;
}
nav a:hover {
  color: var(--ink);
  background: var(--panel);
  text-decoration: none;
}
nav a.active {
  color: var(--accent);
  background: var(--accent-soft);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent);
}
.utility {
  margin-left: auto;
  gap: 0.2rem;
}
.utility button {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
  padding: 0.45rem 0.6rem;
  color: var(--muted);
  gap: 0.3rem;
}
.utility button:hover:not(:disabled) {
  color: var(--ink);
  background: var(--panel);
  border-color: transparent;
}
.menu,
.mobiletools,
button.graph-toggle {
  display: none;
}
.notice {
  width: min(100% - 2rem, 77rem);
  margin: 0.75rem auto 0;
  background: var(--warm-soft);
  border: 1px solid color-mix(in srgb, var(--warm) 45%, transparent);
  border-radius: var(--r-md);
  justify-content: center;
  padding: 0.6rem 1rem;
  font-size: 0.93rem;
}
.colophon {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  border-top: 1px solid var(--line);
  padding-block: 1.4rem 2rem;
  color: var(--muted);
  font-size: 0.88rem;
}
.colophon strong {
  font: 700 1rem var(--display);
  letter-spacing: 0.07em;
  color: var(--ink);
}
.boot {
  min-height: 100dvh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 0.8rem;
  padding: 1.5rem;
  text-align: center;
  color: var(--muted);
}
.boot .emblem {
  width: 4rem;
  height: 4rem;
}
.boot .needle {
  animation: seek 1.6s var(--spring) 3;
}
.boot strong {
  font: 700 1.6rem/1 var(--display);
  letter-spacing: 0.07em;
  color: var(--ink);
}

/* ---------- 6. Home ---------- */
.hero {
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
  gap: var(--s6);
  align-items: center;
  margin-top: calc(-1 * var(--s6));
  padding-block: 3.25rem 3.75rem;
}
/* The hero is a [data-spot] too, but .sky draws its light instead of the card sheen. */
.hero::before {
  content: none;
}
/* Full-bleed backdrop. 100cqi excludes the scrollbar, so it cannot cause sideways scroll. */
.sky {
  position: absolute;
  inset-block: 0;
  left: 50%;
  width: 100cqi;
  margin-left: -50cqi;
  z-index: -1;
  overflow: clip;
  pointer-events: none;
  background:
    radial-gradient(34rem circle at var(--mx, 74%) var(--my, 38%), color-mix(in srgb, var(--accent) 17%, transparent), transparent 70%),
    radial-gradient(30rem circle at 8% 110%, color-mix(in srgb, var(--warm) 11%, transparent), transparent 70%),
    radial-gradient(color-mix(in srgb, var(--accent) 24%, transparent) 1px, transparent 1.4px) 0 0 / 1.4rem 1.4rem;
  mask-image: linear-gradient(#000 72%, transparent);
}
/* Graduated instrument dial. It turns one bearing each time the demo advances a step. */
.dial {
  position: absolute;
  top: 50%;
  left: 69%;
  width: 54rem;
  aspect-ratio: 1;
  border-radius: 50%;
  translate: -50% -50%;
  rotate: calc(var(--turn, 0) * 18deg);
  transition: rotate 0.9s var(--ease);
  background:
    repeating-conic-gradient(color-mix(in srgb, var(--accent) 62%, transparent) 0 0.35deg, transparent 0.35deg 18deg),
    repeating-conic-gradient(color-mix(in srgb, var(--accent) 34%, transparent) 0 0.2deg, transparent 0.2deg 3.6deg);
  mask-image: radial-gradient(closest-side, transparent 94.6%, #000 94.8%);
}
.fullname {
  margin: 0;
  font: 600 1.02rem/1.45 var(--display);
  color: var(--muted);
}
.fullname span {
  display: inline-block;
}
.fullname span::first-letter {
  color: var(--accent);
  font-weight: 700;
}
.intro h1 {
  font-size: clamp(2.35rem, 1.2rem + 3.6vw, 4rem);
  line-height: 1.04;
  margin: 1rem 0;
  text-wrap: pretty;
}
.intro h1 code {
  font-size: 0.9em;
  letter-spacing: -0.05em;
  white-space: nowrap;
}
.intro p:not(.fullname) {
  color: var(--muted);
  max-width: 38ch;
  font-size: 1.12rem;
  margin-bottom: 1.6rem;
}
.intro .row {
  gap: 0.6rem 1.2rem;
}
.intro a.row {
  gap: 0.3rem;
  min-height: 2.75rem;
}
.intro button {
  min-height: 3.2rem;
  padding-inline: 1.35rem;
  font-size: 1.03rem;
}
.figure {
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}
.figurehead {
  border-bottom: 1px solid var(--line);
  background: var(--surface-raised);
  padding: 0.75rem 1.2rem;
  font-size: 0.92rem;
}
.figurehead svg {
  color: var(--accent);
}
.paper {
  background-image: radial-gradient(color-mix(in srgb, var(--accent) 20%, transparent) 1px, transparent 1.3px);
  background-size: 1.1rem 1.1rem;
}
.figure .paper {
  background-color: var(--canvas);
  padding: 2rem 5% 1.4rem;
}
.homeareas {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11%;
}
.sheet {
  position: relative;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: linear-gradient(var(--surface-raised), var(--surface));
  box-shadow: var(--shadow-md);
  padding: 1rem 0.35rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  text-align: center;
}
.sheet .row,
.sheet small {
  justify-content: center;
  font-weight: 600;
  font-size: 0.88rem;
  gap: 0.32rem;
}
.sheet b {
  font: 700 3.6rem/1.25 var(--mono);
  color: var(--accent);
}
.sheet .connector {
  position: absolute;
  top: calc(50% - 0.5rem);
  left: calc(100% + 3%);
  height: 1rem;
  width: 30%;
  color: var(--border-strong);
  overflow: visible;
}
.connector path {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
.connector .wire {
  stroke-dasharray: 4 5;
}
.connector.live {
  color: var(--warm);
}
.connector.live .wire {
  animation: flow 0.7s linear 4;
}
.changed {
  border-color: var(--warm);
  background: var(--warm-soft);
}
.changed small,
.changed b,
.changed strong {
  color: var(--alert);
}
.changed b {
  animation: settle 0.42s var(--spring);
}
.sheet.changed::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: 0 0 0 2px var(--warm);
  opacity: 0;
  animation: ring 0.9s ease-out 2;
}
.timeline {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.35rem;
  text-align: center;
  margin-top: 1.8rem;
  padding-top: 0.9rem;
  color: var(--muted);
  font: 0.84rem var(--mono);
}
.timeline::before,
.timeline::after {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 0.28rem;
  border-radius: 99rem;
  background: var(--line);
}
.timeline::after {
  background: var(--green);
  transform: scaleX(var(--p, 0));
  transform-origin: left;
  transition: transform 0.5s var(--ease);
}
.annotation {
  padding: 1.1rem 1.4rem;
  border-top: 1px solid var(--line);
  min-height: 7.2rem;
  font-size: 0.97rem;
}
.annotation strong {
  display: block;
  margin-bottom: 0.35rem;
  color: var(--alert);
}
.continue {
  position: relative;
  justify-content: space-between;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-md);
  padding: 0.95rem 1.2rem;
  margin-bottom: var(--s4);
}
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr));
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
}
.stats > div {
  padding: 1.05rem 1.3rem;
  /* Dividers that survive wrapping: the first column's and first row's lines are clipped. */
  box-shadow: -1px -1px 0 var(--line);
}
.stats dt,
.stats span {
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--muted);
  margin: 0;
}
.stats dd,
.stats b {
  display: block;
  font: 650 2rem/1.15 var(--display);
  font-variant-numeric: tabular-nums;
  margin: 0;
}
/* Inside a card the strip is a recessed tray, not a second card. */
.card .stats {
  background: var(--canvas);
  border-radius: var(--r-md);
  box-shadow: none;
}
.directory {
  padding-top: var(--s7);
}
.directory h2 {
  font-size: clamp(1.7rem, 1.3rem + 1.2vw, 2.3rem);
  margin: 0;
}
.search {
  width: min(26rem, 100%);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 99rem;
  box-shadow: var(--shadow-sm);
  gap: 0;
  flex-wrap: nowrap;
  padding: 0.2rem;
}
.search:focus-within {
  border-color: var(--accent);
  box-shadow: var(--glow);
}
.search input,
.search button {
  border: 0;
  background: transparent;
  box-shadow: none;
  border-radius: 99rem;
}
.search input {
  flex: 1;
  padding-inline: 1rem;
}
.search button {
  background: var(--accent-soft);
  color: var(--accent);
  aspect-ratio: 1;
  padding: 0;
}
.domains {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--s4);
  margin: 1.4rem 0 1.5rem;
}
.domains a {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1.25rem;
  font-weight: 500;
}
.domains a:hover {
  text-decoration: none;
}
.domains .wide-card {
  grid-column: span 2;
}
.tile {
  display: grid;
  place-items: center;
  width: 2.9rem;
  height: 2.9rem;
  border-radius: 0.75rem;
  font-size: 1.35rem;
  color: var(--domain);
  background: var(--domain-soft);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--domain) 28%, transparent);
}
.domains strong {
  font: 650 1.2rem/1.25 var(--display);
  margin-top: 0.6rem;
}
.domains .topics {
  color: var(--muted);
  font-size: 0.92rem;
  line-height: 1.5;
}
.domains .foot {
  margin-top: auto;
  padding-top: 0.9rem;
  display: grid;
  gap: 0.45rem;
}
.domains a > .row > svg {
  color: var(--muted);
}

/* ---------- 7. Catalog, paths ---------- */
.filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 10.5rem), 1fr));
  gap: 0.8rem;
  align-items: end;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  padding: 1rem;
}
.filters label {
  margin: 0;
  font-size: 0.88rem;
  color: var(--muted);
}
.filters label :is(input, select) {
  color: var(--ink);
  font-size: 1rem;
}
.filters + .cards {
  margin-top: var(--s4);
}
.count {
  color: var(--muted);
  font-weight: 600;
  margin: 1.1rem 0 0.8rem;
}
.paths {
  display: grid;
  gap: var(--s4);
}
.path {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--s6);
}
.path .meter {
  margin-top: 0.4rem;
}
.route {
  list-style-type: ''; /* Safari keeps list semantics with '' but not with none */
  margin: 0;
  padding: 0;
  counter-reset: stop;
}
.route li {
  position: relative;
  counter-increment: stop;
  margin: 0;
  padding: 0.35rem 0 0.75rem 2.9rem;
}
.route li::before {
  content: counter(stop);
  position: absolute;
  left: 0;
  top: 0.15rem;
  width: 2rem;
  height: 2rem;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font: 700 0.86rem var(--mono);
  color: var(--domain);
  background: var(--domain-soft);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--domain) 45%, transparent);
}
.route li:not(:last-child)::after {
  content: '';
  position: absolute;
  left: calc(1rem - 1px);
  top: 2.4rem;
  bottom: 0.05rem;
  width: 2px;
  background: var(--line);
}
.route li.done::before {
  color: var(--surface);
  background: var(--green);
  box-shadow: none;
}
.route li.done::after {
  background: var(--green);
}

/* ---------- 8. Reading pages, progress, dialogs ---------- */
.reading {
  max-width: 48rem;
  margin: auto;
  display: grid;
  gap: var(--s4);
}
.reading h1 {
  margin-bottom: 0.4rem;
}
.reading .card > :last-child,
.sections .card > :last-child {
  margin-bottom: 0;
}
.reading h2,
.sections h2 {
  font-size: 1.3rem;
  margin: 0 0 0.6rem;
}
.sections {
  display: grid;
  gap: var(--s4);
}
.acronym {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.4rem), 1fr));
  gap: 0.7rem;
  list-style: none;
  padding: 0;
  margin: 1.1rem 0;
}
.acronym li {
  margin: 0;
  padding: 0.8rem 0.9rem;
  background: var(--canvas);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  font: 600 1rem/1.3 var(--display);
}
.acronym li::first-letter {
  color: var(--accent);
  font-size: 1.7em;
  font-weight: 700;
}
dialog {
  background: var(--surface);
  border: 1px solid var(--line);
  color: var(--ink);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-lg);
  padding: var(--s5);
  width: min(92vw, 34rem);
  max-height: 90dvh;
  overscroll-behavior: contain;
}
dialog h2 {
  margin: 0;
}
dialog::backdrop {
  background: rgb(6 12 26 / 0.62);
  backdrop-filter: blur(3px);
}
dialog[open] {
  animation: rise 0.16s var(--ease);
}
dialog.drawer {
  margin: 0 0 0 auto;
  height: 100dvh;
  max-height: 100dvh;
  width: min(100vw, 28rem);
  max-width: 100vw;
  border-radius: var(--r-lg) 0 0 var(--r-lg);
}
dialog.drawer[open] {
  animation-name: slide;
}
dialog input {
  margin: 0.85rem 0;
}

/* ---------- 9. Motion. Text never fades: axe and slow devices would read it half-visible. ---------- */
@keyframes flow {
  to {
    stroke-dashoffset: -9;
  }
}
@keyframes settle {
  from {
    transform: translateY(-0.7rem) scale(0.86);
  }
}
@keyframes ring {
  from {
    opacity: 0.9;
    transform: none;
  }
  to {
    opacity: 0;
    transform: scale(1.09);
  }
}
@keyframes rise {
  from {
    transform: translateY(0.8rem) scale(0.985);
  }
}
@keyframes slide {
  from {
    transform: translateX(2.5rem);
  }
}
@keyframes seek {
  0%,
  100% {
    transform: rotate(0);
  }
  50% {
    transform: rotate(24deg);
  }
}
.enter > * {
  animation: rise 0.36s var(--ease) backwards;
  animation-delay: calc(min(var(--i, 0), 6) * 45ms);
}
.enter > :nth-child(2) { --i: 1; }
.enter > :nth-child(3) { --i: 2; }
.enter > :nth-child(4) { --i: 3; }
.enter > :nth-child(5) { --i: 4; }
.enter > :nth-child(n + 6) { --i: 5; }

/* ---------- 10. Compact layouts ---------- */
@container shell (min-width: 84rem) {
  .brand small {
    display: block;
  }
}
@container shell (max-width: 68rem) {
  .menu {
    display: inline-flex;
  }
  nav {
    display: none;
    position: absolute;
    inset: calc(100% + 0.5rem) 1rem auto;
    flex-direction: column;
    padding: 0.6rem;
    max-height: calc(100dvh - 8rem);
    overflow: auto;
    background: var(--surface-raised);
    border: 1px solid var(--line);
    border-radius: var(--r-md);
    box-shadow: var(--shadow-lg);
  }
  nav.open {
    display: flex;
  }
  nav a {
    padding: 0.75rem 0.9rem;
    border-radius: var(--r-sm);
  }
  .wide {
    display: none;
  }
  .domains {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container shell (max-width: 58rem) {
  .hero,
  .path {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s5);
  }
  .hero {
    padding-block: 2.5rem 2.75rem;
  }
  .intro p:not(.fullname) {
    max-width: 52ch;
  }
  .dial {
    display: none;
  }
}
@container shell (max-width: 38rem) {
  .mast {
    --header-h: 3.7rem;
  }
  main {
    padding-block: var(--s5) var(--s6);
  }
  .hero {
    margin-top: calc(-1 * var(--s5));
    padding-block: 1.75rem 2.25rem;
  }
  .mast {
    gap: 0.4rem;
  }
  .utility {
    gap: 0;
  }
  .utility button {
    padding-inline: 0.5rem;
  }
  .card {
    padding: 1.1rem;
  }
  .domains {
    grid-template-columns: minmax(0, 1fr);
  }
  .domains .wide-card {
    grid-column: auto;
  }
  .figurehead {
    padding: 0.7rem 0.85rem;
  }
  .figure .paper {
    padding: 1.2rem 0.7rem 1rem;
  }
  .homeareas {
    gap: 9%;
  }
  .sheet {
    padding: 0.65rem 0.18rem;
  }
  .sheet b {
    font-size: 2.6rem;
  }
  .sheet .row,
  .sheet small {
    font-size: 0.78rem;
  }
  .sheet .row {
    flex-direction: column;
    line-height: 1.18;
  }
  .sheet .connector {
    left: 100%;
    width: 29%;
  }
  .timeline {
    font-size: 0.75rem;
  }
  .annotation {
    padding: 0.95rem;
  }
  .stats > div {
    padding: 0.85rem 1rem;
  }
  .stats dd,
  .stats b {
    font-size: 1.6rem;
  }
}
@container shell (max-width: 20rem) {
  header {
    position: static;
  }
  .homeareas {
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
  }
  .timeline {
    grid-template-columns: minmax(0, 1fr);
  }
  .sheet .connector {
    display: none;
  }
  .intro h1 {
    font-size: 1.8rem;
  }
  .intro h1 code {
    white-space: normal;
  }
  .split {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-height: 30rem) {
  header {
    position: static;
  }
}

/* ---------- 11. Preferences ---------- */
@media (prefers-reduced-motion: reduce) {
  :root {
    --lift: 0px;
    --press: 0px;
  }
  *,
  *::before,
  *::after,
  *::backdrop {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
:root[data-motion='reduced'] {
  --lift: 0px;
  --press: 0px;
}
:root[data-motion='reduced'] *,
:root[data-motion='reduced'] *::before,
:root[data-motion='reduced'] *::after,
:root[data-motion='reduced'] *::backdrop {
  animation: none !important;
  transition: none !important;
  scroll-behavior: auto !important;
}
@media (prefers-reduced-transparency: reduce) {
  header {
    background: var(--surface);
    backdrop-filter: none;
  }
}
@media (forced-colors: active) {
  button[aria-pressed='true'],
  nav a.active {
    outline: 2px solid Highlight;
  }
  .meter > i,
  .steptrack > i,
  .timeline::after {
    background: Highlight;
    forced-color-adjust: none;
  }
}
````

## Appendix C: `src/styles/lab.css` (replace)

````css
/* ---------- Lab workbench ---------- */
main.lab {
  width: min(100% - 2rem, 100rem);
  padding-top: 1.25rem;
}
.labtitle {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-sm);
  padding: 0.75rem 1rem;
  margin-bottom: var(--s4);
}
.labtitle h1 {
  margin: 0;
  font-size: 1.5rem;
}
.labtitle select {
  flex: 1 1 14rem;
  max-width: 26rem;
}
.labtitle .labactions {
  margin-left: auto;
}
.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(21rem, 31%);
  gap: var(--s4);
  grid-template-areas: 'canvas notes' 'controls notes' 'tools notes';
  grid-template-rows: auto auto 1fr;
  align-items: start;
}
.workspace.folded {
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: 'canvas' 'controls' 'tools';
}
.canvas {
  grid-area: canvas;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  padding: 1rem;
}
/* A board that is one panel would otherwise be a card inside a card. */
.lab-canvas > .box:only-child {
  border: 0;
  padding: 0;
}
/* Two identical keyframes: flipping data-pulse restarts the glow on every step. */
.workspace[data-pulse='0'] > .canvas {
  animation: pulse-a 0.7s ease-out;
}
.workspace[data-pulse='1'] > .canvas {
  animation: pulse-b 0.7s ease-out;
}
@keyframes pulse-a {
  from {
    border-color: var(--accent);
    box-shadow: var(--glow);
  }
}
@keyframes pulse-b {
  from {
    border-color: var(--accent);
    box-shadow: var(--glow);
  }
}
.controls {
  grid-area: controls;
  background: var(--surface-raised);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
  padding: 0.7rem 0.9rem;
}
.controls .mono {
  min-width: 3.4rem;
  padding: 0.35rem 0.6rem;
  text-align: center;
  font-weight: 700;
  border-radius: var(--r-sm);
  color: var(--accent);
  background: var(--accent-soft);
}
.controls .error {
  margin-top: 0.6rem;
}
.controls > small {
  display: block;
  margin-top: 0.5rem;
}
.steptrack {
  display: block;
  height: 0.3rem;
  margin-top: 0.7rem;
  border-radius: 99rem;
  overflow: hidden;
  background: var(--line);
}
.steptrack > i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  transform: scaleX(var(--p, 0));
  transform-origin: left;
  transition: transform 0.35s var(--ease);
}
.tools {
  grid-area: tools;
}

/* ---------- Notes panel ---------- */
.workspace aside {
  grid-area: notes;
  position: sticky;
  top: calc(var(--header-h) + 1rem);
  max-height: calc(100dvh - var(--header-h) - 2rem);
  overflow: auto;
  overscroll-behavior: contain;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
}
.workspace .tabs {
  position: sticky;
  top: 0;
  z-index: 1;
  gap: 0.2rem;
  margin: 0.6rem;
  padding: 0.25rem;
  background: var(--canvas);
  box-shadow: inset 0 0 0 1px var(--line);
  border-radius: var(--r-md);
}
.tabs button {
  flex: 1 1 auto;
  min-height: 2.4rem;
  padding: 0.4rem 0.55rem;
  font-size: 0.89rem;
  color: var(--muted);
  background: transparent;
  border-color: transparent;
  box-shadow: none;
}
.tabs button[aria-pressed='true'] {
  color: var(--accent);
  background: var(--surface-raised);
  border-color: transparent;
  box-shadow: var(--shadow-md);
}
.notes {
  padding: 0.5rem 1.15rem 1.2rem;
}
.notes h2 {
  font-size: 1.32rem;
}
.notes pre {
  font-size: 0.86rem;
  margin: 0.75rem 0;
  padding: 0.9rem;
  border-radius: var(--r-md);
}
.notes pre span {
  display: block;
  padding-inline: 0.35rem;
  border-radius: 0.25rem;
}
.notes .highlight {
  background: var(--accent);
  color: var(--on-accent);
}
.notes button {
  margin-block: 0.2rem;
}
.notes .stack button {
  text-align: left;
  justify-content: start;
}
.notes dl {
  margin: 1rem 0;
}
.phase {
  display: block;
  border-left: 3px solid var(--warm);
  border-radius: 0 var(--r-sm) var(--r-sm) 0;
  padding: 0.55rem 0.8rem;
  background: var(--panel);
}
fieldset {
  margin: 1.2rem 0;
  padding: 0.9rem;
  border: 1px solid var(--line);
  border-radius: var(--r-md);
}
legend {
  font-weight: 650;
  max-width: 100%;
  padding-inline: 0.35rem;
}
.answer {
  display: flex;
  align-items: baseline;
  font-weight: 400;
  cursor: pointer;
  margin: 0.4rem 0;
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: var(--r-sm);
}
.answer:hover {
  border-color: var(--accent);
}
.answer:has(:checked) {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.answer:has(:focus-visible) {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}
summary {
  font-weight: 650;
  padding: 0.65rem 0;
  color: var(--accent);
}
details {
  border-top: 1px solid var(--line);
  margin-top: 0.6rem;
}

/* ---------- F01 boards ---------- */
.snapshots {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
}
.snapshots section {
  background: var(--canvas);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  overflow: hidden;
}
.snapshots h3 {
  font-size: 0.98rem;
  margin: 0;
  padding: 0.65rem 0.8rem;
  background: var(--panel);
}
.snapshots section > small {
  display: block;
  padding: 0.75rem 0.8rem;
}
.snapshot {
  padding: 0.75rem 0.8rem;
  border-top: 1px solid var(--line);
  font-size: 0.93rem;
}
.snapshot.changed {
  box-shadow: inset 0.2rem 0 var(--warm);
}
.snapshot code {
  display: block;
  font-size: 0.84rem;
  margin-top: 0.45rem;
}
.snapshot b {
  font: 700 1.3rem/1.2 var(--mono);
  float: right;
}
.snapshot small {
  font-size: 0.82rem;
  gap: 0.25rem;
}
.graph {
  margin-top: 1rem;
}
.graphscroll {
  margin: 0.6rem 0;
  max-height: 16rem;
  background-color: var(--canvas);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
}
.graphscroll svg {
  display: block;
  cursor: grab;
  touch-action: none;
}
.graphscroll text {
  fill: var(--ink);
  font: 14px var(--mono);
}
.graphscroll .inverse {
  fill: var(--on-accent);
}
table {
  width: 100%;
  border-collapse: collapse;
}
td,
th {
  text-align: left;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--line);
}
.workbench {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--s4);
}
.workbench .box:last-child {
  grid-column: 1/-1;
}
.box {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  padding: 1rem;
}
.workbench .box {
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-md);
}
.box form {
  margin-top: 0.75rem;
}
.box h3 {
  margin-top: 0;
}
.box pre {
  font-size: 0.88rem;
  margin: 0.4rem 0;
}
.workbench .box:last-child pre {
  padding: 0.6rem 0.8rem;
  border-radius: var(--r-sm);
  background: var(--canvas);
}
.workbench .box:last-child pre > span {
  display: block;
  padding-inline: 0.35rem;
}
.workbench .box .add {
  background: var(--green-soft);
}
.workbench .box .remove {
  background: var(--warm-soft);
}
/* The terminal is dark in both themes: .console takes the dark palette in tokens.css. */
.console .compact button {
  font: 0.82rem var(--mono);
}
.console input {
  font: 1rem var(--mono);
}
.log {
  background: var(--canvas);
  color: var(--ink);
  border: 1px solid var(--line);
  min-height: 7rem;
  max-height: 15rem;
  overflow: auto;
  overscroll-behavior: contain;
  border-radius: var(--r-sm);
  padding: 0.7rem 0.85rem;
  margin-top: 0.75rem;
}
:root[data-presentation='true'] .workbench {
  grid-template-columns: minmax(0, 1fr);
}

@container shell (max-width: 68rem) {
  .workspace {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'canvas' 'controls' 'notes' 'tools';
    grid-template-rows: none;
  }
  .workspace aside {
    position: static;
    max-height: none;
    overflow: visible;
  }
  .workspace .tabs {
    position: static;
  }
  .graphscroll {
    max-height: 10rem;
  }
}
@container shell (max-width: 44rem) {
  main.lab {
    width: calc(100% - 1.25rem);
  }
  .labtitle {
    padding: 0.7rem 0.8rem;
    gap: 0.5rem;
  }
  .labtitle h1 {
    font-size: 1.3rem;
    flex: 1 1 60%;
  }
  .labtitle select {
    flex-basis: 100%;
    max-width: none;
  }
  .labtitle .labactions {
    margin-left: 0;
  }
  .canvas {
    padding: 0.7rem;
  }
  .controls {
    padding: 0.6rem;
  }
  .graph .graph-toggle {
    display: inline-flex;
    min-height: 2.25rem;
    font-size: 0.84rem;
  }
  .graph .graph-actions:not(.expanded) {
    display: none;
  }
  .lab .mobiletools {
    display: flex;
    margin-bottom: 0.7rem;
  }
  .workbench {
    display: block;
  }
  .tool0 .box:not(:first-child),
  .tool1 .box:not(:nth-child(2)),
  .tool2 .box:not(:last-child) {
    display: none;
  }
  .snapshots {
    gap: 0.35rem;
    max-height: 19rem;
    overflow: auto;
  }
  .snapshots h3,
  .snapshot {
    padding: 0.5rem 0.4rem;
    font-size: 0.8rem;
  }
  .snapshots h3 {
    min-height: 3.1em;
  }
  .snapshot b {
    float: none;
    display: block;
  }
  .snapshot code,
  .snapshot small {
    font-size: 0.77rem;
  }
  .graphscroll {
    max-height: 9rem;
  }
}
@container shell (max-width: 20rem) {
  .snapshots {
    grid-template-columns: minmax(0, 1fr);
  }
}
````

## Appendix D: `src/styles/renderers.css` (two edits)

1. In `.viz`, delete `padding-block: 0.5rem;`. The canvas card supplies the padding.
2. Replace every `border-radius: 0.45rem;` with `border-radius: var(--r-md);`.

## Appendix E: `src/brand.tsx` (new)

````tsx
import { useEffect } from 'react';

// Kept out of appConfig: Account.test.tsx mocks ./config with three fixed keys.
export const FULL_NAME = 'Navigasi Algoritma, Logika, Arsitektur, dan Rekayasa';
export const ACRONYM = ['Navigasi', 'Algoritma', 'Logika', 'Arsitektur', 'Rekayasa'] as const;

/** An N drawn as a four-node path inside an open compass ring. The brass node is the bearing. */
export function Emblem() {
  return (
    <svg className="emblem" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M17.36 1.95A12.5 12.5 0 1 0 26.05 10.64"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M14 1.5V4M14 24v2.5M1.5 14H4M24 14h2.5" stroke="var(--border-strong)" strokeWidth="1.5" />
      <g className="needle">
        <path
          d="M9 19.5V8.5L19 19.5V9.5L22.6 5.4"
          stroke="var(--accent)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9" cy="19.5" r="2.3" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.7" />
        <circle cx="22.6" cy="5.4" r="2.9" fill="var(--warm)" />
      </g>
    </svg>
  );
}

/** Each word is an inline-block, so ::first-letter can mark N A L A R without splitting the text. */
export function FullName() {
  return (
    <p className="fullname" lang="id">
      <span>Navigasi</span> <span>Algoritma,</span> <span>Logika,</span> <span>Arsitektur,</span> dan{' '}
      <span>Rekayasa</span>
    </p>
  );
}

/** One listener for the whole app. Writes --mx and --my on the hovered [data-spot] element. */
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      const spot = (event.target as Element | null)?.closest?.<HTMLElement>('[data-spot]');
      if (!spot || frame || document.documentElement.dataset.motion === 'reduced') return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        // The hero light is drawn on its full-bleed .sky, which has a different origin.
        const box = (spot.querySelector(':scope > .sky') ?? spot).getBoundingClientRect();
        spot.style.setProperty('--mx', event.clientX - box.left + 'px');
        spot.style.setProperty('--my', event.clientY - box.top + 'px');
      });
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', move);
    };
  }, []);
}
````

## Appendix F: TSX and HTML diff against `0fee749`

````diff
diff --git a/apps/web/index.html b/apps/web/index.html
--- a/apps/web/index.html
+++ b/apps/web/index.html
@@ -8,8 +8,11 @@
       http-equiv="Content-Security-Policy"
       content="default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style; img-src 'self' data:; font-src 'self'; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/ http://localhost:* http://127.0.0.1:* https:; object-src 'none'; base-uri 'self';"
     />
-    <link rel="icon" href="data:," />
-    <title>Paham.in</title>
+    <link
+      rel="icon"
+      href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28' fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect width='28' height='28' rx='7' fill='%23121b2e'/%3E%3Cpath d='M8.5 20V8.5L18.5 20V10.5L21.5 7' stroke='%238fb5ff' stroke-width='3'/%3E%3Ccircle cx='21.5' cy='7' r='3.2' fill='%23f0ae4e'/%3E%3C/svg%3E"
+    />
+    <title>NALAR · Navigasi Algoritma, Logika, Arsitektur, dan Rekayasa</title>
   </head>
   <body>
     <div id="root"></div>
diff --git a/apps/web/src/App.tsx b/apps/web/src/App.tsx
--- a/apps/web/src/App.tsx
+++ b/apps/web/src/App.tsx
@@ -1,9 +1,10 @@
 import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
 import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
-import { NotebookTabs, Menu, BookOpenText, Moon, Sun, WifiOff, Download, X } from 'lucide-react';
+import { Menu, BookOpenText, Moon, Sun, WifiOff, Download, X } from 'lucide-react';
 import { GLOBAL_GLOSSARY } from '@pahamin/content';
 import { AppProvider, useApp } from './context/AppContext';
 import { appConfig } from './config';
+import { Emblem, FULL_NAME, useSpotlight } from './brand';
 import { Modal, NotFound } from './ui';
 import Home from './pages/Home';
 import './styles/index.css';
@@ -70,6 +71,7 @@
 }
 function Shell() {
   const { locale, t, preferences, glossary, setGlossary, dark, degraded, download, corrupt, sync } = useApp();
+  useSpotlight();
   const [open, setOpen] = useState(false);
   const [offline, setOffline] = useState(!navigator.onLine);
   const { pathname } = useLocation();
@@ -109,8 +111,9 @@
       <header>
         <div className="mast row">
           <Link to="/" onClick={() => setOpen(false)} className="brand">
-            <NotebookTabs />
-            {appConfig.productName}
+            <Emblem />
+            <span className="wordmark">{appConfig.productName}</span>
+            <small lang="id">{FULL_NAME}</small>
           </Link>
           <nav id="nav" className={open ? 'open' : ''} aria-label={t('Utama', 'Main')}>
             {links.map(([path, title]) => (
@@ -195,6 +198,10 @@
           </Routes>
         </Suspense>
       </main>
+      <footer className="colophon">
+        <strong>{appConfig.productName}</strong>
+        <span lang="id">{FULL_NAME}</span>
+      </footer>
       {glossary && <Glossary />}
     </>
   );
diff --git a/apps/web/src/context/AppContext.tsx b/apps/web/src/context/AppContext.tsx
--- a/apps/web/src/context/AppContext.tsx
+++ b/apps/web/src/context/AppContext.tsx
@@ -30,6 +30,7 @@
   type ModuleId,
 } from '@pahamin/contracts';
 import { appConfig } from '../config';
+import { Emblem, FULL_NAME } from '../brand';
 import { CONTENT_LOADERS } from '@pahamin/content';
 
 type Mutation = (store: ProgressStore, ns: StorageNamespace) => Promise<UserProgressBundle>;
@@ -299,7 +300,13 @@
   const model = useModel();
   return (
     <Context.Provider value={model}>
-      {model.ready ? children : <div aria-live="polite">Paham.in …</div>}
+      {model.ready ? children : (
+        <div className="boot" aria-live="polite">
+          <Emblem />
+          <strong>{appConfig.productName}</strong>
+          <span lang="id">{FULL_NAME}</span>
+        </div>
+      )}
       <div className="sr" aria-live="polite">
         {model.announcement}
       </div>
diff --git a/apps/web/src/main.tsx b/apps/web/src/main.tsx
--- a/apps/web/src/main.tsx
+++ b/apps/web/src/main.tsx
@@ -2,11 +2,14 @@
 import { createRoot } from 'react-dom/client';
 import { App } from './App.tsx';
 import { appConfig } from './config.ts';
+import { FULL_NAME } from './brand.tsx';
 
 const root = document.getElementById('root');
 if (!root) throw new Error('Missing #root element');
 
-document.title = appConfig.productName;
+document.title = appConfig.productName + ' · ' + FULL_NAME;
+// Avoids a light flash before saved preferences load. AppContext takes over right after.
+document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
 createRoot(root).render(
   <StrictMode>
     <App />
diff --git a/apps/web/src/pages/About.tsx b/apps/web/src/pages/About.tsx
--- a/apps/web/src/pages/About.tsx
+++ b/apps/web/src/pages/About.tsx
@@ -1,71 +1,86 @@
 import { Link } from 'react-router-dom';
 import { useApp } from '../context/AppContext';
 import { appConfig } from '../config';
+import { ACRONYM, FULL_NAME } from '../brand';
 
 export default function About() {
   const { t } = useApp();
   return (
     <section className="reading">
       <h1>{t('Bantuan, privasi & tentang', 'Help, privacy & about')}</h1>
-      <p>
-        {appConfig.productName} ·{' '}
-        {t(
-          'Laboratorium virtual Informatika untuk belajar mandiri. Hasil latihan bukan nilai resmi.',
-          'A virtual computer science lab for self-study. Practice results are unofficial.',
-        )}
-      </p>
-      <h2>{t('Percobaan pertama', 'First experiment')}</h2>
-      <ol>
-        <li>
-          <Link to="/lab/F01">{t('Buka GitVisualizer', 'Open GitVisualizer')}</Link>.{' '}
-          {t('Pilih Maju untuk melihat perubahan satu per satu.', 'Choose Next to inspect each change.')}
-        </li>
-        <li>
+      <div className="card">
+        <h2>{appConfig.productName}</h2>
+        <p lang="id">{FULL_NAME}</p>
+        <ul className="acronym" lang="id" aria-hidden="true">
+          {ACRONYM.map((word) => (
+            <li key={word}>{word}</li>
+          ))}
+        </ul>
+        <p>
           {t(
-            'Tebak versi yang akan disimpan. Bandingkan staging dengan HEAD dan buka Kenapa?',
-            'Predict the saved version. Compare staging to HEAD and open Why?',
+            'Laboratorium virtual Informatika untuk belajar mandiri. Hasil latihan bukan nilai resmi.',
+            'A virtual computer science lab for self-study. Practice results are unofficial.',
           )}
-        </li>
-        <li>
+        </p>
+      </div>
+      <div className="card">
+        <h2>{t('Percobaan pertama', 'First experiment')}</h2>
+        <ol>
+          <li>
+            <Link to="/lab/F01">{t('Buka GitVisualizer', 'Open GitVisualizer')}</Link>.{' '}
+            {t('Pilih Maju untuk melihat perubahan satu per satu.', 'Choose Next to inspect each change.')}
+          </li>
+          <li>
+            {t(
+              'Tebak versi yang akan disimpan. Bandingkan staging dengan HEAD dan buka Kenapa?',
+              'Predict the saved version. Compare staging to HEAD and open Why?',
+            )}
+          </li>
+          <li>
+            {t(
+              'Uji perintah di terminal virtual. Gunakan Urungkan atau Reset untuk kembali. Buka Latihan lalu Kuis untuk menguji pemahaman.',
+              'Try commands in the virtual terminal. Use Undo or Reset to go back. Try Exercises and Quiz to check your understanding.',
+            )}
+          </li>
+        </ol>
+      </div>
+      <div className="card">
+        <h2>{t('Batas model & rujukan', 'Model boundaries & references')}</h2>
+        <p>
           {t(
-            'Uji perintah di terminal virtual. Gunakan Urungkan atau Reset untuk kembali. Buka Latihan lalu Kuis untuk menguji pemahaman.',
-            'Try commands in the virtual terminal. Use Undo or Reset to go back. Try Exercises and Quiz to check your understanding.',
+            'Terminal menjalankan sebagian perintah Git pada berkas virtual. Ketik help untuk daftar perintah. Hash, jaringan dan konflik disederhanakan. Lihat Materi untuk batas dan sumber tiap model.',
+            'The terminal simulates a subset of Git commands on virtual files. Type help for supported commands. Hashes, networking and conflicts are simplified. See Lessons for model limits and references.',
           )}
-        </li>
-      </ol>
-      <h2>{t('Batas model & rujukan', 'Model boundaries & references')}</h2>
-      <p>
-        {t(
-          'Terminal menjalankan sebagian perintah Git pada berkas virtual. Ketik help untuk daftar perintah. Hash, jaringan dan konflik disederhanakan. Lihat Materi untuk batas dan sumber tiap model.',
-          'The terminal simulates a subset of Git commands on virtual files. Type help for supported commands. Hashes, networking and conflicts are simplified. See Lessons for model limits and references.',
-        )}
-      </p>
-      <p>
-        <a href="https://git-scm.com/book/en/v2">Pro Git · Chacon & Straub</a> ·{' '}
-        <a href="https://git-scm.com/docs">Git reference</a>
-      </p>
-      <h2>{t('Data & privasi', 'Data & privacy')}</h2>
-      <p>
-        {t(
-          'Sebagai tamu, preferensi, riwayat dan progres tersimpan di IndexedDB perangkat jika tersedia. Isi berkas dan terminal hanya ada di memori praktikum. Ekspor JSON untuk cadangan.',
-          'Guest preferences, history and progress use device IndexedDB when available. File contents and commands stay in lab memory. Export JSON for a backup.',
-        )}
-      </p>
-      <p>
-        {t(
-          'Jika tersedia, Google memverifikasi identitas saat masuk. Dengan persetujuan, layanan pengelola menyinkronkan ID internal, bahasa, versi modul, pelajaran, tantangan, skor terbaik, penanda, posisi dan waktu ke Google Sheets milik pengelola. Email, kata sandi dan kode Anda tidak masuk ke Sheet. Tidak perlu akses Drive pribadi.',
-          'When available, Google verifies sign-in. With consent the operator syncs an internal ID, language, module versions, lessons, challenges, best scores, bookmarks, checkpoints and timestamps to the operator’s Google Sheet. No emails, passwords or code go to the sheet. Personal Drive access is unnecessary.',
-        )}
-      </p>
-      <p>
-        {t('Reset progres lokal pada profil aktif di', 'Reset local progress for the active profile in')}{' '}
-        <Link to="/progress">{t('Progres', 'Progress')}</Link>.{' '}
-        {t(
-          'Untuk menghapus akun cloud, masuk kembali dan konfirmasi penghapusan di',
-          'To delete a cloud account, sign in again and confirm deletion in',
-        )}{' '}
-        <Link to="/settings">{t('Pengaturan', 'Settings')}</Link>.
-      </p>
+        </p>
+        <p>
+          <a href="https://git-scm.com/book/en/v2">Pro Git · Chacon & Straub</a> ·{' '}
+          <a href="https://git-scm.com/docs">Git reference</a>
+        </p>
+      </div>
+      <div className="card">
+        <h2>{t('Data & privasi', 'Data & privacy')}</h2>
+        <p>
+          {t(
+            'Sebagai tamu, preferensi, riwayat dan progres tersimpan di IndexedDB perangkat jika tersedia. Isi berkas dan terminal hanya ada di memori praktikum. Ekspor JSON untuk cadangan.',
+            'Guest preferences, history and progress use device IndexedDB when available. File contents and commands stay in lab memory. Export JSON for a backup.',
+          )}
+        </p>
+        <p>
+          {t(
+            'Jika tersedia, Google memverifikasi identitas saat masuk. Dengan persetujuan, layanan pengelola menyinkronkan ID internal, bahasa, versi modul, pelajaran, tantangan, skor terbaik, penanda, posisi dan waktu ke Google Sheets milik pengelola. Email, kata sandi dan kode Anda tidak masuk ke Sheet. Tidak perlu akses Drive pribadi.',
+            'When available, Google verifies sign-in. With consent the operator syncs an internal ID, language, module versions, lessons, challenges, best scores, bookmarks, checkpoints and timestamps to the operator’s Google Sheet. No emails, passwords or code go to the sheet. Personal Drive access is unnecessary.',
+          )}
+        </p>
+        <p>
+          {t('Reset progres lokal pada profil aktif di', 'Reset local progress for the active profile in')}{' '}
+          <Link to="/progress">{t('Progres', 'Progress')}</Link>.{' '}
+          {t(
+            'Untuk menghapus akun cloud, masuk kembali dan konfirmasi penghapusan di',
+            'To delete a cloud account, sign in again and confirm deletion in',
+          )}{' '}
+          <Link to="/settings">{t('Pengaturan', 'Settings')}</Link>.
+        </p>
+      </div>
     </section>
   );
 }
diff --git a/apps/web/src/pages/Catalog.tsx b/apps/web/src/pages/Catalog.tsx
--- a/apps/web/src/pages/Catalog.tsx
+++ b/apps/web/src/pages/Catalog.tsx
@@ -1,4 +1,4 @@
-import { useEffect, useState } from 'react';
+import { useEffect, useState, type CSSProperties } from 'react';
 import { Link, useSearchParams } from 'react-router-dom';
 import { ArrowRight, Check, RotateCcw } from 'lucide-react';
 import { DOMAIN_NAMES, LEARNING_PATHS, PATH_MESSAGES, type ModuleContent } from '@pahamin/contracts';
@@ -100,31 +100,37 @@
     <>
       <h1>{t('Jelajahi modul', 'Explore modules')}</h1>
       <Filters />
-      <p aria-live="polite">
+      <p aria-live="polite" className="count num">
         {results.length} / {catalog.length} {t('modul', 'modules')}
       </p>
-      {results.map((m) => (
-        <article key={m.id} className="ruled row listing">
-          <span className="eyebrow">{m.id}</span>
-          <div className="grow">
+      <div className="cards enter">
+        {results.map((m) => (
+          <article key={m.id} className="card hoverable" data-domain={m.domain} data-spot>
+            <div className="row spread">
+              <span className="chip code">{m.id}</span>
+              {available(m.id) ? (
+                <span className="chip" data-status={status(m.id)}>
+                  {statuses[status(m.id)]}
+                </span>
+              ) : (
+                <span className="chip">{t('Segera hadir', 'Coming soon')}</span>
+              )}
+            </div>
             <h2>{m.title[locale]}</h2>
             <small>
-              {DOMAIN_NAMES[m.domain][locale]} · {levels[m.difficulty]} · {t('Perkiraan', 'Estimate')} ~
+              {DOMAIN_NAMES[m.domain][locale]}
+              <br />
+              {levels[m.difficulty]} · {t('Perkiraan', 'Estimate')} ~
               {m.estimatedMinutes} {t('menit', 'min')}
             </small>
-          </div>
-          {available(m.id) ? (
-            <>
-              <span>{statuses[status(m.id)]}</span>
-              <Link className="row" to={'/lab/' + m.id}>
-                {t('Buka lab', 'Open lab')} <ArrowRight />
+            {available(m.id) && (
+              <Link className="row stretch foot" to={'/lab/' + m.id}>
+                {t('Buka lab', 'Open lab')} <span className="sr">{m.id}</span> <ArrowRight />
               </Link>
-            </>
-          ) : (
-            <small>{t('Segera hadir', 'Coming soon')}</small>
-          )}
-        </article>
-      ))}
+            )}
+          </article>
+        ))}
+      </div>
     </>
   );
 }
@@ -133,59 +139,66 @@
   const { status } = useLabels();
   return (
     <>
-      <h1>{t('Jalur belajar', 'Learning paths')}</h1>
-      <p>
-        {t(
-          'Prasyarat hanya saran. Mulai dari modul mana pun yang tersedia.',
-          'Prerequisites are suggestions. Start with any live module.',
-        )}
-      </p>
-      {LEARNING_PATHS.map((p) => {
-        const done = p.moduleIds.filter((id) => status(id) === 'completed').length;
-        const next = p.moduleIds.find((id) => available(id) && status(id) !== 'completed');
-        return (
-          <section className="ruled path" key={p.id}>
-            <div>
-              <div className="eyebrow">
-                {p.id} / {DOMAIN_NAMES[p.id][locale]}
+      <div className="pagehead">
+        <h1>{t('Jalur belajar', 'Learning paths')}</h1>
+        <p>
+          {t(
+            'Prasyarat hanya saran. Mulai dari modul mana pun yang tersedia.',
+            'Prerequisites are suggestions. Start with any live module.',
+          )}
+        </p>
+      </div>
+      <div className="paths enter">
+        {LEARNING_PATHS.map((p) => {
+          const done = p.moduleIds.filter((id) => status(id) === 'completed').length;
+          const next = p.moduleIds.find((id) => available(id) && status(id) !== 'completed');
+          return (
+            <section className="card path" data-domain={p.id} key={p.id}>
+              <div>
+                <div className="eyebrow">
+                  {p.id} / {DOMAIN_NAMES[p.id][locale]}
+                </div>
+                <h2>{PATH_MESSAGES[p.titleKey]![locale]}</h2>
+                <p>{PATH_MESSAGES[p.goalKey]![locale]}</p>
+                <p>
+                  {t('Prasyarat', 'Prerequisites')} ·{' '}
+                  {p.prerequisites.map((id) => DOMAIN_NAMES[id][locale]).join(', ') || '—'}
+                </p>
+                <p className="num">
+                  {done} / {p.moduleIds.length} {t('tuntas', 'completed')}
+                  <span className="meter" aria-hidden="true">
+                    <i style={{ '--p': done / p.moduleIds.length } as CSSProperties} />
+                  </span>
+                </p>
+                {next ? (
+                  <Link to={'/lab/' + next}>
+                    {t('Langkah berikutnya', 'Next step')} · {meta(next).title[locale]}
+                  </Link>
+                ) : (
+                  done < p.moduleIds.length && (
+                    <small>{t('Modul berikutnya segera hadir', 'More modules coming soon')}</small>
+                  )
+                )}
               </div>
-              <h2>{PATH_MESSAGES[p.titleKey]![locale]}</h2>
-              <p>{PATH_MESSAGES[p.goalKey]![locale]}</p>
-              <p>
-                {t('Prasyarat', 'Prerequisites')} ·{' '}
-                {p.prerequisites.map((id) => DOMAIN_NAMES[id][locale]).join(', ') || '—'}
-              </p>
-              <p>
-                {done} / {p.moduleIds.length} {t('tuntas', 'completed')}
-              </p>
-              {next ? (
-                <Link to={'/lab/' + next}>
-                  {t('Langkah berikutnya', 'Next step')} · {meta(next).title[locale]}
-                </Link>
-              ) : (
-                done < p.moduleIds.length && (
-                  <small>{t('Modul berikutnya segera hadir', 'More modules coming soon')}</small>
-                )
-              )}
-            </div>
-            <ol>
-              {p.moduleIds.map((id) => (
-                <li key={id}>
-                  {available(id) ? (
-                    <Link to={'/lab/' + id}>
-                      {meta(id).title[locale]} · {id} {status(id) === 'completed' && <Check />}
-                    </Link>
-                  ) : (
-                    <>
-                      {meta(id).title[locale]} <small>· {t('Segera hadir', 'Coming soon')}</small>
-                    </>
-                  )}
-                </li>
-              ))}
-            </ol>
-          </section>
-        );
-      })}
+              <ol className="route">
+                {p.moduleIds.map((id) => (
+                  <li key={id} className={status(id) === 'completed' ? 'done' : ''}>
+                    {available(id) ? (
+                      <Link to={'/lab/' + id}>
+                        {meta(id).title[locale]} · {id} {status(id) === 'completed' && <Check />}
+                      </Link>
+                    ) : (
+                      <>
+                        {meta(id).title[locale]} <small>· {t('Segera hadir', 'Coming soon')}</small>
+                      </>
+                    )}
+                  </li>
+                ))}
+              </ol>
+            </section>
+          );
+        })}
+      </div>
     </>
   );
 }
@@ -216,24 +229,27 @@
       ) : !items.length ? (
         t('Tidak ada hasil', 'No results')
       ) : (
-        items.map(({ ch, id }) => (
-          <article className="ruled" key={ch.id}>
-            <div className="eyebrow">
-              {id} / {levels[ch.difficulty]}{' '}
-              {bundle.modules[id]?.passedChallengeIds.includes(ch.id) && (
-                <span className="pass">
-                  <Check />
-                  {t('Lulus', 'Passed')}
-                </span>
-              )}
-            </div>
-            <h2>{ch.title[locale]}</h2>
-            <p>{ch.mission[locale]}</p>
-            <Link to={'/lab/' + id + '?tab=challenges&challenge=' + ch.id}>
-              {t('Buka latihan', 'Open exercise')}
-            </Link>
-          </article>
-        ))
+        <div className="cards enter">
+          {items.map(({ ch, id }) => (
+            <article className="card hoverable" data-domain={meta(id).domain} data-spot key={ch.id}>
+              <div className="row spread">
+                <span className="chip code">{id}</span>
+                <span className="chip">{levels[ch.difficulty]}</span>
+                {bundle.modules[id]?.passedChallengeIds.includes(ch.id) && (
+                  <span className="pass">
+                    <Check />
+                    {t('Lulus', 'Passed')}
+                  </span>
+                )}
+              </div>
+              <h2>{ch.title[locale]}</h2>
+              <p>{ch.mission[locale]}</p>
+              <Link className="stretch foot" to={'/lab/' + id + '?tab=challenges&challenge=' + ch.id}>
+                {t('Buka latihan', 'Open exercise')}
+              </Link>
+            </article>
+          ))}
+        </div>
       )}
     </>
   );
diff --git a/apps/web/src/pages/Home.tsx b/apps/web/src/pages/Home.tsx
--- a/apps/web/src/pages/Home.tsx
+++ b/apps/web/src/pages/Home.tsx
@@ -1,4 +1,4 @@
-import { useState } from 'react';
+import { useState, type CSSProperties } from 'react';
 import { Link, useNavigate } from 'react-router-dom';
 import {
   ArrowRight,
@@ -8,7 +8,6 @@
   Files,
   RotateCcw,
   Search,
-  GitBranch,
   ArrowRightToLine,
   PenLine,
   Check,
@@ -24,7 +23,8 @@
 import { DOMAIN_NAMES, LEARNING_PATHS } from '@pahamin/contracts';
 import { f01Simulator, getHeadFiles, type GitState } from '@pahamin/modules/f01';
 import { useApp } from '../context/AppContext';
-import { Continue, catalog } from '../ui';
+import { FullName } from '../brand';
+import { Continue, catalog, meta, useLabels } from '../ui';
 
 const preset = f01Simulator.presets.find((item) => item.id === 'abc-staging')!;
 const actions = preset.guidedSteps!;
@@ -36,6 +36,7 @@
 export default function Home() {
   const { t, locale, announce } = useApp();
   const [demo, setDemo] = useState(() => ({ state: initial(), previous: initial(), i: 0 }));
+  const { status } = useLabels();
   const [query, setQuery] = useState('');
   const navigate = useNavigate();
   const { i, state, previous } = demo;
@@ -77,11 +78,12 @@
   }
   return (
     <>
-      <div className="hero">
+      <div className="hero" data-spot>
+        <div className="sky" aria-hidden="true">
+          <div className="dial" style={{ '--turn': i } as CSSProperties} />
+        </div>
         <section className="intro">
-          <div className="eyebrow">
-            <GitBranch /> F01 / GitVisualizer
-          </div>
+          <FullName />
           <h1>
             {t('Apa yang berubah setelah', 'What changes after')} <code>git add</code>?
           </h1>
@@ -101,11 +103,12 @@
             </Link>
           </div>
         </section>
-        <section className="figure">
+        <section className="figure nocturne">
           <div className="row spread figurehead">
             <strong className="row">
               <FileCode2 />
               index.html
+              <span className="chip code">F01</span>
             </strong>
             <span className="mono">
               {t('Langkah', 'Step')} {i} / 4
@@ -136,12 +139,22 @@
                         </>
                       )}
                     </small>
-                    {index < 2 && <ArrowRight className="connector" />}
+                    {index < 2 && (
+                      <svg
+                        className={'connector ' + (i === 2 + index * 2 ? 'live' : '')}
+                        viewBox="0 0 40 16"
+                        preserveAspectRatio="none"
+                        aria-hidden="true"
+                      >
+                        <path className="wire" d="M1 8H36" />
+                        <path d="M32 3L38 8L32 13" />
+                      </svg>
+                    )}
                   </div>
                 );
               })}
             </div>
-            <div className="timeline">
+            <div className="timeline" style={{ '--p': i / actions.length } as CSSProperties}>
               {[t('Edit B', 'Edit B'), 'git add', t('Edit C', 'Edit C'), 'git commit'].map((s, n) => (
                 <span className={n < i ? 'checked' : ''} key={s}>
                   {n < i ? <Check /> : n + 1} {s}
@@ -156,10 +169,27 @@
         </section>
       </div>
       <Continue />
+      <dl className="stats">
+        {(
+          [
+            [catalog.length, t('Modul interaktif', 'Interactive modules')],
+            [LEARNING_PATHS.length, t('Bidang Informatika', 'Computing domains')],
+            [
+              Math.round(catalog.reduce((sum, m) => sum + m.estimatedMinutes, 0) / 60),
+              t('Perkiraan jam belajar', 'Estimated study hours'),
+            ],
+            [catalog.filter((m) => status(m.id) === 'completed').length, t('Modul Anda tuntas', 'Modules you finished')],
+          ] as const
+        ).map(([value, label]) => (
+          <div key={label}>
+            <dt>{label}</dt>
+            <dd>{value}</dd>
+          </div>
+        ))}
+      </dl>
       <section className="directory">
         <div className="row spread">
           <div>
-            <div className="eyebrow">{t('Indeks praktikum', 'Lab index')}</div>
             <h2>{t('Jelajahi bidang', 'Explore domains')}</h2>
           </div>
           <form
@@ -182,19 +212,45 @@
             </button>
           </form>
         </div>
-        <div className="domains">
-          {LEARNING_PATHS.map(({ id }, n) => {
+        <div className="domains enter">
+          {LEARNING_PATHS.map(({ id, moduleIds }, n) => {
             const Icon = icons[n]!;
+            const done = moduleIds.filter((m) => status(m) === 'completed').length;
+            const large = id === 'A' || id === 'F';
             return (
-              <Link key={id} to={'/explore?domain=' + id}>
-                <Icon />
-                <span>
-                  <small>
-                    {id} / {catalog.filter((m) => m.domain === id).length} {t('modul', 'modules')}
-                  </small>
-                  {DOMAIN_NAMES[id][locale]}
+              <Link
+                key={id}
+                to={'/explore?domain=' + id}
+                className={'card hoverable ' + (large ? 'wide-card' : '')}
+                data-domain={id}
+                data-spot
+              >
+                <span className="row spread">
+                  <span className="tile">
+                    <Icon />
+                  </span>
+                  <ArrowUpRight />
+                </span>
+                <strong>{DOMAIN_NAMES[id][locale]}</strong>
+                <span className="topics">
+                  {moduleIds
+                    .slice(0, large ? 5 : 3)
+                    .map((m) => meta(m).title[locale])
+                    .join(' · ')}
+                </span>
+                <span className="foot">
+                  <span className="row spread">
+                    <span className="chip code">
+                      {id} · {moduleIds.length} {t('modul', 'modules')}
+                    </span>
+                    <small>
+                      {done}/{moduleIds.length} {t('tuntas', 'completed')}
+                    </small>
+                  </span>
+                  <span className="meter" aria-hidden="true">
+                    <i style={{ '--p': done / moduleIds.length } as CSSProperties} />
+                  </span>
                 </span>
-                <ArrowUpRight />
               </Link>
             );
           })}
diff --git a/apps/web/src/pages/Lab.tsx b/apps/web/src/pages/Lab.tsx
--- a/apps/web/src/pages/Lab.tsx
+++ b/apps/web/src/pages/Lab.tsx
@@ -1,4 +1,4 @@
-import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState } from 'react';
+import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react';
 import { useParams, useSearchParams } from 'react-router-dom';
 import {
   ArrowLeft,
@@ -304,6 +304,9 @@
           ))}
         </select>
       </div>
+      <span className="steptrack" aria-hidden="true">
+        <i style={{ '--p': (snap.cursor + 1) / (snap.steps.length || 1) } as CSSProperties} />
+      </span>
       {error && (
         <div role="alert" className="error">
           {error}
@@ -441,9 +444,12 @@
   );
   return (
     <>
-      <div className="row spread labtitle">
+      <div className="row labtitle" data-domain={c.moduleId[0]}>
+        <span className="chip code">{c.moduleId}</span>
         <h1>{meta(c.moduleId).title[l]}</h1>
-        <small>{statuses[status(c.moduleId)]}</small>
+        <span className="chip" data-status={status(c.moduleId)}>
+          {statuses[status(c.moduleId)]}
+        </span>
         <select
           className="grow"
           aria-label={t('Skenario', 'Scenario')}
@@ -476,7 +482,10 @@
           {icon(t('Panel catatan', 'Notes panel'), <PanelRight />, () => fold(!folded), false, !folded)}
         </div>
       </div>
-      <div className={'workspace ' + (folded ? 'folded' : '')}>
+      <div
+        className={'workspace ' + (folded ? 'folded' : '')}
+        data-pulse={snap.cursor < 0 ? undefined : snap.cursor % 2}
+      >
         <Suspense fallback={<p aria-live="polite">{t('Memuat kanvas …', 'Loading canvas …')}</p>}>
           {isGit ? (
             <GitVisualizerRenderer
diff --git a/apps/web/src/pages/Progress.tsx b/apps/web/src/pages/Progress.tsx
--- a/apps/web/src/pages/Progress.tsx
+++ b/apps/web/src/pages/Progress.tsx
@@ -70,94 +70,111 @@
     <>
       <h1>{t('Progres saya', 'My progress')}</h1>
       <Continue />
-      <section className="ruled">
-        <h2>{t('Ringkasan', 'Summary')}</h2>
-        <p>
-          {records.length} {t('modul dibuka', 'modules opened')} ·{' '}
-          {records.filter((m) => status(m.moduleId) === 'completed').length} {t('tuntas', 'completed')} ·{' '}
-          {records.reduce((sum, m) => sum + m.passedChallengeIds.length, 0)}{' '}
-          {t('latihan lulus', 'exercises passed')}
-        </p>
-        {records.map((m) => (
-          <div key={m.moduleId} className="row spread ruled">
-            <strong>{meta(m.moduleId).title[l]}</strong>
-            <span>{statuses[status(m.moduleId)]}</span>
-            <span>
-              {t('Kuis terbaik', 'Best quiz')} {m.bestScore}% · {m.completedLessonIds.length}{' '}
-              {t('pelajaran', 'lessons')}
-            </span>
-          </div>
-        ))}
-      </section>
-      <section className="ruled">
-        <h2>{t('Penanda', 'Bookmarks')}</h2>
-        {marks.length
-          ? marks.map((m) => (
-              <p key={m.moduleId}>
-                <Link to={available(m.moduleId) ? '/lab/' + m.moduleId : '/explore?q=' + m.moduleId}>
-                  {meta(m.moduleId).title[l]}
-                </Link>
-              </p>
-            ))
-          : t('Belum ada penanda.', 'No bookmarks yet.')}
-      </section>
-      <section className="ruled">
-        <h2>{t('Riwayat aktivitas', 'Activity history')}</h2>
-        {bundle.activity.length ? (
-          <ol>
-            {bundle.activity.map((a, i) => (
-              <li key={i}>
-                <time dateTime={a.at}>{new Date(a.at).toLocaleString(l)}</time> · {a.moduleId} ·{' '}
-                {activity[a.kind]} {a.refId}
-              </li>
+      <div className="sections enter">
+        <section className="card">
+          <h2>{t('Ringkasan', 'Summary')}</h2>
+          <div className="stats" aria-hidden="true">
+            {(
+              [
+                [records.length, t('Dibuka', 'Opened')],
+                [records.filter((m) => status(m.moduleId) === 'completed').length, t('Tuntas', 'Completed')],
+                [records.reduce((sum, m) => sum + m.passedChallengeIds.length, 0), t('Latihan', 'Exercises')],
+                [records.reduce((sum, m) => sum + m.completedLessonIds.length, 0), t('Pelajaran', 'Lessons')],
+              ] as const
+            ).map(([value, label]) => (
+              <div key={label}>
+                <b>{value}</b>
+                <span>{label}</span>
+              </div>
             ))}
-          </ol>
-        ) : (
-          t('Belum ada aktivitas.', 'No activity yet.')
-        )}
-      </section>
-      <section className="ruled">
-        <h2>{t('Cadangan lokal', 'Local backup')}</h2>
-        <button onClick={download}>{t('Ekspor JSON', 'Export JSON')}</button>
-        <label>
-          {t('Pilih berkas JSON', 'Choose JSON file')}
-          <input
-            type="file"
-            accept=".json,application/json"
-            onChange={async (e) => {
-              const file = e.target.files?.[0];
-              if (!file) return;
-              setRaw('');
-              setResult('');
-              if (file.size > STORAGE_LIMITS.importBytes) {
-                setResult(invalid);
-                return;
-              }
-              try {
-                setRaw(await file.text());
-              } catch {
-                setResult(invalid);
-              }
-            }}
-          />
-        </label>
-        <label>
-          {t('Atau tempel JSON', 'Or paste JSON')}
-          <textarea
-            maxLength={STORAGE_LIMITS.importBytes}
-            rows={4}
-            value={raw}
-            onChange={(e) => setRaw(e.target.value)}
-          />
-        </label>
-        <div className="row">
-          <button disabled={!raw.trim()} onClick={importProgress}>
-            {t('Impor JSON', 'Import JSON')}
-          </button>
-          <Reset />
-        </div>
-        <p aria-live="polite">{result}</p>
-      </section>
+          </div>
+          <p className="sr">
+            {records.length} {t('modul dibuka', 'modules opened')} ·{' '}
+            {records.filter((m) => status(m.moduleId) === 'completed').length} {t('tuntas', 'completed')} ·{' '}
+            {records.reduce((sum, m) => sum + m.passedChallengeIds.length, 0)}{' '}
+            {t('latihan lulus', 'exercises passed')}
+          </p>
+          {records.map((m) => (
+            <div key={m.moduleId} className="row spread ruled">
+              <strong>{meta(m.moduleId).title[l]}</strong>
+              <span className="chip" data-status={status(m.moduleId)}>{statuses[status(m.moduleId)]}</span>
+              <span>
+                {t('Kuis terbaik', 'Best quiz')} {m.bestScore}% · {m.completedLessonIds.length}{' '}
+                {t('pelajaran', 'lessons')}
+              </span>
+            </div>
+          ))}
+        </section>
+        <section className="card">
+          <h2>{t('Penanda', 'Bookmarks')}</h2>
+          {marks.length
+            ? marks.map((m) => (
+                <p key={m.moduleId}>
+                  <Link to={available(m.moduleId) ? '/lab/' + m.moduleId : '/explore?q=' + m.moduleId}>
+                    {meta(m.moduleId).title[l]}
+                  </Link>
+                </p>
+              ))
+            : t('Belum ada penanda.', 'No bookmarks yet.')}
+        </section>
+        <section className="card">
+          <h2>{t('Riwayat aktivitas', 'Activity history')}</h2>
+          {bundle.activity.length ? (
+            <ol>
+              {bundle.activity.map((a, i) => (
+                <li key={i}>
+                  <time dateTime={a.at}>{new Date(a.at).toLocaleString(l)}</time> · {a.moduleId} ·{' '}
+                  {activity[a.kind]} {a.refId}
+                </li>
+              ))}
+            </ol>
+          ) : (
+            t('Belum ada aktivitas.', 'No activity yet.')
+          )}
+        </section>
+        <section className="card">
+          <h2>{t('Cadangan lokal', 'Local backup')}</h2>
+          <button onClick={download}>{t('Ekspor JSON', 'Export JSON')}</button>
+          <label>
+            {t('Pilih berkas JSON', 'Choose JSON file')}
+            <input
+              type="file"
+              accept=".json,application/json"
+              onChange={async (e) => {
+                const file = e.target.files?.[0];
+                if (!file) return;
+                setRaw('');
+                setResult('');
+                if (file.size > STORAGE_LIMITS.importBytes) {
+                  setResult(invalid);
+                  return;
+                }
+                try {
+                  setRaw(await file.text());
+                } catch {
+                  setResult(invalid);
+                }
+              }}
+            />
+          </label>
+          <label>
+            {t('Atau tempel JSON', 'Or paste JSON')}
+            <textarea
+              maxLength={STORAGE_LIMITS.importBytes}
+              rows={4}
+              value={raw}
+              onChange={(e) => setRaw(e.target.value)}
+            />
+          </label>
+          <div className="row">
+            <button disabled={!raw.trim()} onClick={importProgress}>
+              {t('Impor JSON', 'Import JSON')}
+            </button>
+            <Reset />
+          </div>
+          <p aria-live="polite">{result}</p>
+        </section>
+      </div>
     </>
   );
 }
diff --git a/apps/web/src/pages/Settings.tsx b/apps/web/src/pages/Settings.tsx
--- a/apps/web/src/pages/Settings.tsx
+++ b/apps/web/src/pages/Settings.tsx
@@ -176,7 +176,7 @@
   return (
     <section className="reading">
       <h1>{t('Masuk & pengaturan', 'Sign in & settings')}</h1>
-      <div className="ruled">
+      <div className="card">
         <h2>{t('Penyimpanan', 'Storage')}</h2>
         <p>
           {degraded
@@ -185,7 +185,7 @@
         </p>
         <Reset />
       </div>
-      <div className="ruled">
+      <div className="card">
         <h2>Google</h2>
         <p aria-live="polite">
           {t('Sinkronisasi', 'Sync')} · {labels[sync]}
@@ -323,7 +323,7 @@
           </div>
         </Modal>
       )}
-      <div className="ruled">
+      <div className="card">
         <h2>{t('Tampilan', 'Appearance')}</h2>
         <label>
           {t('Bahasa', 'Language')}
diff --git a/apps/web/src/renderers/DomainDRenderers.tsx b/apps/web/src/renderers/DomainDRenderers.tsx
--- a/apps/web/src/renderers/DomainDRenderers.tsx
+++ b/apps/web/src/renderers/DomainDRenderers.tsx
@@ -24,8 +24,8 @@
 export const ok = 'var(--ok, var(--green))';
 export const danger = 'var(--danger, var(--alert))';
 export const muted = 'var(--muted)';
-export const paper = 'var(--paper, var(--canvas))';
-export const surface = 'var(--surface, var(--panel))';
+export const paper = 'var(--surface)';
+export const surface = 'var(--panel)';
 export const tint = (color: string) => 'color-mix(in srgb, ' + color + ' 10%, ' + paper + ')';
 export const grid = (min: number) => ({
   display: 'grid',
````
