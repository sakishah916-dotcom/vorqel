---
name: VORQEL Studio
description: Daylight Commercial Edit Suite & Production Call Sheet — architectural studio chalk, dense carbon ink, International Cobalt actions, and a dedicated dark Cinema Screening Bay for video playback.
colors:
  primary: "#1240c4"
  primary-deep: "#0d319b"
  signal-tally: "#c83214"
  studio-chalk: "#f4f3ee"
  contact-plate: "#ffffff"
  stone-sunk: "#eae8e0"
  carbon-ink: "#111214"
  slate-body: "#4b4e54"
  cobalt-tint: "#e4e9f7"
  cinema-ground: "#111214"
  cinema-surface: "#181a1f"
  cinema-ink: "#f4f3ee"
  cinema-muted: "#a8adb6"
  destructive: "#b91c1c"
typography:
  display:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  spec-mono:
    fontFamily: "Chivo Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.02em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.contact-plate}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.contact-plate}"
  button-secondary:
    backgroundColor: "{colors.contact-plate}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-ink:
    backgroundColor: "{colors.carbon-ink}"
    textColor: "{colors.studio-chalk}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  input-field:
    backgroundColor: "{colors.contact-plate}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  offer-card-featured:
    backgroundColor: "{colors.contact-plate}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.lg}"
    padding: "36px"
---

# Design System: VORQEL Studio

## Overview

**Creative North Star: "The Daylight Commercial Edit Suite"**

VORQEL rejects the default dark-neon freelancer video-editor template in favor of the tactile clarity of a daylight commercial editing house and production call sheet. Bright architectural chalk grounds (`#f4f3ee`) paired with dense carbon ink (`#111214`) make offers, workflow schedules, and booking controls effortless to read on laptops and phones in daylight, while a single deliberate dark Cinema Screening Bay (`#111214`) frames live video playback and the interactive NLE timeline monitor so color-graded Reels and Shorts pop with theatrical contrast.

Every surface earns its pixel through editorial structure—1px hairline rules, generous negative space, crisp typographic scale jumps, and real interactive utility—rather than decorative purple glows, eyebrow kickers, or generic icon-card grids.

**Key Characteristics:**
- High-contrast daylight studio surfaces (`16.87:1` ink-on-chalk contrast) punctuated by a single dark theatrical Cinema Screening Bay strictly for video work and the live timeline monitor.
- Committed International Cobalt (`#1240c4`) primary action language paired with restrained Studio Tally Vermilion (`#c83214`) reserved for active playhead and zero-risk trial cues.
- Expressive `Bricolage Grotesque` display headlines paired with `Hanken Grotesk` UI/body prose and `Chivo Mono` reserved strictly for timecodes, durations, aspect ratios, and numeric budgets.
- Working on-page conversion controls (`ProjectInquiryForm` + `RetentionMonitor`) with zero fake metrics, zero eyebrow kickers, and full keyboard/reduced-motion accessibility.

## Colors

A disciplined daylight studio neutral core anchored by International Cobalt actions and a single dark screening bay reserved for moving image playback.

### Primary
- **International Cobalt** (`#1240c4`): Primary conversion buttons, active chip selections, primary focus rings, and highlighted headline accents. Achieves `8.22:1` WCAG AAA contrast with white button labels.
- **Deep Cobalt** (`#0d319b`): Hover and active state for primary cobalt buttons.

### Secondary
- **Studio Tally Vermilion** (`#c83214`): Reserved strictly under the 10% highlighting ceiling for the active timeline playhead indicator, monitor recording tally dot, and the free 3-second hook test signal.
- **Cobalt Tint** (`#e4e9f7`): Subtle confirmation badge fill and soft selected accents on daylight surfaces.

### Neutral
- **Architectural Studio Chalk** (`#f4f3ee`): Primary page ground across all editorial, workflow, and booking sections.
- **Contact-Sheet White** (`#ffffff`): Crisp elevated plates for offer tracks, form cards, and inputs.
- **Pressed Stone** (`#eae8e0`): Secondary band surface (`Ways to Start`, footer ground, tab wells, and subtle metadata pills).
- **Carbon Ink** (`#111214`): Primary typography, structural rules, dark secondary CTAs, and the dark Cinema Screening Bay ground (`#111214` with `#181a1f` frame surfaces, `#f4f3ee` headings, and `#a8adb6` secondary metadata at `8.32:1` contrast).
- **Slate Body** (`#4b4e54`): Secondary prose and captions on daylight chalk (`7.51:1` WCAG AAA contrast).

