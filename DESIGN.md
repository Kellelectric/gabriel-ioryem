---
version: alpha
name: Gabriel Ioryem Executive
description: Personal site for Gabriel Ioryem, Electrical Engineer and Founder of Kell Electricals Ltd. The visual language comes from switchgear and single-line diagrams, so the site reads as an electrical engineer's.
colors:
  primary: "#13322C"
  forest-deep: "#0A1F1B"
  secondary: "#D9925A"
  copper-soft: "#F0B88B"
  copper-ink: "#8C4519"
  signal: "#F2C230"
  neutral: "#F7F4EF"
  sage: "#E8EEE9"
  graphite: "#1A1C1E"
  slate: "#525D56"
  white: "#FFFFFF"
typography:
  display:
    fontFamily: Cormorant Garamond
    fontSize: 6.3rem
    fontWeight: 500
    lineHeight: 0.94
    letterSpacing: -0.045em
  heading:
    fontFamily: Cormorant Garamond
    fontSize: 4.6rem
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -0.035em
  body:
    fontFamily: Inter
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.75
  technical:
    fontFamily: IBM Plex Mono
    fontSize: 0.875rem
    fontWeight: 500
rounded:
  sm: 6px
  md: 12px
  full: 999px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
    rounded: "{rounded.full}"
  button-on-dark:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.full}"
  link-on-dark:
    backgroundColor: "{colors.forest-deep}"
    textColor: "{colors.copper-soft}"
  section:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.graphite}"
  section-sage:
    backgroundColor: "{colors.sage}"
    textColor: "{colors.slate}"
  accent-text:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.copper-ink}"
  switch-live:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.primary}"
---

# Gabriel Ioryem Executive

## Overview

Engineered, not decorated. One idea runs through the homepage: a conductor. It outlines the portrait, feeds the distribution board, joins the disciplines as a single-line diagram and runs down the approach steps. If an ornament does not carry that idea or a fact, leave it out.

## Colors

- Forest and forest-deep carry the hero, the board, the studies and the footer.
- Copper is the material of the trade. Bright copper is for dark surfaces, fills and lines. Copper-ink is for small text on light surfaces.
- Signal yellow means live: the closed breaker, switched-on toggles, lit windows. Never use it for decoration.
- Ivory is the default light surface. Sage marks the expertise and tools sections. White is for cards only.
- Focus rings are two-tone, forest inside copper, so they show on dark and light.

## Typography

Cormorant Garamond for headings, Inter for everything read at length, IBM Plex Mono only for instrument readings (breaker state, chart axis, step numbers). Headings use lining figures. Sections open with the heading itself, with no numbered or uppercase label above it.

## Layout

Each homepage section has its own composition. The hero fits one screen at laptop sizes, and the portrait scales with viewport height. There is one navigation bar.

## Components

- Distribution board: the breaker and switches share one state with the project brief. Choosing a system also closes the breaker.
- Single-line diagram: sources, then the distribution bar, then loads, with assessment metering the whole system. On phones it becomes one vertical run.
- Discipline icons live in `assets/icons.svg` (24px grid, 1.5 stroke, currentColor).

## Do's and Don'ts

- Do state only facts that are confirmed on the site.
- Do label illustrative data as an illustration.
- Don't state a credential twice on the same screen.
- Don't add motion that keeps running under reduced motion.
