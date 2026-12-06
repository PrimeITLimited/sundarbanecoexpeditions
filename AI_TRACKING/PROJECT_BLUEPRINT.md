# AI Project Workflow Blueprint

## Purpose

This file is the single handoff document for AI agents working on this project. It summarizes the UI system, completed work, current implementation state, file ownership, and the safest workflow for continuing development.

## How to use this file

1. Read `AGENTS.md` before making changes.
2. Review `instructions/UI/` to understand the complete visual specification.
3. Update this file after completing a meaningful feature or bug fix.
4. Record changed files, behavior, validation commands, and any unresolved issue.
5. Do not treat this file as a substitute for source code; it is a concise project map and decision log.

## Project summary

- Project: Sundarban Tour & Travels
- Stack: Next.js App Router, React 19, Tailwind CSS 4, GSAP, `@gsap/react`, React Icons
- Main UI source: `src/`
- Navigation data: `src/data/navbar.js`
- Root layout: `src/app/layout.jsx`
- Global tokens: `src/app/globals.css`
- The original main page is intentionally still a placeholder and has not been built into the full travel UI.

## Source of truth

The UI design instructions are located in:

- `instructions/UI/README.md`
- `instructions/UI/01-theme.md`
- `instructions/UI/02-navbar-hero.md`
- `instructions/UI/03-packages-section.md`
- `instructions/UI/04-responsive.md`
- `instructions/UI/05-animations.md`

## Design foundations

- Tailwind CSS v4 theme tokens are defined in `src/app/globals.css` with `@theme`.
- Container utilities:
  - `.container-main`: `max-w-[1300px]`
  - `.container-wide`: `max-w-[1720px]`
- Fonts are configured in `src/app/layout.jsx`:
  - Poppins: UI text
  - Playfair Display: script/italic accents
  - Anton: display text
- GSAP plugins are registered in `src/lib/gsap.js`.
- Primary breakpoints:
  - Compact navigation: below `xl`
  - Full desktop navigation: `xl` and above
  - Help text is hidden below `2xl`; the help phone icon remains visible

## Reusable navbar data

All navbar content is managed from `src/data/navbar.js`:

- Logo name and tagline
- Main menu labels and routes
- Desktop dropdown child links
- Help phone details
- Login route

When adding or changing navigation content:

- Update `src/data/navbar.js` rather than duplicating labels in components.
- Preserve `href` values exactly unless a route mismatch is intentionally resolved.
- Routes do not exist yet for destinations, packages, visa, pages, about, services, login, or contact.

## Completed implementation

### Theme and layout

- Added Tailwind v4 theme colors, fonts, radii, shadows, and container utilities.
- Configured Poppins, Playfair Display, and Anton with `next/font/google`.
- Mounted `Navbar` globally through `src/app/layout.jsx`.
- Left `src/app/page.jsx` unchanged except for temporary green test styling previously requested; it remains a placeholder.

### Desktop navbar

- Implemented fixed transparent-to-ink navbar behavior.
- Added route-aware active styling.
- Added the dotted border, hover, and focus pill treatment.
- Added desktop dropdown menus using GSAP.
- Desktop dropdown children use Next.js `Link` components with configured `href` values.
- Preserved native Next.js navigation behavior; dropdown links must not use `preventDefault()` or manual location assignment.
- Added an open state marker on each dropdown panel to avoid re-running the opening animation when hover/focus events repeat.
- Preserved keyboard focus, Escape handling, and reduced-motion behavior.

### Desktop dropdown animation behavior

- Opening:
  - `display: block`
  - `transformOrigin: top center`
  - Panel transitions from `scaleY: 0.12` to `1`
  - `y: -4` to `0`
  - `autoAlpha: 0` to `1`
  - Duration: `0.38s`
  - Ease: `power3.out`
- Child menu items:
  - Start at `y: -8`, `autoAlpha: 0`
  - Finish at `y: 0`, `autoAlpha: 1`
  - Duration: `0.24s`
  - Stagger: `0.055s`
  - Delay: `0.12s`
