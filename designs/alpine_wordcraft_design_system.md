---
name: "Alpine Wordcraft"
description: "A calming, tactile nature-inspired design system for a relaxing portrait anagram puzzle game."
---

## Overview

Alpine Wordcraft is a serene, tactile word-puzzle design system crafted for mobile-first and iPad-optimized portrait gameplay. It pairs a calming alpine lake and snow-dusted mountain backdrop with warm, physical materials—polished cedar wood tiles, deep pine-green accents, and brushed gold highlights for rewards and active states.

The visual language blends **Tactile / Skeuomorphic** warmth (soft bevels, matte-plastic/wood tile surfaces, gentle drop shadows) with **Minimalism** (generous breathing room, zero visual clutter, and a locked `100vh` viewport so drag gestures on the letter wheel never trigger page scrolling).

## Colors

The palette draws directly from an alpine sanctuary: deep pine forest greens (`#013626`, `#1E4D3B`), warm cedar wood tones (`#835425`, `#683D0F`), and sunlit gold accents (`#F6BE39`, `#D7A31B`) for coins and active highlights. Unsolved crossword cells use a translucent dark slate-forest tint (`#111412`) so the alpine landscape remains subtly visible beneath the grid while preserving crisp contrast.

- **Primary (Deep Alpine Green):** Anchors primary controls, floating utility buttons, and active focus rings.
- **Secondary (Warm Cedar Wood):** Defines solved tactile letter tiles and warm earthy surfaces.
- **Gold Accent (Sunlit Amber):** Reserved for coin counters, level progression highlights, and hint/reward badges.
- **Tactile Surfaces:** Crisp white sans-serif typography (`#FFFFFF`) sits on dark pine, warm cedar, and translucent slate tiles for instant legibility in both bright daylight and evening play.

```yaml
colors:
  gold-accent: "#F6BE39"
  on-gold-accent: "#261A00"
  gold-container: "#5C4300"
  on-gold-container: "#FFDFA0"
  wood-tile: "#835425"
  on-wood-tile: "#FFFFFF"
  wood-tile-edge: "#4C2700"
  forest-tile: "#1E4D3B"
  on-forest-tile: "#FFFFFF"
  unsolved-tile: "#111412"
  on-unsolved-tile: "#E2E3E0"
  scrim-dark: "#0C0F0D"
  scrim-light: "#F9FAF6"
  light:
    primary: "#013626"
    on-primary: "#FFFFFF"
    primary-container: "#1E4D3B"
    on-primary-container: "#8CBDA6"
    secondary: "#835425"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFBF87"
    on-secondary-container: "#4C2700"
    tertiary: "#3E2C00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#594100"
    on-tertiary-container: "#DFAA24"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9FAF6"
    on-background: "#1A1C1A"
    surface: "#F9FAF6"
    surface-dim: "#D9DAD7"
    surface-bright: "#F9FAF6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F4F1"
    surface-container: "#EDEEEB"
    surface-container-high: "#E7E8E5"
    surface-container-highest: "#E2E3E0"
    on-surface: "#1A1C1A"
    surface-variant: "#DCE5DE"
    on-surface-variant: "#414944"
    outline: "#717974"
    outline-variant: "#C0C9C2"
    inverse-surface: "#2E312F"
    inverse-on-surface: "#F0F1EE"
    inverse-primary: "#A0D1B9"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#A0D1B9"
    on-primary: "#033827"
    primary-container: "#1E4D3B"
    on-primary-container: "#8CBDA6"
    secondary: "#F9BA82"
    on-secondary: "#4C2700"
    secondary-container: "#683D0F"
    on-secondary-container: "#E6A872"
    tertiary: "#F6BE39"
    on-tertiary: "#402D00"
    tertiary-container: "#594100"
    on-tertiary-container: "#DFAA24"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111412"
    on-background: "#E2E3E0"
    surface: "#111412"
    surface-dim: "#111412"
    surface-bright: "#373A38"
    surface-container-lowest: "#0C0F0D"
    surface-container-low: "#1A1C1A"
    surface-container: "#1E201E"
    surface-container-high: "#282B29"
    surface-container-highest: "#333533"
    on-surface: "#E2E3E0"
    surface-variant: "#414944"
    on-surface-variant: "#C0C9C2"
    outline: "#8A938D"
    outline-variant: "#414944"
    inverse-surface: "#E2E3E0"
    inverse-on-surface: "#2E312F"
    inverse-primary: "#396754"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

**Hubot Sans** drives headlines, level indicators, and bold uppercase puzzle tiles with geometric clarity and sturdy stroke weights. **Commissioner** handles supporting HUD labels, coin counts, and settings copy with calm humanist legibility. **Reddit Mono** provides tabular precision for numeric counters and level indices.

```yaml
typography:
  display-lg:
    fontFamily: "Hubot Sans"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: 0.04em
  display-lg-mobile:
    fontFamily: "Hubot Sans"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: 0.04em
  tile-lg:
    fontFamily: "Hubot Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0.02em
  tile-md:
    fontFamily: "Hubot Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0.02em
  headline-md:
    fontFamily: "Hubot Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0.08em
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0.01em
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0em
  label-lg:
    fontFamily: "Reddit Mono"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.04em
