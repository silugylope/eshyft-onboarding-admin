# ESHYFT Onboarding Admin — Credentials prototype

A standalone, responsive, cross-browser HTML/CSS/JS prototype of the **ESHYFT
Admin Panel · Credentials** flow, built from the Figma mockups. No build step,
no framework — open the files or host them as static pages (e.g. GitHub Pages).

## Screens

| Page | File | What it does |
|------|------|--------------|
| **Sign in** | `index.html` | Split layout, email + password with show/hide and inline validation. Submitting a valid form goes to the dashboard. |
| **State flows** | `state-flows.html` | Searchable, filterable, sortable table of per-state onboarding flows. Click a row (or its kebab → View) to open the builder. |
| **State flow builder** | `state-flow.html` | Maryland flow detail: stage groups (Initial / Parallel / Final) with expandable requirement accordions. |

## Flow

`index.html` → **Sign in** → `state-flows.html` → click **Maryland** → `state-flow.html` → **Back to state flows**.

## Tech & practices

- **Plain HTML + CSS + vanilla JS** — zero dependencies, GitHub-Pages ready.
- **Design tokens** extracted from Figma variables (colors, type scale, radii,
  spacing) into CSS custom properties in `assets/css/styles.css`.
- **Responsive**: 3 breakpoints. Sidebar collapses to an off-canvas drawer
  (< 1024px); the data table scrolls, then becomes stacked cards (< 640px);
  the sign-in illustration drops on narrow screens.
- **Accessibility**: semantic landmarks, labelled inputs, `aria-current`,
  keyboard-operable menus (arrow keys / Esc), focus-visible rings, skip link,
  `aria-live` toasts, `prefers-reduced-motion` support.
- **Cross-browser**: standard flexbox/grid, vendor-prefixed font smoothing,
  `dvh` with `vh` fallback, no bleeding-edge-only CSS.
- **Assets**: the ESHYFT logo and the sign-in illustration are reassembled from
  the original Figma vector (SVG) pieces using their exact positional insets, so
  they stay crisp at any DPI. (`assets/img/illustration-fallback.png` is a
  single-image fallback.)

## Structure

```
eshyft-onboarding-admin/
├── index.html              # Sign in
├── state-flows.html        # List
├── state-flow.html         # Maryland builder detail
└── assets/
    ├── css/styles.css      # tokens + components + responsive
    ├── js/
    │   ├── signin.js       # validation + password toggle
    │   ├── ui.js           # shared: drawer, dropdown menus, toasts
    │   ├── state-flows.js  # table data + search/filter/sort
    │   └── state-flow.js   # accordions + row actions
    └── img/                # logo + illustration (SVG vectors)
```

## Run locally

It's static — just open `index.html`, or serve the folder:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Notes

This is a UI prototype: data is mock (one configured Active flow — Maryland —
plus US-state drafts), and write actions (edit licences / requirements) surface
a toast rather than persisting. The default status filter is **All statuses** so
the full table is visible on load.