### Named Rules
**The Screening-Bay Boundary Rule.** Dark carbon (`#111214`) belongs strictly to surfaces showing moving video or timeline geometry (`RetentionMonitor`, `Selected edits` screening band, and `VideoPlayerModal`). Editorial, process, and booking surfaces remain in daylight chalk (`#f4f3ee`).

**The Zero-Halo Rule.** Never place zero-offset glowing drop shadows, ambient blurred blobs, or gradient text behind buttons or headings. Depth comes from crisp 1px borders and restrained offset shadows.

## Typography

**Display Font:** `Bricolage Grotesque` (fallback: `ui-sans-serif, system-ui, sans-serif`)
**Body Font:** `Hanken Grotesk` (fallback: `ui-sans-serif, system-ui, sans-serif`)
**Measurement / Spec Mono:** `Chivo Mono` (fallback: `ui-monospace, SFMono-Regular, monospace`)

**Character:** `Bricolage Grotesque` brings unmistakable editorial authority and ink-trap personality at large display sizes without falling into common AI font clichés, while `Hanken Grotesk` keeps UI forms and client copy clean, compact, and effortless to scan.

### Hierarchy
- **Display** (`800`, `2.4rem` mobile to `4.5rem` desktop, `0.95` line-height, `-0.035em` tracking): Page hero thesis statement only.
- **Headline** (`800`, `1.875rem` mobile to `3rem` desktop, `1.04` line-height, `-0.03em` tracking): Major section headings that carry their own weight without eyebrow kickers.
- **Title** (`700`, `1.25rem–1.75rem`, `1.2–1.25` line-height): Ledger theses, offer card headings, and portfolio reel titles.
- **Body** (`400–600`, `0.875rem–1.125rem`, `1.55–1.65` line-height, constrained to `46ch–60ch` measure): Value propositions, craft explanations, workflow notes, and form copy.
- **Spec Mono** (`500–600`, `0.6875rem–0.75rem`, `tabular-nums`): Timecodes (`00:00:01:18`), delivery windows (`48–72h`, `Day 0`), aspect ratios (`9:16`, `16:9`), reel indices (`REEL 01`), and budget ranges (`$100–300`).

### Named Rules
**The Honest Mono Rule.** `Chivo Mono` is used strictly for real measurements, timecodes, durations, aspect ratios, and numeric prices—never as decorative costume for ordinary prose labels.

**The No-Kicker Rule.** Headings stand alone without uppercase eyebrow labels above them. If context is needed, fold it into the heading or a crisp supporting line below.

## Layout

Built on a 12-column responsive container (`max-w-7xl`, `20px` mobile to `40px` desktop horizontal padding) with crisp `1px` architectural section dividers (`rgba(17, 18, 20, 0.13)`) and asymmetric pairings (`7/5` hero spread, `5/7` sticky craft ledger, `5/7` asymmetric offer tracks, `6/6` workflow-and-studio split, `5/7` direct-contact-and-booking desk).

Vertical rhythm alternates crisp daylight bands (`py-20` to `py-28`) with one dense dark Cinema Screening Bay (`#work`), ensuring more space above headings than below them and zero empty vertical dead zones. All interactive buttons, chips, and inputs maintain at least `40px–50px` height for comfortable thumb and pointer targeting.

## Elevation & Depth

Surfaces rely primarily on tonal contrast (`#f4f3ee` chalk vs `#ffffff` white plate vs `#eae8e0` stone) and crisp `1px` borders (`rgba(17, 18, 20, 0.13)` resting, `rgba(17, 18, 20, 0.28)` strong interactive). Offset shadows appear only on primary floating containers and modals.