```

## Layout & Spacing

The interface uses a **Locked Portrait Shell** (`h-screen overflow-hidden`) split vertically into two balanced zones beneath a transparent HUD top bar:

- **Top Bar:** Transparent flex header with `px-4 sm:px-8` horizontal padding and `pt-4 sm:pt-6` top safe-area breathing room.
- **Top Half (Crossword Grid):** Centered grid container with `gap-2` (`8px`) on mobile and `sm:gap-3` (`12px`) on iPad portrait, bounded to `max-w-xs sm:max-w-md` so tiles stay crisp and proportionate.
- **Bottom Half (Wheel Container):** Centered responsive square container (`#engine-canvas-placeholder`) framed by a soft circular radial glow (`w-64 h-64 sm:w-80 sm:h-80`), flanked by three floating circular utility buttons anchored to the bottom-right corner (`bottom-6 right-5 sm:bottom-10 sm:right-8`).

A strict `4px` base unit (`8px` primary rhythm) governs all spacing.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 20px
```

## Elevation & Depth

Depth is conveyed through **tactile material layering** rather than heavy drop-shadow clutter:

- **Background Scrim:** A subtle bottom-heavy dark gradient (`bg-gradient-to-b from-scrim-dark/25 via-scrim-dark/15 to-scrim-dark/70`) ensures white HUD text and the interactive wheel remain high-contrast against the alpine lake.
- **Solved Letter Tiles:** Warm cedar/pine blocks use a crisp `1px` top highlight border (`border-white/20`), a `3px` bottom bevel (`border-b-4 border-wood-tile-edge`), and a soft ambient drop shadow (`shadow-lg`) to feel physically raised.
- **Unsolved Grid Tiles:** Semi-transparent dark squares (`bg-unsolved-tile/55 backdrop-blur-sm`) with a subtle `1px` inner border (`border-white/15`) recede into the background.
- **Floating Utility Buttons:** Circular matte-pine/glass buttons (`shadow-lg`) lift cleanly off the lower scrim.

## Shapes

Tiles and HUD badges use friendly, tactile corner radii that feel smooth to the touch without looking bubbly:

- **Crossword Tiles:** `rounded-lg` (`10px`) on mobile and `rounded-xl` (`14px`) on larger containers for a polished wooden-block silhouette.
- **HUD Pills & Coin Badge:** `rounded-full` (`9999px`) for effortless scanning.
- **Circular Action Buttons & Wheel Glow:** `rounded-full` (`9999px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, tactile, and responsive—never jarring or distracting during thoughtful word play.

- **Tile Reveal:** Solved tiles settle into place with a crisp `180ms` ease-out scale and opacity transition.
- **Utility Buttons:** Tactile press-down (`active:scale-95`) lands in `100ms`.
- **Restraint:** No idle looping animations on the grid or background; `transform` and `opacity` only, honoring `prefers-reduced-motion`.

```yaml
motion:
  tile-press:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  tile-reveal:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  overlay-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Calm, encouraging, and unobtrusive. Copy stays minimal so the puzzle itself is the hero.
- **Capitalisation:** Uppercase tracking for level headers (`LEVEL 1752`) and crossword tile letters (`A–Z`); sentence case for settings and tooltips.
- **Numbers:** Tabular numerals (`tabular-nums`) for level numbers and coin balances (`Coins: 232`) so digits never jitter when incremented.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
