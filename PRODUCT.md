# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Creators, founders, and brands who publish short-form video (Reels, TikTok, YouTube Shorts), YouTube long-form, and brand motion pieces, and want an editor who turns raw footage into high-retention, scroll-stopping edits without hand-holding.

## Product Purpose

Convert prospective clients from passive portfolio browsers into qualified project inquiries submitted via the inquiry workflow (stored in Supabase and notified to `theeditrommofficial@gmail.com`) or direct Instagram/email conversations.

## Positioning

VORQEL (AbdulRahman) combines retention psychology, structural pacing, and custom motion graphics across DaVinci Resolve, Adobe After Effects, Adobe Photoshop, and Adobe Illustrator—delivering edits engineered to hold attention past the first second on a predictable 48–72 hour turnaround.

## Operating Context

- Live portfolio projects (vertical 9:16 Reels/Shorts and horizontal 16:9 pieces, served dynamically from Supabase via `/api/public/portfolio-slots`, with local-dev fallback proxy to `https://vorqel.lovable.app/api/public/portfolio-slots` when `SUPABASE_SERVICE_ROLE_KEY` is absent).
- Client inquiries submit to `/api/public/submit-contact` (with strict validation enums for `projectType`, `projectGoal`, `budget`, and `contactMethod`) and are reviewed in `/admin/inquiries` plus forwarded by email.
- Keyboard shortcut `Ctrl + Alt + V` navigates to `/admin`.
- Contact channels: `theeditrommofficial@gmail.com` and Instagram `@vorqel` (`https://www.instagram.com/vorqel/`).

## Capabilities and Constraints

- Stack: TanStack Start + TanStack Router + React 19 + Tailwind CSS v4 + Framer Motion + Supabase (Lovable Cloud compatible).
- Must preserve `/api/public/portfolio-slots`, `/api/public/submit-contact` (and its accepted field enum values), `/admin`, `/admin/inquiries`, and `PortfolioMedia` preview passcode support.
- Two years of dedicated editing, motion graphics, and graphic design experience.
- Software stack: DaVinci Resolve, Adobe After Effects, Adobe Photoshop, Adobe Illustrator.
- Delivery commitment: 48–72 hour turnaround per edit.
- Explicitly excluded: No "Free 3-Second Hook Test" offer, no fabricated metrics, no fake client logos, no invented testimonials, no unconfirmed public pricing tiers.

## Brand Commitments

- Brand name: **VORQEL** — Portfolio of **AbdulRahman** (`@vorqel`).
- Visual direction: High-drama cinematic storytelling studio (Cinema Obsidian `#08090C`, Editorial Crimson `#C82619` / `#FF5A45`, Architectural Ivory `#F4F3EE` contrast act), architectural framing rails, smooth scroll-driven focus choreography, and custom VORQEL V-mark SVG.
