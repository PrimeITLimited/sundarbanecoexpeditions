# 04 Responsiveness

Mobile-first. Breakpoints (Tailwind defaults): `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`. Mobile design target 320-430px; desktop target 1280-1920px. Layout switch point = `lg`; **navbar switch point = `xl`** (inline menu from 1280px, drawer below).

| Component | Mobile (<lg) | Desktop (lg+) |
|---|---|---|
| Navbar (switch at `xl`) | Logo + search circle + hamburger; transparent over hero | Logo + 6 links + help icon (phone text from `2xl`) + search + Login; transparent -> `bg-ink` on scroll |
| Menu | Left drawer `w-[68%]`, accordion `+/-`, phone + Login at bottom | Inline links with hover dropdowns |
| Hero height | 640px (md 720px) | 780px |
| Hero text | Script 16px, H1 32px (2 lines, `max-w-[300px]`), sub 14px, top padding ~150px | Script 30px, H1 64px (1 line), sub 18px, top padding ~200px |
| Award icon | 44px | 64px |
| Booking tabs | Compact vertical pills (icon over label), 4 in a row | Horizontal pills (icon beside label) |
| Booking card | `p-5`, fields stacked full width, button full width | `p-10`, 4-col grid (3 fields + button) |
| Card overlap | `-mt-[96px]`, card `mx-4` | `-mt-[100px]`, centered `max-w-[1296px]` |
| Promo banners | 1 column stack, inner 55/45 split | 2 columns, `h-[294px]` |
| Feature card | Heading stacked above link; 1-col features | Heading left / link right; 3-col features |
| Section H2 | `text-3xl` | `text-5xl` |
| Cursor follower | Hidden | Visible |
| Back to top | `bottom-4 right-4`, 40px | `bottom-6 right-6`, 44px |

## Rules
- Content never overflows horizontally: test 320px. Use `min-w-0`, `truncate`/wrapping, never fixed pixel widths on text blocks (only on icons/images).
- Fluid type: prefer the scale in `01-theme.md`; optionally `clamp()` for H1 (`clamp(2rem, 5vw, 4rem)`).
- Images: provide `sizes` (`(min-width:1024px) 50vw, 100vw`). Hero images `sizes="100vw"`.
- Hover-only effects must have focus/tap equivalents; on touch skip hover animations.
- Booking dropdowns on mobile open as bottom sheets (`fixed inset-x-0 bottom-0 rounded-t-card`), on desktop as popovers anchored to the field.
- Drawer open: lock body scroll (`overflow-hidden` on `<body>`), trap focus, restore focus on close. Close on route change.
- Use `dvh` for full-height drawer, never `vh`.
- Safe areas: `pb-[env(safe-area-inset-bottom)]` on drawer and back-to-top.

- Responsive visibility toggles (`hidden xl:flex`) must not duplicate content: render shared components once per slot with props, and drive lists from `data/`.
- Transitions/animations never differ by breakpoint except hover effects being disabled on touch; timing tokens stay identical.
