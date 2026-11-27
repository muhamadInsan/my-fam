---
name: "My Fam"
description: "Warm, eye-friendly editorial design system for Indonesian children's educational book discovery and bundling across ages 1–12."
---

## Overview

My Fam is a warm, trustworthy, and joyful editorial design system crafted for Indonesian parents (Ibu & Bapak) discovering age-appropriate educational books for children aged 1 to 12. Inspired by the structured age navigation of Usborne and the reassuring, family-centered warmth of local Indonesian literacy brands, the interface balances full-color vibrancy with eye-friendly restraint.

We use a **Tactile Editorial** style: crisp white surfaces (`#FFFFFF` / `#F4F7FA`) keep book covers vibrant, deep charcoal (`#292F36`) grounds typography and navigation, fresh turquoise mint (`#4ECDC4` / `#006A65`) anchors primary actions and age tags, and playful coral red (`#FF6B6B`) highlights developmental milestones, badges, and promo callouts. The emotional tone is modern, fresh, trustworthy, and practical—helping busy parents find the right book in seconds without visual fatigue.

## Colors

The palette adapts the requested Coolors spectrum (`#292F36`, `#4ECDC4`, `#FFFFFF`, `#FF6B6B`) into contrast-compliant semantic tokens for extended reading on mobile and desktop.

- **Primary (Deep Teal & Turquoise Mint `#006A65` / `#4ECDC4`):** Anchors primary calls to action, active age filters, and key purchase buttons (`primary-container` uses `#4ECDC4` with deep teal ink `#003734`).
- **Secondary (Charcoal Slate & Mint `#292F36` / `#4ECDC4`):** Grounds the announcement bar and crisp age/category badges with high legibility.
- **Tertiary & Coral Accent (`#FF6B6B` / `#AE2F34`):** Playful coral red accents for star ratings, bundling highlights, and savings callouts, paired with deep ink (`#4A0008`) for WCAG AA contrast.
- **Crisp White Surface (`#FFFFFF`):** Clean, airy canvas with subtle cool-slate tonal containers (`#F4F7FA`).

```yaml
colors:
  sunshine: "#FF6B6B"
  lemon: "#4ECDC4"
  sunshine-container: "#FFEDEB"
  on-sunshine-container: "#4A0008"
  light:
    primary: "#006A65"
    on-primary: "#FFFFFF"
    primary-container: "#4ECDC4"
    on-primary-container: "#003734"
    secondary: "#292F36"
    on-secondary: "#FFFFFF"
    secondary-container: "#4ECDC4"
    on-secondary-container: "#003734"
    tertiary: "#AE2F34"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEDEB"
    on-tertiary-container: "#68000F"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFFFFF"
    on-background: "#292F36"
    surface: "#FFFFFF"
    surface-dim: "#D5DAE4"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F7FA"
    surface-container: "#E9EEF4"
    surface-container-high: "#E0E7EF"
    surface-container-highest: "#D7E0EA"
    on-surface: "#292F36"
    surface-variant: "#D7E5E3"
    on-surface-variant: "#3D4948"
    outline: "#54615F"
    outline-variant: "#BCC9C7"
    inverse-surface: "#292F36"
    inverse-on-surface: "#ECF1FA"
    inverse-primary: "#5DD9D0"
  dark:
    primary: "#6EE9E0"
    on-primary: "#003734"
    primary-container: "#4ECDC4"
    on-primary-container: "#003734"
    secondary: "#FFB3B0"
    on-secondary: "#68000F"
    secondary-container: "#901822"
    on-secondary-container: "#FFEDEB"
    tertiary: "#FF6B6B"
    on-tertiary: "#2D0005"
    tertiary-container: "#8C1520"
    on-tertiary-container: "#FFEDEB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0E141A"
    on-background: "#DDE3EC"
    surface: "#0E141A"
    surface-dim: "#0E141A"
    surface-bright: "#343A41"
    surface-container-lowest: "#090F15"
    surface-container-low: "#161C23"
    surface-container: "#1A2027"
    surface-container-high: "#252B31"
    surface-container-highest: "#2F353C"
    on-surface: "#DDE3EC"
    surface-variant: "#3D4948"
    on-surface-variant: "#BCC9C7"
    outline: "#869391"
    outline-variant: "#3D4948"
    inverse-surface: "#DDE3EC"
    inverse-on-surface: "#292F36"
    inverse-primary: "#006A65"
```

## Typography

We pair **Playfair Display** for storybook-inspired editorial headlines with **Poppins** for friendly, highly legible body copy, age badges, and UI controls. **Spline Sans Mono** is reserved for ISBN codes, SKU numbers, and tabular pricing metadata.

Every display and headline level above `32px` defines a `-mobile` counterpart (`<= 32px`) to ensure comfortable reading on Indonesian mobile viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Poppins"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Poppins"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.15px
  label-sm:
    fontFamily: "Poppins"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **Mobile-First Fluid Grid** on viewports below `768px` (4-column, `16px` page margins) and a **Fixed-Max-Width 12-Column Grid** (`max-w-[1280px]` centered) on desktop with `24px` gutters and `64px` vertical section rhythm.

Interactive touch targets (age filter pills, book cards, cart buttons) maintain a minimum `44px` height on mobile so parents can browse one-handed.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies primarily on **Tonal Layering** rather than heavy drop shadows: the base page sits on `surface` (`#FFF8F6`), featured bands use `surface-container-low` (`#FFF1ED`), and interactive book cards sit on `surface-container-lowest` (`#FFFFFF`) with a subtle `1px` `outline-variant` (`#DEC0B7`) border. When elevated (such as floating cart bars or hover states on book cards), use soft, warm-tinted ambient shadows (`0 8px 24px rgba(36, 25, 22, 0.06)`).

## Shapes

Shapes evoke physical picture books and friendly tactile blocks: generous rounded corners on cards (`16px`) and hero containers (`24px`), paired with pill-shaped (`9999px`) age filters and primary buttons. Inner thumbnails inside padded cards step down one radius level (`12px` inside `16px` cards).

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is gentle, tactile, and responsive—resembling the turn of a sturdy board-book page. Interactive hover and press states respond within `150ms`, while drawers and modals enter smoothly over `250ms` with a decelerating curve. Decorative looping animations are avoided to keep the reading environment calm.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, reassuring, and practical—speaking like a trusted parenting friend and child literacy advisor (*"Bantu Si Kecil jatuh cinta pada membaca tanpa gadget"*, *"Tahan sobek & aman untuk balita"*). Avoid overly formal corporate jargon or pushy sales hype.
- **Language & Capitalisation:** Indonesian (Bahasa Indonesia) in sentence case for headlines and body copy, with clear age tags (`Usia 1–3 Tahun`, `Usia 4–6 Tahun`, `Usia 7–9 Tahun`, `Usia 10–12 Tahun`) and format badges (`Board Book`, `Wipe-Clean`, `Lift-the-Flap`, `Komik Sains`).
- **Button & Action Labels:** Action-oriented verb phrases naming the outcome (*"Lihat Koleksi Usia 1–3"*, *"Intip Isi Buku"*, *"Tambah ke Keranjang"*, *"Konsultasi via WhatsApp"*).
- **Numbers & Currency:** Indonesian Rupiah formatted as `Rp 145.000` with `tabular-nums`, and clear savings labels on bundling packages (*"Hemat Rp 85.000"*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html`: `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html`: `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html`: `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html`: `typography-display`, `typography-body`, `typography-label`