- Closing:
  - Scale to `0.12`
  - `y: -4`
  - `autoAlpha: 0`
  - Duration: `0.18s`
  - Ease: `power2.in`
  - Panel is set to `display: none` on completion

### Mobile/tablet drawer

- Implemented a responsive left-side drawer for widths below `xl`.
- Drawer width: `68%`, maximum `320px`.
- Backdrop remains `fixed inset-0`, with a body-scroll lock while open.
- Opening:
  - Backdrop fades in for `0.22s`
  - Drawer moves from `xPercent: -100` to `0`
  - Drawer duration: `0.48s`
  - Ease: `power3.out`
  - Menu items stagger with `0.045s` delay groups
  - Bottom help/login block fades after the menu
- Closing:
  - Drawer moves from `0` to `xPercent: -100`
  - Duration: `0.38s`
  - Ease: `power3.inOut`
  - Backdrop fades over `0.24s`
- Escape closes the drawer.
- Closing returns focus to the menu button.
- Opening moves focus to the close button.
- Accordion sections use one shared expanded label, so opening one section closes the previous section.

### Responsive behavior

- Mobile/tablet: logo plus search and menu buttons; full menu and login move into the drawer.
- `xl`: full desktop menu and right cluster become visible.
- `2xl`: help label and phone number return to the right cluster.
- Below `2xl`: only the circular help icon is shown.

## Current navigation files

- `src/components/layout/Navbar.jsx`: desktop navbar, dropdown interactions, search overlay, compact controls
- `src/components/layout/MobileDrawer.jsx`: responsive mobile drawer and exclusive accordions
- `src/data/navbar.js`: reusable menu, dropdown, logo, help, and login content
- `src/app/layout.jsx`: font and global navbar mounting
- `src/lib/gsap.js`: GSAP plugin registration
- `src/app/globals.css`: theme tokens and container utilities

## Known routing status

The following configured routes have not been created yet and should be 404 pages until implemented:

- `/destinations`
- `/packages`
- `/visa`
- `/pages`
- `/about`
- `/services`
- `/contact`
- `/login`

Do not create these routes unless requested. The dropdown and drawer links should still be allowed to navigate to them.

## Known dropdown fix rules

The desktop dropdown child links must remain native Next.js `<Link>` elements.

Do not add:

- `preventDefault()`
- `router.push()` for child dropdown links
- `window.location` assignments
- Child `onClick` navigation interception

GSAP currently controls visibility with:

- `display`
- `autoAlpha`
- `scaleY`
- `y`

The panel should remain interactive because it is a real DOM child of the trigger wrapper. The wrapper's `onMouseLeave` owns closing, and `onBlur` owns keyboard closing. Child links should not manipulate panel animation directly.

## Validation commands

Run before completing navbar work:

```bash
npm run build
npm run lint
```

Optional manual browser checks:

- 390px: menu button opens the left drawer.
- 768px: compact tablet controls remain visible.
- 1024px: desktop menu does not overflow.
- 1280px: full desktop menu appears, help text becomes compact.
- 1536px+: full help text and desktop cluster appear.
- Desktop: hover/focus a dropdown trigger; links must remain clickable.
- Mobile: open and close one accordions at a time.

## Pending future work

- Build the full home/hero section after the navbar is stable.
- Build booking card and package sections.
- Create route pages for the configured navigation URLs.
- Replace placeholder main-page content with final product UI.
- Add real dropdown route-specific active states if needed.
- Add search behavior if it is outside the current optional UI scope.

## Change discipline

Before editing:

- Check `AGENTS.md`.
- Read the relevant `instructions/UI/*.md` file.
- Avoid changing visual values unless explicitly requested.
- Keep reusable content in `src/data/navbar.js`.
- Preserve GSAP animation values unless a bug requires a focused lifecycle correction.
- Do not modify unrelated components or the main page for navbar fixes.
