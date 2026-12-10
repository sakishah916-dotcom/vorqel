# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Creators, founders, and brands who publish short-form video (Reels, TikTok, YouTube Shorts) and brand motion pieces, and want an editor who can turn raw footage and ideas into high-retention, scroll-stopping content without hand-holding. They arrive on desktop or mobile (often directly from Instagram `@vorqel` or an outreach link), scan the work within seconds, evaluate craft and reliability, and decide whether to book a project or request a free test-hook/audit.

## Product Purpose

Convert prospective clients from passive portfolio browsers into qualified project inquiries submitted via the inquiry workflow (stored in Supabase and notified to `theeditrommofficial@gmail.com`) or direct Instagram/email conversations. Success means visitors immediately see AbdulRahman's craft, trust his process and turnaround, understand how working together removes friction, and take action on a concrete low-friction entry offer (free test-hook / retention audit or full project brief).

## Positioning

VORQEL (AbdulRahman) combines retention psychology, structural pacing, and custom motion graphics across DaVinci Resolve, After Effects, Adobe Photoshop, and Adobe Illustrator—delivering edits engineered to hold attention from frame one rather than relying on generic templates or flashy effects without story logic. Clients can de-risk hiring through a concrete 48–72 hour turnaround commitment and a free test-hook / retention audit before committing to a full project.

## Operating Context

- Live portfolio projects (vertical 9:16 Reels/Shorts and horizontal 16:9 pieces, with thumbnails, tags, descriptions, and tools used) are managed in `/admin` and served dynamically from Supabase via `/api/public/portfolio-slots`.
- Client inquiries submit to `/api/public/submit-contact` (with strict validation enums for `projectType`, `projectGoal`, `budget`, and `contactMethod`) and are reviewed in `/admin/inquiries` plus forwarded by email.
- Keyboard shortcut `Ctrl + Alt + V` navigates to `/admin`.
- Contact channels: `theeditrommofficial@gmail.com` and Instagram `@vorqel` (`https://www.instagram.com/vorqel/`).

## Capabilities and Constraints

- Stack: TanStack Start + TanStack Router + React 19 + Tailwind CSS v4 + Framer Motion + Supabase (Lovable Cloud compatible).
- Must preserve `/api/public/portfolio-slots`, `/api/public/submit-contact` (and its accepted field enum values), `/admin`, `/admin/inquiries`, and `PortfolioMedia` preview passcode support.
- Must gracefully handle both populated Supabase video slots and empty/offline local states without breaking layout.
- Two years of dedicated self-taught editing, motion graphics, and graphic design experience.
- Software stack: DaVinci Resolve, Adobe After Effects, Adobe Photoshop, Adobe Illustrator.
- Offers: 48–72 hour turnaround delivery; free test-hook / retention audit as a low-friction client entry point; full project inquiries for Short-form Content, Motion Graphics, YouTube Editing, and custom creative work.

## Brand Commitments

- Brand name: **VORQEL** — Portfolio of **AbdulRahman** (`@vorqel`).
- User explicitly requested exploring a completely fresh visual direction via Impeccable (replacing the old dark-purple Lovable template; editorial / light / distinct studio world open to Impeccable's roll).
- Custom geometric VORQEL V-mark SVG exists as an available brand asset if fitting, without forcing the old dark palette.

## Evidence on Hand

- Live video portfolio loaded dynamically from `/api/public/portfolio-slots` (vertical 9:16 and horizontal 16:9 videos + thumbnails + tools metadata).
- Real contact channels: `theeditrommofficial@gmail.com` and `https://www.instagram.com/vorqel/`.
- Verified software stack: DaVinci Resolve, Adobe After Effects, Adobe Photoshop, Adobe Illustrator.
- Verified promises: 48–72 hour turnaround delivery and free test-hook / retention audit offer.
- Absences (DO NOT FABRICATE): No verified client logos, no invented view counts/millions-of-views claims, no fake testimonials, no unconfirmed dollar pricing tiers on the public page.

## Product Principles

1. **Proof before persuasion:** Put real video work and tangible editing mechanics in front of the client early instead of burying them beneath generic agency buzzwords.
2. **Sell the outcome, never the software alone:** Frame every capability around viewer retention, scroll-stopping first three seconds, visual clarity, and effortless collaboration.
3. **Zero friction to hire:** Offer a concrete, risk-free starting step (free test-hook / retention audit) alongside a fast, structured project inquiry flow.
4. **Honest craft over hype:** Zero fabricated metrics, fake client quotes, or AI-template fluff; earn authority through editorial precision, pacing, and visual restraint.
5. **Preserve every working system:** Keep Supabase dynamic portfolio loading, contact submission APIs, and admin tools 100% functional.
