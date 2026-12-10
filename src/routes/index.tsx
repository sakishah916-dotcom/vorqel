import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, Copy, Instagram, Mail, Menu, X } from "lucide-react";
import { PortfolioMedia, type PortfolioSlot } from "@/components/PortfolioMedia";
import { ProjectInquiryForm, type InquiryIntent } from "@/components/ProjectInquiryForm";
import { RetentionMonitor } from "@/components/RetentionMonitor";
import { VorqelMark } from "@/components/VorqelMark";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VORQEL — AbdulRahman | High-Retention Video Editing & Motion Graphics" },
      {
        name: "description",
        content:
          "High-retention Reels, Shorts, and custom motion graphics for creators, founders, and brands. Delivered in 48–72 hours. Claim a free 3-second hook test.",
      },
      { property: "og:title", content: "VORQEL — High-Retention Video Editing & Motion Graphics" },
      {
        property: "og:description",
        content:
          "Edits that hold viewers past the third second. 48–72 hour delivery and a free 3-second hook test before you commit.",
      },
    ],
  }),
  component: Index,
});

const EMAIL = "theeditrommofficial@gmail.com";
const MAILTO = `mailto:${EMAIL}`;
const INSTAGRAM = "https://www.instagram.com/vorqel/";

const NAV_ITEMS = [
  { href: "#work", label: "Work" },
  { href: "#craft", label: "Why VORQEL" },
  { href: "#offers", label: "Ways to Start" },
  { href: "#studio", label: "Workflow & Tools" },
] as const;

const CRAFT_LEDGER = [
  {
    title: "The first 3 seconds are engineered, not guessed.",
    body: "Viewers decide before your second sentence finishes. I open straight on tension—pairing a visual anchor, deliberate frame movement, and clean audio timing so thumbs stop on Reels, Shorts, and TikTok.",
    outcome: "Higher hold rate in the opening window",
  },
  {
    title: "Custom motion graphics built from scratch—zero preset packs.",
    body: "Template captions and bouncy CapCut overlays flatten brand authority. I design vector callouts, UI breakdowns, and eased typography specifically for your visual identity in After Effects, Illustrator, and Photoshop.",
    outcome: "Content that looks like a flagship brand, not a template",
  },
  {
    title: "Send raw footage and a voice note. I handle the rest.",
    body: "You shouldn't spend evenings writing frame-by-frame editing instructions. I cut the narrative, build the pacing rhythm, animate graphics, mix audio, and grade color in DaVinci Resolve so exports arrive ready to post.",
    outcome: "Hours back every week without sacrificing taste",
  },
  {
    title: "48–72 hour turnaround you can actually publish around.",
    body: "Consistency wins short-form distribution. Every edit follows a clear production schedule with a focused revision pass—so your posting calendar stays locked.",
    outcome: "Predictable delivery from raw drop to final export",
  },
] as const;

const WORKFLOW_STAGES = [
  {
    window: "Day 0",
    title: "Drop raw footage & direction",
    detail:
      "Share clips via Drive, Dropbox, or Frame.io with a quick note on your goal or reference link—no bloated onboarding docs.",
  },
  {
    window: "Hours 0–48",
    title: "Story cut, retention pacing & custom motion",
    detail:
      "I tighten the narrative, lock the 3-second hook, animate bespoke After Effects graphics, balance dialogue/SFX, and grade in DaVinci Resolve.",
  },
  {
    window: "Hours 48–72",
    title: "Focused polish & ready-to-post masters",
    detail:
      "Review one tight cut, request any frame-accurate tweaks, and receive clean 9:16 or 16:9 exports ready for Instagram, TikTok, or YouTube.",
  },
] as const;

const STUDIO_TOOLS = [
  {
    name: "DaVinci Resolve",
    role: "Story cut, retention pacing, color grading, dialogue & SFX mix",
  },
  {
    name: "Adobe After Effects",
    role: "Custom motion graphics, UI animations, kinetic typography",
  },
  {
    name: "Adobe Photoshop",
    role: "Thumbnails, visual compositing, frame retouching",
  },
  {
    name: "Adobe Illustrator",
    role: "Clean vector assets, icons, diagrams & brand callouts",
  },
] as const;

