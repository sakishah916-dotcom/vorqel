---
name: VORQEL Cinema Studio
description: Theatrical Cinema Obsidian, Editorial Crimson, and High-Contrast Architectural Ivory — monumental kinetic typography, live playable NLE timeline suite, and real video showreel showcase.
colors:
  primary: "#c82619"
  primary-bright: "#ff5a45"
  obsidian-stage: "#08090c"
  cinema-card: "#111318"
  ivory-ink: "#f5f3ee"
  cinema-muted: "#a9aeb8"
  paper-ground: "#f4f3ee"
  paper-ink: "#0b0c0f"
  paper-muted: "#44474e"
typography:
  display:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "5.25rem"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.0
    letterSpacing: "-0.032em"
  body:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  spec-mono:
    fontFamily: "Chivo Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "4px"
  md: "6px"
  lg: "12px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  section: "112px"
components:
  button-hero-primary:
    backgroundColor: "{colors.ivory-ink}"
    textColor: "{colors.obsidian-stage}"
    rounded: "{rounded.md}"
    padding: "12px 28px"
  button-crimson:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "12px 24px"
---

# Design System: VORQEL Cinema Studio

## Overview

**Creative North Star: "The Director's Screening Stage"**

VORQEL stages AbdulRahman's video editing and motion graphics portfolio like an interactive Awwwards cinema production: deep obsidian screening grounds (`#08090c`) showcase live video work without glare, a full-bleed editorial crimson manifesto break (`#c82619`) jolts visual rhythm mid-scroll, and a crisp architectural ivory band (`#f4f3ee`) delivers high-contrast readability for capabilities, workflow, and project booking.

**Key Characteristics:**
- Three-act luminance choreography: Obsidian Cinema (`17.96:1`) → Full-Bleed Editorial Crimson (`5.60:1`) → Architectural Ivory (`17.60:1`) → Obsidian Finale.
- Purposeful focus-directing motion: global scroll playhead bar, right-edge chapter rail (`01 / 05`), masked kinetic display entrance, sibling focus dimming in the video gallery, scroll-driven crimson manifesto parallax, and a live playable/scrubbable mini-NLE timeline suite (`RetentionMonitor`).
- Zero AI slop: no glowing purple halos, no eyebrow kickers above headings, no generic 4-card icon grids, and full `MotionConfig reducedMotion="user"` compliance.

## Colors

### Primary
- **Editorial Crimson** (`#c82619`): Primary form submission CTAs, manifesto band ground, and active selection states (`5.60:1` with white).
- **Signal Vermilion** (`#ff5a45`): High-contrast highlight accent on obsidian (`6.45:1`), active playhead indicator, and chapter dot.

### Neutral
- **Cinema Obsidian** (`#08090c`): Primary screening ground for Hero, Selected Edits, Interactive NLE Timeline, and Booking Finale.
- **Cinema Plate** (`#111318`): Elevated frame containers for video reels and timeline monitor.
- **Stark Ivory** (`#f5f3ee`): Primary foreground on obsidian (`17.96:1`) and Stark White primary hero CTA.
- **Cinema Muted** (`#a9aeb8`): Secondary prose and timecode metadata on obsidian (`8.94:1`).
- **Architectural Ivory** (`#f4f3ee`) with **Carbon Ink** (`#0b0c0f`, `17.60:1`) and **Slate Ink** (`#44474e`, `8.37:1`): Daylight editorial contrast act for Capabilities, Process, Behind VORQEL, and the Booking Form surface.

## Typography

**Display Font:** `Bricolage Grotesque` (`600–800`)
**Body Font:** `Hanken Grotesk` (`400–700`)
**Timecode / Spec Mono:** `Chivo Mono` (`400–600`, `tabular-nums` strictly for timecodes, turnaround windows, aspect ratios, counts, and budget chips)

## Layout

12-column responsive architecture (`max-w-7xl`) paired with a fixed right-edge chapter indicator (`xl+`), asymmetric 7/5 hero spread with live looping showreel, 6-column cinema reel gallery (2-up `16:9` widescreen + 3-up `9:16` vertical reels), full-width 5/7 playable NLE timeline suite, interactive capabilities accordion, and 5/7 direct booking desk.

## Do's and Don'ts

### Do:
- **Do** use focus-directing motion (sibling card dimming, active accordion focus, live playhead tracking) to guide the viewer's eye straight to the craft and CTA.
- **Do** seek video cards to a real visible frame (`#t=0.8`) when no separate thumbnail exists.
- **Do** keep every interactive target `>= 42px` and honor `prefers-reduced-motion`.

### Don't:
- **Don't** add eyebrow kickers above headings or generic 4-card icon-in-box grids.
- **Don't** add purple glows, blurred floating blobs, or fabricated client metrics/testimonials.
