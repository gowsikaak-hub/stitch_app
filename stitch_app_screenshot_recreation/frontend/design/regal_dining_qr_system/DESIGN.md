---
name: Regal Dining QR System
colors:
  surface: '#fff8f5'
  surface-dim: '#e1d8d3'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf2ed'
  surface-container: '#f5ece7'
  surface-container-high: '#efe6e1'
  surface-container-highest: '#eae1dc'
  on-surface: '#1f1b18'
  on-surface-variant: '#534246'
  inverse-surface: '#34302c'
  inverse-on-surface: '#f8efea'
  outline: '#867276'
  outline-variant: '#d8c1c5'
  surface-tint: '#94445b'
  primary: '#480720'
  on-primary: '#ffffff'
  primary-container: '#641e35'
  on-primary-container: '#e3859d'
  inverse-primary: '#ffb1c3'
  secondary: '#176b4d'
  on-secondary: '#ffffff'
  secondary-container: '#a4f3cc'
  on-secondary-container: '#207153'
  tertiary: '#301f00'
  on-tertiary: '#ffffff'
  tertiary-container: '#4a3403'
  on-tertiary-container: '#be9c63'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd9e0'
  primary-fixed-dim: '#ffb1c3'
  on-primary-fixed: '#3f0119'
  on-primary-fixed-variant: '#772d44'
  secondary-fixed: '#a4f3cc'
  secondary-fixed-dim: '#89d6b1'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#005138'
  tertiary-fixed: '#ffdea9'
  tertiary-fixed-dim: '#e6c185'
  on-tertiary-fixed: '#271900'
  on-tertiary-fixed-variant: '#5b4312'
  background: '#fff8f5'
  on-background: '#1f1b18'
  surface-variant: '#eae1dc'
typography:
  display:
    fontFamily: Playfair Display
    fontSize: 56px
    fontWeight: '700'
    lineHeight: 64px
    letterSpacing: -0.02em
  display-mobile:
    fontFamily: Playfair Display
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 42px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
  headline-md:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 34px
  headline-md-mobile:
    fontFamily: Playfair Display
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.08em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-desktop: 2.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system targets high-end hospitality, luxury bistros, and bespoke dining establishments looking to translate the tactile intimacy of printed tasting menus into a digital, touch-driven interaction. The aesthetic balances heritage editorial design with frictionless modern food-tech convenience. 

Visual decisions reflect restraint, high craftsmanship, and warmth. Rather than stark tech-forward minimalism or sterile utilitarianism, the system draws heavily from classical typographic hierarchy, tactile cream canvas surfaces, and regal jewelry tones (deep wine, forest greens, muted champagne metallics). Interaction patterns mimic browsing a bespoke clothbound menu: gentle surface elevations, hairline borders, and calm, unhurried negative space.

## Colors

The palette establishes an immediate atmosphere of classical luxury through deep vinous shades, botanical emeralds, and warm ivory backdrops.

- **Primary (`#641E35`, `#481426`, accent `#8A304B`):** Rich Burgundy serves as the hero identity color, conveying opulence and vintage prestige. It commands focal actions, hero headers, and key interactive highlights.
- **Secondary (`#176B4D`, `#123C30`, `#245640`):** Botanical and bottle greens provide earthy depth and balance. Used for primary operational states, confirmation paths, and organic provenance markers.
- **Tertiary (`#C6A46A`, `#B58A46`):** Champagne Gold delivers delicate accents, active category indicators, section dividers, and tier badges without overwhelming readability.
- **Neutral & Canvas (`#292522`, `#746D66`, `#F7F1E8`, `#FCF9F4`, `#E6DDD2`):** Primary text uses dark roasted charcoal (`#292522`) rather than pure pitch black, ensuring high contrast without harshness on the warm ivory (`#F7F1E8`) and soft cream (`#FCF9F4`) canvases. Hairline borders rely on muted stone ivory (`#E6DDD2`).
- **Semantic Badges:**
  - *Verified by restaurant:* Background `#E4F1E9`, text `#28764B`.
  - *Incomplete information:* Background `#F7ECD6`, text `#95651D`.
  - *Requires confirmation:* Background `#F9E3E6`, text `#B42335`.
  - *Premium plan / tier:* Background `#F5EEDB`, text `#B58A46`.

## Typography

The typographic pairing contrasts dramatic classical editorial flair with immaculate screen legibility:

- **Headlines & Display (Playfair Display):** Evokes fine dining tradition, physical menu letterpress, and wine list sophistication. Used strictly for restaurant branding, course names, tasting headers, and primary dish titling.
- **Body & Functional Labels (Inter):** Neutral, unobtrusive, and highly legible even under dim candlelit conditions. Handles ingredient lists, dietary notes, preparation notes, allergen breakdowns, and pricing clarity.
- **Uppercase Tracking:** Section eyebrows and allergen headers (`label-md`) use uppercase Inter with generous letter-spacing (`0.08em`) to act as refined anchors across content blocks.

