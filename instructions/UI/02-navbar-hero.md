# 02 Navbar + Hero + Booking Card

## Navbar (`Navbar.tsx`, `MobileDrawer.tsx`)
**Position:** `fixed top-0 inset-x-0 z-50`. Height `h-[70px] lg:h-[86px]`.
**States:** (a) top of page: transparent, 1px bottom border `border-white/20`, white text; (b) scrolled >80px: `bg-ink`, no border, soft shadow, slides in (see 05). Hero must start at top (`pt-0`), navbar overlays it.

**Desktop (`lg+`) layout**, flex, `justify-between items-center`, `container-wide`:
1. **Logo** (left): passport/globe icon (`LuBookUser`/`TbWorld` style from react-icons) + two-line text: "GoFly" (Anton, ~26px, white) over "Travel.co" (Poppins 600, 14px, white). Wraps `next/link` to `/`.
2. **Menu** (center-left, `gap-6`): Home, Destinations, Travel Package, Visa, Pages, Contact. Items except Contact show tiny caret `FaCaretDown` (size 10). Active item (Home): pill `bg-black/40 rounded-pill px-3 py-1 border border-white/20`. Others plain, `hover:text-primary`. Dropdown: white panel `rounded-field shadow-card mt-3 min-w-[220px]`, items `px-4 py-2 hover:bg-cream hover:text-primary`, opens on hover/focus with fade+translateY(8px).
3. **Right cluster** (`gap-5`): 
   - Help: 40px circle outlined `border-white/60` with `FiPhone`, then two lines: "Need Help?" (12px) + phone (18px, 600).
   - Search: 36px circle outlined, `FiSearch`; toggles search overlay.
   - Login: `bg-primary hover:bg-primary-dark text-white rounded-field px-5 h-11 font-semibold` with `FaUser` (14px) + "Login".

**Mobile/tablet (`<lg`):** logo left; right: search circle button (36px, outlined white, `FiSearch`) + menu button (36px rounded-lg `border border-white/50`, `HiOutlineMenuAlt3` icon). Hide menu cluster, phone, Login (they move to drawer).

**MobileDrawer:** slides from left, `w-[68%] max-w-[320px] h-dvh bg-surface z-[70]`, `p-5`, scroll-y. Backdrop `fixed inset-0 bg-black/30 z-[60]`, click closes, `Esc` closes, body scroll locked.
- Top row: logo (dark text version, ink) + close button 40px rounded-lg `border border-line` `FiX`.
- Accordion list (`mt-8`, items `py-2.5 text-[15px] font-medium text-ink`): Home (active `text-primary`), Destinations, Travel Package, Visa, Pages = right icon `FiPlus` (collapsed) / `FiMinus` (open); Contact has no icon. Sub-items: `pl-4 text-sm text-body`, each separated by `border-b border-line/60` (e.g. Travel Package Style 01 / Style 02 / Details).
- Bottom block (`mt-8`): 40px circle outline `FiPhone` + "Need Help?" (12px) / phone (16px 600); then full-width Login button (same style as desktop, `h-11`).

## Hero (`Hero.tsx`)
**Box:** `relative h-[640px] md:h-[720px] lg:h-[780px] overflow-hidden`. Hero is a 3-slide fade slider (autoplay 5s, pause on hover); each slide = full-bleed `next/image` + scrim `absolute inset-0 bg-overlay` + gradient `from-black/40 via-transparent to-transparent` at top (keeps navbar legible).
**Content stack** (center, `text-center text-white`, `container-main`, vertical flex `items-center`, `pt-[150px] lg:pt-[200px]`), in order, `gap-3`:
1. Award mark: trophy-in-laurel icon (`GiLaurels` ring around `FaTrophy`, 64px desktop / 44px mobile, white).
2. "The World Travel Award": `font-script italic text-base lg:text-3xl`.
3. Stars row: `( ★★★★★ )` — literal parentheses (text 28px, light) around 5 `FaStar` (14px, white, `gap-1`).
4. H1 (slide-specific): desktop one line "We're ALL-in-one Travel Agency" (`font-bold`, tight leading, drop shadow `[text-shadow:0_2px_12px_rgb(0_0_0/.35)]`); mobile wraps to 2 centered lines, max-w ~300px.
5. Subtitle (`mt-3 max-w-[640px]`, 500 weight, white/90).
6. Slider dots (`mt-10`): 3 dots; inactive `w-2.5 h-2.5 bg-white rounded-full`, active `bg-primary w-3.5 h-3.5`. Clickable, `aria-label="Go to slide n"`.
Different slides = different image + H1 + subtitle (e.g. mobile slide: "Luxury Travel, Tailored for You").

## Booking card (`BookingCard.tsx`)
**Overlap:** placed after hero in a `container-main` wrapper with `relative z-20 -mt-[96px] lg:-mt-[100px]` so the card sits half over hero bottom edge and half on white page. Max width desktop `max-w-[1296px]`.
**Tabs** (above card, left-aligned, overlapping top edge, `-mb-px`, `gap-3`): Tours, Hotels, Visa, Experience. Each = pill `h-11 px-4 rounded-pill flex items-center gap-2 font-semibold text-sm border border-line bg-surface text-ink`; each has a small colored react-icon (e.g. `MdLuggage`, `FaHotel`, `FaPassport`, `MdOutlineExplore`). Active: `bg-primary text-white border-primary` with icon white. Mobile: tabs are compact vertical pills (icon above label, `px-3 py-2 text-xs`), in a single row, scrollable-x if overflow.
**Card:** `bg-surface rounded-card shadow-card p-6 lg:p-10`.
- **Desktop fields row:** CSS grid `grid-cols-[1fr_1.1fr_1.1fr_auto] gap-6 items-center`. 
- **Mobile:** stacked `grid-cols-1 gap-4`, Search button full width.
- **Field box:** `h-16 border border-line rounded-field px-4 flex items-center gap-4 hover:border-primary focus-within:border-primary focus-within:ring-2 ring-primary/20`. Left icon (muted, 20px): `MdOutlineMyLocation` / `BsCalendar2Date` / `MdOutlineChecklist`. Two lines: main (`text-[15px] font-medium text-ink`, e.g. "Select" or "6 December") + sub (`text-sm text-muted`, e.g. "Destination" / "Sunday 2026" / "Tour Types"). Click opens dropdown/popover (`rounded-field shadow-card`).
- **Search button:** `bg-primary hover:bg-primary-dark text-white rounded-field h-16 px-10 font-bold uppercase tracking-wide flex items-center justify-center gap-2` + `FiSearch`.
- **Helper line** (`mt-4 text-sm text-body`): "Can't find what you're looking for? create your" + `<Link class="text-primary font-semibold">Custom Itinerary</Link>`.
Tab selection swaps field set (Tours: Destination/Date/Tour Types; Hotels/Visa/Experience: same layout with relevant labels).