### Shadow Vocabulary
- **Studio Elevation** (`box-shadow: 0 12px 32px -16px rgba(17, 18, 20, 0.14), 0 2px 6px -2px rgba(17, 18, 20, 0.06)`): Applied to featured offer cards and the inline booking desk card.
- **Cinema Elevation** (`box-shadow: 0 24px 56px -24px rgba(0, 0, 0, 0.45), 0 4px 12px -4px rgba(0, 0, 0, 0.25)`): Applied to the dark `RetentionMonitor`, `ContactModal`, and `VideoPlayerModal`.

## Shapes

Architectural crispness with restrained utility radii: `4px` (`rounded`) on track segments and metadata chips, `6px` (`rounded-md`) on all buttons, form fields, and filter controls, and `8px` (`rounded-lg`) on top-level cards, monitors, and modals. Pill-shaped (`9999px`) buttons are avoided on public surfaces to maintain editorial call-sheet geometry; circles are reserved strictly for the play button inside video frames and the live recording dot.

## Components

### Buttons
- **Shape:** Subtle architectural radius (`6px`), minimum height `42px–50px`, crisp `600` weight label.
- **Primary:** Solid International Cobalt (`#1240c4`) with white text (`#ffffff`), shifting cleanly to Deep Cobalt (`#0d319b`) on hover with `2px` cobalt focus-visible ring (`2px` offset).
- **Secondary:** Contact-sheet white (`#ffffff`) with `1px` strong carbon border (`rgba(17, 18, 20, 0.28)`), shifting to Pressed Stone (`#eae8e0`) and solid carbon border on hover.
- **Ink Action:** Solid Carbon Ink (`#111214`) with Studio Chalk text (`#f4f3ee`), shifting to International Cobalt on hover.

### Chips & Selectable Controls
- **Style:** `6px` radius, `1px` strong border, `min-h-[40px]`, explicit `aria-pressed` state.
- **State:** Active selection flips cleanly to solid International Cobalt (`#1240c4`) with white text (or solid Carbon Ink for contact-method toggles); inactive state sits on white plate with dark hover border.

### Inputs & Fields
- **Style:** Contact-sheet white (`#ffffff`), `1px` border (`rgba(17, 18, 20, 0.22)`), `6px` radius, `min-h-[44px]`, persistent visible `<label>` directly above every input.
- **Focus:** `1px` `#1240c4` border plus soft `2px` cobalt ring (`rgba(18, 64, 196, 0.20)`).
- **Error:** Inline alert block (`#b91c1c` text on soft crimson tint) naming what is missing and how to fix it without clearing form inputs.

### Navigation
- **Style:** Sticky `64px` topbar on translucent chalk (`rgba(244, 243, 238, 0.95)`) with `1px` bottom rule, custom geometric VORQEL V-mark + tracked wordmark left, 4 plain-language section links center, single primary Cobalt CTA right, and accessible collapsible drawer on mobile (`< 768px`).

### Signature Component: `RetentionMonitor`
- An interactive dark carbon (`#111214`) 4-track NLE timeline breakdown embedded in the hero spread. Visitors switch between `Hook (0:00–0:03)`, `Pacing (0:03–0:18)`, `Motion (0:18–0:35)`, and `Payoff (0:35–0:45)` tabs or click individual color-coded track clips (`V3 GFX`, `V2 TYPE`, `V1 CUT`, `A1 MIX`) to snap the vermilion playhead and read exact raw-footage fixes alongside a direct link to claim a free 3-second hook test.

## Do's and Don'ts

### Do:
- **Do** keep body and secondary text contrast at WCAG AA/AAA (`>= 7:1` on daylight chalk, `>= 8:1` in the Cinema Screening Bay).
- **Do** use the dark Cinema Screening Bay (`#111214`) strictly to frame video work and timeline monitors.
- **Do** keep `Chivo Mono` reserved for real measurements, timecodes, durations, aspect ratios, and budget ranges.
- **Do** preserve keyboard focus indicators (`2px solid #1240c4`), `Skip to main content`, `prefers-reduced-motion`, and `>= 44px` hit areas on all primary controls.

### Don't:
- **Don't** add eyebrow kickers above section or card headings.
- **Don't** use same-size icon-in-box feature cards, glowing purple gradients, floating blurred orbs, or custom cursor hijacks.
- **Don't** fabricate client metrics, view counts, testimonials, or unconfirmed pricing tiers.
- **Don't** replace working inline booking actions with modal-only dead ends.