## Layout & Spacing

The system prioritizes a single-column, touch-optimized fluid layout tailored directly for smartphone viewing (native 390px viewport width standard) while scaling gracefully to tablets and dining room terminal screens.

- **Mobile Viewport (390px target):** Content is framed by `16px` outer canvas margins (`margin`), with dish cards and food selections flowing continuously down a single column.
- **Desktop & Managerial Admin:** Shifts to an adaptable 12-column grid with `24px` gutters and `40px` exterior margins for menu management dashboards, tasting course organizers, and QR customization suites.
- **Rhythm & Hierarchy:** A strict 4px/8px modular spacing scale maintains calm whitespace between dish titles, description blocks, allergen flags, and pricing.

## Elevation & Depth

Visual depth avoids excessive layered dropshadows to preserve a grounded, print-like authenticity. Depth is conveyed through subtle tonal contrasts and ghosted borders:

- **Level 0 (Canvas):** Warm Ivory (`#F7F1E8`) or pure Soft Cream (`#FCF9F4`).
- **Level 1 (Card & Dish Containers):** Flat white or softened cream surface framed by a delicate 1px hairline border in `#E6DDD2`. When elevated upon scroll or tap, cards receive an ultra-diffused, ambient shadow: `0 4px 16px -2px rgba(41, 37, 34, 0.05)`.
- **Level 2 (Modals, Wine Sommelier Drawers, Bottom Sheets):** Elevated using `0 12px 32px -4px rgba(41, 37, 34, 0.12)`, overlaid on an ivory backdrop dimming scrim with subtle opacity.
- **Dividers & Hairlines:** 1px solid lines using `#E6DDD2` anchor sections, courses, and button outlines without harsh visual division.

## Shapes

The geometric architecture balances soft, inviting comfort with precise tailoring:

- **Cards & Input Containers:** Styled with a 16px (`rounded-lg`, 1rem) corner radius. This softens the digital feel, lending an organic, welcoming presence to food imagery and tasting notes.
- **Badges & Pills:** Full pill treatment (`9999px` / `rounded-full`) to distinctly differentiate metadata, dietary tags, and verification statuses from structural rectangular content.
- **Buttons:** Subtle rounding matching inputs (8px to 10px) or full pills for dietary chips, creating deliberate tactile affordances.

## Components

### Buttons
- **Primary Action (e.g., "Publish changes"):** Filled Deep Burgundy (`#641E35`), solid white label, 10px border radius, 12px vertical and 20px horizontal padding. Active/hover state transitions to `#481426`.
- **Secondary Action (e.g., "Save draft"):** Filled Bottle Green (`#176B4D`), solid white label, 10px radius. Hover shifts to `#123C30`.
- **Outlined / Ghost Action (e.g., "Preview site"):** Transparent fill, 1.5px border in Burgundy (`#641E35`), text in Burgundy. 
- **Tertiary / Text (e.g., "Cancel"):** Pure text button in Charcoal (`#292522`), no border, subtle hover opacity shift.

### Badges & Status Chips
All allergen and operational badges follow a pill shape (`rounded-full`), `4px 12px` padding, displaying both an explicit icon/symbol and descriptive text (never relying on color alone):
- **Verified by restaurant:** Background `#E4F1E9`, text `#28764B`, prefixed with a checkmark (`✓`).
- **Incomplete information:** Background `#F7ECD6`, text `#95651D`, prefixed with an alert (`!`).
- **Requires confirmation:** Background `#F9E3E6`, text `#B42335`, prefixed with a question mark (`?`).
- **Premium Plan / Sommelier Selection:** Background `#F5EEDB`, text `#B58A46`, bordered in hairline `#C6A46A`.

### Menu Dish Cards
- **Structure:** Clean white or soft cream container, 16px radius, bordered with 1px `#E6DDD2`.
- **Typography Layout:** Dish name in Playfair Display (`headline-sm`, 20px, `#292522`), price in Inter Medium (`#641E35` or `#C6A46A`), followed by 8px spacing to the description in Inter (`body-md`, `#746D66`).
- **Meta Row:** Allergen chips and dietary icons sit neatly beneath the text separated by 12px space.

### Form Fields & Inputs
- **Dish Name / Input Fields:** 1px solid `#E6DDD2` border, warm ivory background (`#FCF9F4`), 10px radius, 12px vertical padding. Placeholder text in `#746D66`. Focused state transitions to a 1.5px `#641E35` border with no harsh glow.
- **Labels:** Rendered in Inter 12px uppercase (`label-md`) with 8px margin-bottom above inputs.

### Lists & Course Navigators
- Sticky top navigation for courses (Starters, Mains, Dessert, Wine) featuring horizontal pill scroll or text links with champagne underline active indicators.