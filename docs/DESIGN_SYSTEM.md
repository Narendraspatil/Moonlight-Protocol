# UI Design System, CSS Architecture & Responsive Design

## Feel
NASA mission control meets Apple Health, Notion and Linear: calm, dense, premium. Not pink, not childish.

## Tokens (css/styles.css `:root`)
| Token | Value | Use |
|---|---|---|
| --bg | #05070d midnight black | page |
| --bg2 / --panel / --panel2 | #0a1124 / #0d1527 / #121c35 deep navy | surfaces |
| --line / --line2 | #1d2a47 / #2a3a5f | borders |
| --text | #e8edf8 moon white | body |
| --silver | #b8c1d4 | secondary text |
| --muted | #8d9ab3 | captions |
| --blue / --blue2 | #7fb2ff / #4a82e6 soft blue | accent, progress |
| --good / --warn / --bad | #5ed3a6 / #f0c36b / #ef8b8b | status |

Type: Inter (UI) and JetBrains Mono (numbers, labels, "telemetry"). Radius 14px. One-pixel borders, soft shadows, faint radial glows.
Light theme overrides the same tokens via `[data-theme=light]`; toggle stored in localStorage.

## Components
Card, stat tile, progress ring (SVG), bar, timeline, chips (checkbox/radio), rating 1–5, pill, tabs, item row, list (do/avoid dots), dialog modal, toast, empty state, line chart and horizontal bars (inline SVG/CSS, no libraries).

## CSS architecture
One file, organised top to bottom: tokens → base → shell → layout helpers → controls → data viz → items → modal/toast → auth/wizard → responsive. No preprocessor, no utility framework. Components are class-based and theme-aware through variables only (no hard-coded colours in components).

## Responsive
- >= 1100px: sidebar + 3/4 column grids.
- 900–1100px: 2 column grids, hero stacks.
- < 900px: sidebar becomes a drawer (☰ or More), sticky top bar, bottom navigation with 4 quick links + More, single-column grids, larger touch targets, safe-area padding.
- `prefers-reduced-motion` disables transitions.

## Accessibility
Real labels on every input, focus outlines, `aria-current` on nav, SVG rings carry aria-labels, colour is never the only signal (numbers and text accompany bars).
