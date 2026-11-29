---
name: "SnapShuffle Design System"
description: "A calm, editorial dark-mode design system for SnapShuffle, an adult photo-puzzle mobile game where high-resolution photography is the hero."
---

## Overview

SnapShuffle blends the quiet polish of a modern travel and photography app with the tactile satisfaction of a casual tile-swapping puzzle game. Designed for adults seeking a relaxing yet engaging mental challenge, the interface frames real-world photography with deep navy-charcoal surfaces, subtle frosted glass panels, and generous rounded corners. Warm golden amber guides primary actions, while restrained per-category accents distinguish each themed world without ever competing with the photos themselves.

## Colors

A deep navy-charcoal canvas (`#0F131E` to `#1B1F2B`) keeps focus on the full-color photography and prevents harsh halation. Warm golden amber (`#F5A623`) anchors primary calls to action, paired with high-contrast dark text (`#291800`) on amber surfaces. Category worlds and difficulty badges use distinct, balanced accents.

- **Primary & Amber Accent:** Warm golden amber (`#F5A623`) for "Play", "Next Level", and primary interactive states.
- **Category Accents:** Emerald green (`#34D399`) for Animals, sky blue (`#38BDF8`) for Famous Places, warm tangerine (`#FB923C`) for Food, sage teal (`#2DD4BF`) for Nature, and soft indigo (`#818CF8`) for Cities.
- **Status & Economy:** Crimson (`#EF4444`) for Hard tags, low-move/low-time warnings, and Lives heart; royal violet (`#A855F7`) for Super Hard tags; gold (`#FBBF24`) for Coins; emerald (`#10B981`) for completion checks.

```yaml
colors:
  amber-accent: "#F5A623"
  on-amber-accent: "#291800"
  world-animals: "#34D399"
  world-places: "#38BDF8"
  world-food: "#FB923C"
  world-nature: "#2DD4BF"
  world-cities: "#818CF8"
  heart-red: "#F43F5E"
  coin-gold: "#FBBF24"
  hard-red: "#EF4444"
  on-hard-red: "#1C1C1C"
  super-hard-purple: "#9333EA"
  on-super-hard-purple: "#FFFFFF"
  success: "#10B981"
  on-success: "#052E16"
  light:
    primary: "#835500"
    on-primary: "#FFFFFF"
    primary-container: "#F5A623"
    on-primary-container: "#291800"
    secondary: "#7A5828"
    on-secondary: "#FFFFFF"
    secondary-container: "#FECF94"
    on-secondary-container: "#452B00"
    tertiary: "#00658A"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    surface: "#FAF8FF"
    surface-container-low: "#F2F3FF"
    surface-container: "#EAEDFD"
    surface-container-high: "#E5E7F7"
    on-surface: "#171B26"
    on-surface-variant: "#524534"
    outline: "#857462"
    outline-variant: "#D7C3AE"
  dark:
    primary: "#FFB955"
    on-primary: "#291800"
    primary-container: "#F5A623"
    on-primary-container: "#291800"
    secondary: "#ECBF85"
    on-secondary: "#291800"
    secondary-container: "#262A35"
    on-secondary-container: "#DFE2F2"
    tertiary: "#7CD0FF"
    on-tertiary: "#00344A"
    error: "#FF5449"
    on-error: "#2A2A2A"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    surface: "#0F131E"
    surface-dim: "#0A0E19"
    surface-container-low: "#171B26"
    surface-container: "#1B1F2B"
    surface-container-high: "#262A35"
    surface-container-highest: "#313441"
    on-surface: "#EEF0FF"
    on-surface-variant: "#A7ABBA"
    outline: "#737784"
    outline-variant: "#2C303C"
```

## Typography

**Ubuntu** brings a friendly, slightly rounded geometric warmth to titles, level numbers, and primary buttons without feeling juvenile. **Alata** handles clean UI labels, category descriptions, and popup copy with crisp legibility on mobile screens. **Spline Sans Mono** renders countdown timers, move counters, and coin/life figures in tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Ubuntu"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Ubuntu"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Ubuntu"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Ubuntu"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Ubuntu"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Ubuntu"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Alata"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Alata"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Ubuntu"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Alata"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Ubuntu"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Designed for portrait 9:16 mobile viewports (390px logical width) with generous phone safe-area padding at top and bottom (`20px` horizontal page margin, `16px` top/bottom safe-area buffer). All interactive touch targets meet a minimum `44px × 44px` hit area for comfortable one-handed thumb play. Spacing follows a strict `4px` / `8px` scale.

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

Hierarchy is built through **tonal navy-charcoal layering** (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`), **gentle glassmorphism** (`backdrop-blur-md` with translucent dark fills and subtle `1px` `outline-variant` borders) for HUD pills, headers, and overlays, and **soft ambient shadows** for lifted puzzle tiles mid-drag and primary amber CTA buttons.

## Shapes

Soft, approachable geometry frames the square photography without sharp edges. Primary buttons and resource pills use full pill radii (`9999px`); cards, modals, and world thumbnails use `20px` (`lg`) or `28px` (`xl`); puzzle tiles and square header icon buttons use `12px` (`DEFAULT`) or `8px` (`sm`) so locked tile groups read seamlessly when their inner gaps close.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion feels tactile and calm: tiles lift slightly on drag (`scale(1.06)` with ambient shadow) and snap into locked groups with a crisp `140ms` ease-out settle. HUD chips and buttons respond within `100ms`, while win/fail popups enter with a gentle `240ms` decelerating scale-and-fade.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  tile-snap:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is calm, encouraging, and ultra-concise—never noisy or overly arcade-like. Action buttons use clear verb/outcome phrases ("Play · Level 23", "Next Level", "+5 Moves · 50", "Give up (−1 ❤)"). Difficulty tags use uppercase short labels ("HARD", "SUPER HARD"). Numbers, timers (`0:42`), and resource counts (`5`, `250`) always use tabular monospace numerals.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