function Index() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [inlineIntent, setInlineIntent] = useState<InquiryIntent>("hook-test");
  const [inlineReference, setInlineReference] = useState<string | undefined>(undefined);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const jumpToBooking = (intent: InquiryIntent, reference?: string) => {
    setInlineIntent(intent);
    if (reference !== undefined) setInlineReference(reference);
    setMobileNavOpen(false);
    const el = document.getElementById("book");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = MAILTO;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Persistent Architectural Topbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-foreground"
            aria-label="VORQEL Home"
          >
            <VorqelMark className="h-5 w-5" />
            <span className="font-display text-base font-extrabold tracking-[0.16em]">VORQEL</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToBooking("hook-test")}
              className="hidden min-h-[42px] items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-glow sm:inline-flex cursor-pointer"
            >
              Free 3s Hook Test
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border-strong bg-card text-foreground md:hidden cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-border bg-background px-5 py-4 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="flex min-h-[44px] items-center text-sm font-medium text-foreground"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => jumpToBooking("hook-test")}
                className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground cursor-pointer"
              >
                Claim Free 3s Hook Test
                <ArrowRight className="h-4 w-4" />
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content">
        {/* First Viewport: Editorial Production Masthead + Interactive Retention Monitor */}
        <section id="top" className="border-b border-border">
          <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
            <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left 7 Cols: Offer, Proof Specs & Primary Action */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <h1 className="font-display text-[2.4rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-foreground text-balance sm:text-6xl lg:text-[4.5rem]">
                    Edits that hold viewers past the{" "}
                    <span className="text-primary">third second.</span>
                  </h1>

                  <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
                    I&apos;m AbdulRahman—the editor behind{" "}
                    <span className="font-semibold text-foreground">VORQEL</span>. I turn raw
                    footage into high-retention Reels, Shorts, and custom motion graphics for
                    creators, founders, and brands, delivered in 48–72 hours.
                  </p>

                  <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
                    <button
                      id="hero-primary-cta"
                      type="button"
                      onClick={() => jumpToBooking("hook-test")}
                      className="group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow cursor-pointer"
                    >
                      Request a Free 3-Second Hook Test
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </button>

                    <a
                      href="#work"
                      className="inline-flex min-h-[50px] items-center justify-center rounded-md border border-border-strong bg-card px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground hover:bg-secondary"
                    >
                      Watch Selected Edits
                    </a>
                  </div>
                </div>

                {/* Production Spec Strip — Real Verified Commitments Only */}
                <dl className="mt-7 grid grid-cols-3 gap-3 border-t border-border pt-5 sm:mt-10 sm:gap-6 sm:pt-6">
                  <div>
                    <dt className="font-mono-spec text-base font-semibold text-foreground sm:text-lg">
                      48–72h
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                      Delivery per edit from raw drop
                    </dd>
                  </div>
                  <div className="border-l border-border pl-3 sm:pl-6">
                    <dt className="font-display text-base font-bold text-signal sm:text-lg">
                      Free 3s Test
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                      Proof on your clip before hiring
                    </dd>
                  </div>
                  <div className="border-l border-border pl-3 sm:pl-6">
                    <dt className="font-display text-sm font-bold text-foreground sm:text-base">
                      Resolve · AE · PS · AI
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                      Full post &amp; custom motion stack
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right 5 Cols: Interactive Signature Mechanism */}
              <div className="lg:col-span-5">
                <RetentionMonitor onRequestHookTest={() => jumpToBooking("hook-test")} />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Dark Cinema Screening Bay — Proof Immediately Below the Fold */}
        <section id="work" className="bg-cinema text-cinema-foreground">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-extrabold leading-[1.04] tracking-tight text-cinema-foreground sm:text-5xl">
                  Selected edits.
                </h2>
                <p className="mt-3.5 max-w-[54ch] text-base leading-relaxed text-cinema-muted">
                  Short-form Reels, Shorts, and custom motion graphics built for scroll-stopping
                  openers and visual clarity.
                </p>
              </div>

              <button
                type="button"
                onClick={() => jumpToBooking("project")}
                className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-md border border-white/20 bg-white/[0.05] px-5 py-2.5 text-sm font-semibold text-cinema-foreground transition-colors hover:border-white/45 hover:bg-white/[0.1] cursor-pointer"
              >
                Book an edit like these
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <PortfolioMedia
              surface="cinema"
              onRequestSimilar={(slot: PortfolioSlot) =>
                jumpToBooking("project", slot.title)
              }
              onRequestHookTest={() => jumpToBooking("hook-test")}
            />
          </div>
        </section>

        {/* Section 3: Why Clients Hire VORQEL — Editorial Ledger (Zero 4-Card Icon Slop) */}
        <section id="craft" className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
                <h2 className="font-display text-3xl font-extrabold leading-[1.04] tracking-tight text-balance sm:text-5xl">
                  Most editors add effects. I cut for watch time.
                </h2>
                <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-muted-foreground">
                  Flashy transitions don&apos;t save a flat opening or a cluttered graphic. Every
                  frame decision in a VORQEL edit exists to earn the next second of attention and
                  make your brand look unmistakable.
                </p>
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => jumpToBooking("hook-test")}
                    className="group inline-flex min-h-[46px] items-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-primary cursor-pointer"
                  >
                    See the difference on your own clip
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 border-t border-border-strong">
                {CRAFT_LEDGER.map((item) => (
                  <div
                    key={item.title}
                    className="border-b border-border py-7 first:pt-6 last:pb-6"
                  >
                    <h3 className="font-display text-xl font-bold leading-snug text-foreground sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 max-w-[60ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {item.body}
                    </p>
                    <p className="mt-3 text-sm font-semibold text-primary">
                      Outcome: {item.outcome}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Ways to Start — Risk Reversal + Production Engagement */}
        <section id="offers" className="border-b border-border bg-secondary/60">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-extrabold leading-[1.04] tracking-tight text-balance sm:text-5xl">
                Start with zero risk, or lock in a sprint.
              </h2>
              <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-muted-foreground">
                Hiring an editor shouldn&apos;t feel like a gamble. Test how I handle your actual
                footage first, or jump straight into single edits and monthly content production.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-12">
              {/* Featured Entry Track: Free 3-Second Hook Test / Audit */}
              <div className="flex flex-col justify-between rounded-lg border-2 border-primary bg-card p-7 sm:p-9 lg:col-span-5 studio-shadow">
                <div>
                  <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                    Free 3-Second Hook Test or Retention Audit
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-signal">
                    <span className="font-mono-spec whitespace-nowrap">0 USD · 48H DELIVERY</span>
                    <span className="text-muted-foreground font-normal">· Zero-risk trial</span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Send one raw clip—or a published Reel that underperformed. Within 48 hours,
                    I&apos;ll send back either a re-cut 3-second opening hook or a timestamped
                    retention breakdown you can apply immediately.
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm text-foreground">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Tested on your real footage, not a generic sample</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Zero contract or obligation to continue</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>Direct feedback from AbdulRahman</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => jumpToBooking("hook-test")}
                  className="group mt-8 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow cursor-pointer"
                >
                  Claim Free 3-Second Hook Test
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>

              {/* Production Track: Single Edits & Retainers */}
              <div className="flex flex-col justify-between rounded-lg border border-border-strong bg-card p-7 sm:p-9 lg:col-span-7">
                <div>
                  <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                    Single Edits, Campaigns &amp; Monthly Content Retainers
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-primary">
                    <span className="font-mono-spec whitespace-nowrap">48–72H PER CUT</span>
                    <span className="text-muted-foreground font-normal">· Single projects or monthly cadence</span>
                  </div>
                  <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Built for creators, founders, and brands publishing weekly Reels, YouTube
                    Shorts, product launches, or motion-driven explainers who want one dependable
                    editing partner.
                  </p>

                  <div className="mt-6 grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
                    <div>
                      <h4 className="text-sm font-bold text-foreground">Included in every edit</h4>
                      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                          <span>Retention-focused narrative cut &amp; hook</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                          <span>Bespoke After Effects motion &amp; typography</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                          <span>DaVinci Resolve color grade &amp; audio mix</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                          <span>Clean revision pass &amp; platform-ready master</span>
                        </li>
                      </ul>
                    </div>

                    <div className="sm:border-l sm:border-border sm:pl-5">
                      <h4 className="text-sm font-bold text-foreground">Formats I produce</h4>
                      <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        <li>Instagram Reels, TikTok &amp; YouTube Shorts</li>
                        <li>Founder talking-head &amp; authority clips</li>
                        <li>Brand motion graphics &amp; UI/product callouts</li>
                        <li>YouTube long-form &amp; visual essays</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => jumpToBooking("project")}
                    className="group inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-foreground px-5 py-3 text-sm font-semibold text-background transition-colors hover:bg-primary cursor-pointer"
                  >
                    Scope a Project or Retainer
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <a
                    href={INSTAGRAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-border-strong bg-background px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
                  >
                    <Instagram className="h-4 w-4" />
                    DM @vorqel
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Studio Workflow & Pipeline Dossier */}
        <section id="studio" className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
            <div className="grid gap-14 lg:grid-cols-12">
              {/* Left 6 Cols: Concrete 3-Stage Turnaround Schedule */}
              <div className="lg:col-span-6">
                <h2 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-4xl">
                  How an edit ships in 48–72 hours.
                </h2>
                <p className="mt-3.5 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
                  No 10-step agency bureaucracy. Three clean handoffs from raw footage to published
                  video.
                </p>

                <ol className="mt-8 border-t border-border-strong">
                  {WORKFLOW_STAGES.map((stage) => (
                    <li
                      key={stage.window}
                      className="grid gap-2 border-b border-border py-6 sm:grid-cols-12 sm:gap-4"
                    >
                      <div className="font-mono-spec text-xs font-semibold text-primary sm:col-span-3 sm:pt-1">
                        {stage.window}
                      </div>
                      <div className="sm:col-span-9">
                        <h3 className="font-display text-lg font-bold text-foreground">
                          {stage.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {stage.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Right 6 Cols: Behind VORQEL + 4-Tool Production Pipeline */}
              <div className="lg:col-span-6 lg:border-l lg:border-border lg:pl-12">
                <h2 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-4xl">
                  Behind VORQEL.
                </h2>
                <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-muted-foreground">
                  I&apos;m <span className="font-semibold text-foreground">AbdulRahman</span>—an
                  independent video editor, motion graphics designer, and graphic designer with{" "}
                  <span className="font-semibold text-foreground">2 years of dedicated focus</span>{" "}
                  on retention-driven content.
                </p>
                <p className="mt-3.5 max-w-[56ch] text-base leading-relaxed text-muted-foreground">
                  Because I handle editorial pacing, motion animation, and graphic design under one
                  roof, your videos never suffer from mismatched thumbnails, generic stock overlays,
                  or watered-down cuts passed between junior freelancers.
                </p>

                <div className="mt-8">
                  <h3 className="text-sm font-bold text-foreground">Production Pipeline</h3>
                  <dl className="mt-3 border-t border-border-strong">
                    {STUDIO_TOOLS.map((tool) => (
                      <div
                        key={tool.name}
                        className="grid gap-1 border-b border-border py-3.5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                      >
                        <dt className="text-sm font-bold text-foreground sm:col-span-5">
                          {tool.name}
                        </dt>
                        <dd className="text-xs leading-relaxed text-muted-foreground sm:col-span-7 sm:text-sm">
                          {tool.role}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Working Inline Booking & Free Hook-Test Desk */}
        <section id="book" className="bg-background">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Left 5 Cols: Direct Contact & Clear Expectations */}
              <div className="lg:col-span-5">
                <h2 className="font-display text-3xl font-extrabold leading-[1.03] tracking-tight text-balance sm:text-5xl">
                  Send your clip. Let the cut speak for itself.
                </h2>
                <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-muted-foreground">
                  Request a free 3-second hook test on your own footage, or outline the edits you
                  need this month. You&apos;ll hear back directly from me—no account managers, no
                  sales pitch.
                </p>

                <div className="mt-8 space-y-3 border-t border-border pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-4 py-3">
                    <a
                      href={MAILTO}
                      className="inline-flex items-center gap-2.5 text-sm font-semibold text-foreground hover:text-primary transition-colors break-all"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-primary" />
                      {EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-border-strong bg-background px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-foreground cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-primary" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={INSTAGRAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[50px] items-center justify-between rounded-md border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Instagram className="h-4 w-4 text-primary" />
                      Instagram · @vorqel
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </a>
                </div>

                <p className="mt-6 text-xs font-medium text-muted-foreground">
                  Reels · Shorts · Motion Graphics · YouTube ·{" "}
                  <span className="font-mono-spec">48–72h</span> turnaround
                </p>
              </div>

              {/* Right 7 Cols: Live Working Form Connected to /api/public/submit-contact */}
              <div className="rounded-lg border border-border-strong bg-card p-6 sm:p-8 lg:col-span-7 studio-shadow">
                <ProjectInquiryForm
                  intent={inlineIntent}
                  onIntentChange={setInlineIntent}
                  referenceTitle={inlineReference}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Architectural Footer */}
      <footer className="border-t border-border bg-secondary/50">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <a href="#top" className="inline-flex items-center gap-2.5 text-foreground">
                <VorqelMark className="h-5 w-5" />
                <span className="font-display text-lg font-extrabold tracking-[0.16em]">
                  VORQEL
                </span>
              </a>
              <p className="mt-2.5 text-sm font-medium text-foreground">AbdulRahman</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Video Editing · Motion Graphics · Graphic Design
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                @vorqel
              </a>
              <a
                href={MAILTO}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {EMAIL}
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} VORQEL · AbdulRahman</span>
            <span>
              <span className="font-mono-spec">48–72h</span> turnaround · Worldwide remote
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
