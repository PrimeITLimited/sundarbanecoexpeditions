# AI Work Tracker

A short handoff log for anyone continuing this project. Add a dated entry after each task without rewriting previous work.

## Project

- **Name:** Sundarban Tour & Travels
- **Stack:** Next.js App Router, React, Tailwind CSS, GSAP
- **Main source:** `src/`
- **UI instructions:** `instructions/UI/`
- **Project rules:** `AGENTS.md`

## Current status

- Theme colors, fonts, containers, and global layout foundations are ready.
- The responsive navbar is implemented and mounted globally.
- Desktop dropdown menus use GSAP hover/focus animations.
- Mobile and tablet use the left-side animated drawer.
- Navigation content is stored in `src/data/navbar.js`.
- The main page is still not built; it is a placeholder.
- Destination and package routes are not created yet.

## Completed work

### 2026-12-06

- Added Tailwind theme tokens and shared container styles in `src/app/globals.css`.
- Configured Poppins, Playfair Display, and Anton in `src/app/layout.jsx`.
- Added GSAP plugin registration in `src/lib/gsap.js`.
- Created reusable navbar content in `src/data/navbar.js`.
- Built the desktop navbar and mobile drawer components:
  - `src/components/layout/Navbar.jsx`
  - `src/components/layout/MobileDrawer.jsx`
- Added responsive desktop, tablet, and mobile layouts.
- Added navbar scroll styling and search overlay behavior.
- Added left-to-right mobile drawer opening and closing.
- Added staggered drawer menu animations.
- Added single-open mobile accordion behavior.
- Added the desktop dotted active/hover pill style.
- Added GSAP desktop dropdown open and close behavior.
- Fixed dropdown interactions so links remain native Next.js `<Link>` navigation.

## Important files

- `src/components/layout/Navbar.jsx` — Desktop and compact navbar
- `src/components/layout/MobileDrawer.jsx` — Mobile/tablet drawer
- `src/data/navbar.js` — Navbar labels and URLs
- `src/app/layout.jsx` — Font setup and global navbar mount
- `src/app/globals.css` — Theme and layout styles
- `src/lib/gsap.js` — GSAP setup
- `instructions/UI/` — Visual source of truth

## Pending work

- Build the remaining navbar destination routes.
- Build the hero and booking section.
- Build package promo and feature sections.
- Replace the placeholder main page.

## Safe update format

Add future entries like this:

```md
### YYYY-MM-DD

- Completed: brief summary
- Changed: important file names
- Current state: what is ready now
- Next step: what should happen next
- Validation: commands or browser checks completed
```

## Quick rules

- Read `AGENTS.md` and relevant files in `instructions/UI/` before UI changes.
- Keep repeated content in `src/data/navbar.js`.
- Preserve existing GSAP timing and values unless fixing a confirmed bug.
- Keep dropdown child links as native Next.js `<Link>` components.
- Do not create routes unless requested.

## Validation

Standard checks:

```bash
npm run build
npm run lint
```
