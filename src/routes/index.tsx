import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Copy,
  Instagram,
  Mail,
  Menu,
  Play,
  X,
} from "lucide-react";
import { PortfolioMedia, type PortfolioSlot } from "@/components/PortfolioMedia";
import { ProjectInquiryForm } from "@/components/ProjectInquiryForm";
import { RetentionMonitor } from "@/components/RetentionMonitor";
import { VorqelMark } from "@/components/VorqelMark";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VORQEL — AbdulRahman | Video Editor & Motion Graphics Designer" },
      {
        name: "description",
        content:
          "High-retention Reels, Shorts, YouTube edits, and custom motion graphics by AbdulRahman (VORQEL). Delivered in 48–72 hours.",
      },
      { property: "og:title", content: "VORQEL — High-Retention Video Editing & Motion Graphics" },
      {
        property: "og:description",
        content:
          "Attention is earned. I make sure you keep it. High-retention Reels, Shorts, and custom motion graphics delivered in 48–72 hours.",
      },
    ],
  }),
  component: Index,
});

const EMAIL = "theeditrommofficial@gmail.com";
const MAILTO = `mailto:${EMAIL}`;
const INSTAGRAM = "https://www.instagram.com/vorqel/";

const CHAPTERS = [
  { id: "top", code: "01", label: "Intro" },
  { id: "work", code: "02", label: "Edits" },
  { id: "timeline", code: "03", label: "Timeline" },
  { id: "capabilities", code: "04", label: "Craft" },
  { id: "contact", code: "05", label: "Hire" },
] as const;

const CAPABILITIES = [
  {
    id: "short-form",
    title: "High-Retention Reels, TikToks & Shorts",
    summary:
      "Fast, intentional cuts built around hook tension, visual rhythm, and clean sound design so viewers stay through the final frame.",
    deliverables: [
      "Opening 3-second visual + audio hook lock",
      "Tight rhythm cuts with zero dead air or filler pauses",
      "Dynamic framing, pacing shifts & SFX layering",
      "9:16 platform-ready master delivered in 48–72h",
    ],
    tools: "DaVinci Resolve · After Effects",
  },
  {
    id: "motion",
    title: "Custom Motion Graphics & Visual Storytelling",
    summary:
      "Bespoke After Effects animations, UI callouts, and kinetic typography crafted from scratch—never recycled preset packs.",
    deliverables: [
      "Custom vector diagrams & branded callout systems",
      "Spring-eased kinetic type and screen/product animations",
      "Clean visual hierarchy built for mobile screens",
      "Reusable brand motion language across your episodes",
    ],
    tools: "After Effects · Illustrator · Photoshop",
  },
  {
    id: "long-form",
    title: "YouTube & Founder Brand Stories",
    summary:
      "Story-first widescreen edits that hold retention past the intro and make your channel or brand feel like a flagship production.",
    deliverables: [
      "Narrative structuring from raw talking-head footage",
      "B-roll architecture, visual chapters & motion explainers",
      "Color grading & crisp dialogue mastering in DaVinci Resolve",
      "Matching thumbnail visual direction in Photoshop",
    ],
    tools: "DaVinci Resolve · After Effects · Photoshop",
  },
  {
    id: "retainer",
    title: "Monthly Editing Partner for Creators & Brands",
    summary:
      "Drop raw footage and a voice note; receive polished, ready-to-post videos on a reliable 48–72 hour publishing cadence.",
    deliverables: [
      "Dedicated post-production pipeline under one roof",
      "Consistent visual taste across every weekly upload",
      "Direct communication with AbdulRahman—zero hand-offs",
      "Focused frame-accurate revision round included",
    ],
    tools: "Resolve · After Effects · Photoshop · Illustrator",
  },
] as const;

const WORKFLOW_STAGES = [
  {
    window: "Day 0",
    title: "Share raw footage & direction",
    detail:
      "Drop clips via Drive, Dropbox, or Frame.io with a quick note or reference link. Zero bloated onboarding calls.",
  },
  {
    window: "Hours 0–48",
    title: "Narrative cut, motion & sound",
    detail:
      "I engineer the opening hook, pace the story, animate custom After Effects graphics, balance audio, and grade in DaVinci Resolve.",
  },
  {
    window: "Hours 48–72",
    title: "Polish pass & ready-to-post master",
    detail:
      "Review one tight cut, request any frame-accurate tweaks, and receive clean 9:16 or 16:9 exports ready to publish.",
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
    role: "Vector assets, diagrams, icons & clean brand graphics",
  },
] as const;

function FocusReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ y: 18 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function CrimsonManifestoBand() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const xTop = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);
  const xBottom = useTransform(scrollYProgress, [0, 1], ["3%", "-3%"]);

  return (
    <section
      ref={ref}
      aria-label="Editing philosophy"
      className="relative overflow-hidden border-y border-white/10 bg-primary py-20 text-primary-foreground sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="space-y-2 sm:space-y-3">
          <motion.p
            style={{ x: xTop }}
            className="font-display text-4xl font-extrabold leading-[0.94] tracking-[-0.035em] text-white sm:text-6xl lg:text-[5.25rem]"
          >
            MOST EDITORS ADD EFFECTS.
          </motion.p>
          <motion.p
            style={{ x: xBottom }}
            className="font-display text-4xl font-extrabold leading-[0.94] tracking-[-0.035em] text-[#08090C] sm:text-6xl lg:text-[5.25rem]"
          >
            I CUT FOR WATCH TIME.
          </motion.p>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-6 border-t border-white/25 pt-6 sm:flex-row sm:items-end">
          <p className="max-w-[54ch] text-base leading-relaxed text-white/95 sm:text-lg">
            Transitions don&apos;t save a slow intro or cluttered graphics. Every frame in a VORQEL
            edit earns the next second of attention and elevates how clients perceive your brand.
          </p>
          <a
            href="#contact"
            className="group inline-flex min-h-[48px] w-fit shrink-0 items-center gap-2 rounded-md bg-[#08090C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#08090C]"
          >
            Start a Project
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Index() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeChapter, setActiveChapter] = useState<string>("top");
  const [activeCapability, setActiveCapability] = useState<string>(CAPABILITIES[0].id);
  const [heroReel, setHeroReel] = useState<PortfolioSlot | null>(null);
  const [externalModalSlot, setExternalModalSlot] = useState<PortfolioSlot | null>(null);
  const [bookingReference, setBookingReference] = useState<string | undefined>(undefined);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: pageProgress } = useScroll();
  const smoothProgress = useSpring(pageProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroMediaY = useTransform(heroScroll, [0, 1], [0, 48]);
  const heroMediaScale = useTransform(heroScroll, [0, 1], [1, 0.96]);

  useEffect(() => {
    const sections = CHAPTERS.map((c) => document.getElementById(c.id)).filter(
      Boolean,
    ) as HTMLElement[];
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) {
          setActiveChapter(visible.target.id);
        }
      },
      { threshold: [0.2, 0.45, 0.7] },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const handleSlotsLoaded = useCallback((slots: PortfolioSlot[]) => {
    const preferred =
      slots.find((s) => s.orientation === "horizontal" && s.title.toLowerCase().includes("motion")) ??
      slots.find((s) => s.orientation === "horizontal" && s.video_url) ??
      slots.find((s) => s.video_url) ??
      null;
    setHeroReel(preferred);
  }, []);

  const jumpToContact = (reference?: string) => {
    if (reference) setBookingReference(reference);
    setMobileNavOpen(false);
    const el = document.getElementById("contact");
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

  const activeChapterIndex = Math.max(
    1,
    CHAPTERS.findIndex((c) => c.id === activeChapter) + 1,
  );

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {/* Global Cinema Scroll Playhead Bar */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        aria-hidden="true"
        className="fixed left-0 right-0 top-0 z-[70] h-[2px] bg-signal-bright"
      />

      {/* Right-Edge Architectural Chapter Rail (Desktop xl+, inspired by reference framing) */}
      <aside
        aria-label="Page chapters"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-4 xl:flex"
      >
        <span className="font-mono-spec text-[10px] text-muted-foreground">
          {String(activeChapterIndex).padStart(2, "0")} / 0{CHAPTERS.length}
        </span>
        <div className="flex flex-col items-center gap-2.5 rounded-full border border-border-strong bg-background/85 px-2 py-3 backdrop-blur-xs">
          {CHAPTERS.map((ch) => {
            const active = activeChapter === ch.id;
            return (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                aria-label={`Jump to ${ch.label}`}
                title={ch.label}
                className="group flex h-5 w-5 items-center justify-center"
              >
                <span
                  className={`block rounded-full transition-all duration-200 ${
                    active
                      ? "h-2.5 w-2.5 bg-signal-bright"
                      : "h-1.5 w-1.5 bg-white/30 group-hover:bg-white"
                  }`}
                />
              </a>
            );
          })}
        </div>
      </aside>

      {/* Persistent Cinema Topbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-foreground"
            aria-label="VORQEL Home"
          >
            <VorqelMark className="h-5 w-5 text-foreground" />
            <span className="font-display text-base font-extrabold tracking-[0.18em]">VORQEL</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
            <a href="#work" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Work
            </a>
            <a href="#timeline" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Edit Breakdown
            </a>
            <a href="#capabilities" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Capabilities
            </a>
            <a href="#studio" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Process
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToContact()}
              className="hidden min-h-[42px] items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-bold text-background transition-colors hover:bg-primary hover:text-primary-foreground sm:inline-flex cursor-pointer"
            >
              Start a Project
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

        {mobileNavOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-border bg-background px-5 py-4 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {[
                { href: "#work", label: "Work" },
                { href: "#timeline", label: "Edit Breakdown" },
                { href: "#capabilities", label: "Capabilities" },
                { href: "#studio", label: "Process" },
              ].map((item) => (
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
                onClick={() => jumpToContact()}
                className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground cursor-pointer"
              >
                Start a Project
                <ArrowRight className="h-4 w-4" />
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content">
        {/* ACT 1 — MONUMENTAL CINEMA HERO WITH LIVE REEL SHOWCASE */}
        <section
          id="top"
          ref={heroRef}
          className="relative overflow-hidden border-b border-border bg-background"
        >
          {/* Subtle architectural directional rim light (no floating neon purple blobs) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 65% 55% at 78% 28%, rgba(200, 38, 25, 0.14), transparent 70%)",
            }}
          />

          <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-between px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-12">
            <div className="my-auto grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left 7 Cols: Monumental Kinetic Display Thesis */}
              <div className="lg:col-span-7">
                <h1 className="font-display text-[2.6rem] font-extrabold leading-[0.94] tracking-[-0.038em] text-foreground sm:text-5xl lg:text-[4.15rem] xl:text-[4.55rem]">
                  <motion.span
                    className="block"
                    initial={{ y: 12 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  >
                    ATTENTION IS EARNED.
                  </motion.span>
                  <motion.span
                    className="mt-1 block"
                    initial={{ y: 16 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    I MAKE SURE{" "}
                    <span className="text-signal-bright">YOU KEEP IT.</span>
                  </motion.span>
                </h1>

                <motion.p
                  initial={{ y: 10 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-5 max-w-[54ch] text-base leading-relaxed text-muted-foreground sm:text-lg"
                >
                  I&apos;m <span className="font-semibold text-foreground">AbdulRahman</span>—the
                  video editor and motion graphics designer behind{" "}
                  <span className="font-semibold text-foreground">VORQEL</span>. I build
                  high-retention Reels, Shorts, YouTube edits, and custom motion graphics for
                  creators, founders, and brands.
                </motion.p>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    id="hero-primary-cta"
                    type="button"
                    onClick={() => jumpToContact()}
                    className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md bg-foreground px-7 py-3 text-sm font-bold text-background transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
                  >
                    Start a Project
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>

                  <a
                    href="#work"
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-md border border-border-strong bg-card/80 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground hover:bg-secondary"
                  >
                    Watch Selected Edits
                  </a>
                </div>

                {/* Verified Truth Strip */}
                <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-5 sm:gap-6">
                  <div>
                    <dt className="font-mono-spec text-base font-semibold text-foreground sm:text-lg">
                      48–72h
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                      Delivery turnaround per cut
                    </dd>
                  </div>
                  <div className="border-l border-border pl-4 sm:pl-6">
                    <dt className="font-mono-spec text-base font-semibold text-foreground sm:text-lg">
                      2+ Yrs
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                      Retention &amp; motion craft
                    </dd>
                  </div>
                  <div className="border-l border-border pl-4 sm:pl-6">
                    <dt className="font-display text-sm font-bold text-foreground sm:text-base">
                      Resolve · AE · PS · AI
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                      End-to-end post pipeline
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right 5 Cols: Live Auto-Looping Cinema Showreel Frame */}
              <motion.div
                style={{ y: heroMediaY, scale: heroMediaScale }}
                initial={{ y: 14 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5"
              >
                <div className="overflow-hidden rounded-xl border border-border-strong bg-card cinema-depth">
                  <div className="flex items-center justify-between border-b border-border px-4 py-2.5 text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <span className="h-2 w-2 rounded-full bg-signal-bright" aria-hidden="true" />
                      {heroReel ? heroReel.title.trim() : "Featured Showreel"}
                    </span>
                    <span className="font-mono-spec text-[11px] text-muted-foreground">
                      {heroReel?.orientation === "vertical" ? "9:16" : "16:9"} · LIVE REEL
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (heroReel) setExternalModalSlot(heroReel);
                      else {
                        const el = document.getElementById("work");
                        el?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    aria-label="Watch featured showreel with audio"
                    className="group relative block aspect-video w-full overflow-hidden bg-[#050608] text-left cursor-pointer"
                  >
                    {heroReel?.video_url ? (
                      <video
                        src={heroReel.video_url}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#0D1016] px-6 text-center">
                        <span className="font-mono-spec text-xs text-muted-foreground">
                          LOADING LIVE SHOWREEL…
                        </span>
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                    {heroReel?.video_url && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white backdrop-blur-xs transition-transform duration-300 group-hover:scale-110 group-hover:border-signal-bright group-hover:bg-primary">
                          <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
                        </span>
                      </div>
                    )}

                    <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">Watch with sound</span>
                      <span className="font-mono-spec text-[11px] text-white/80">
                        5 EDITS BELOW ↓
                      </span>
                    </div>
                  </button>

                  <div className="flex items-center justify-between gap-3 border-t border-border bg-[#0C0E12] px-4 py-3 text-xs text-muted-foreground">
                    <span>Hover or click any cut below to inspect pacing &amp; motion</span>
                    <a
                      href="#timeline"
                      className="shrink-0 font-semibold text-signal-bright hover:underline"
                    >
                      Open timeline →
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Bottom Scroll Cue (echoing Reference #2) */}
            <div className="mt-10 flex items-center justify-between border-t border-border pt-5 text-xs text-muted-foreground">
              <span>AbdulRahman · Video Editing &amp; Motion Graphics</span>
              <a
                href="#work"
                aria-label="Scroll to selected edits"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-strong text-foreground transition-colors hover:border-signal-bright hover:bg-primary hover:text-primary-foreground"
              >
                <ArrowDown className="h-4 w-4" />
              </a>
              <span className="hidden font-mono-spec sm:inline">SCROLL TO WATCH</span>
            </div>
          </div>
        </section>

        {/* ACT 2 — SELECTED EDITS (ALL LIVE VIDEOS FRONT & CENTER) */}
        <section id="work" className="border-b border-border bg-[#0B0D11]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <FocusReveal>
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <h2 className="font-display text-4xl font-extrabold leading-[1.0] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                    Selected edits.
                  </h2>
                  <p className="mt-3.5 max-w-[54ch] text-base leading-relaxed text-muted-foreground">
                    Real short-form Reels, motion pieces, and brand stories edited for retention,
                    pacing, and visual clarity.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => jumpToContact()}
                  className="inline-flex min-h-[46px] w-fit items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow cursor-pointer"
                >
                  Book an edit like these
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </FocusReveal>

            <PortfolioMedia
              onSlotsLoaded={handleSlotsLoaded}
              externalActiveSlot={externalModalSlot}
              onClearExternalSlot={() => setExternalModalSlot(null)}
              onRequestSimilar={(slot) => jumpToContact(slot.title.trim())}
            />
          </div>
        </section>

        {/* ACT 3 — UPGRADED INTERACTIVE PLAYABLE & SCRUBBABLE NLE TIMELINE */}
        <section id="timeline" className="bg-background">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <FocusReveal>
              <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <h2 className="font-display text-4xl font-extrabold leading-[1.0] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                    Inside a 45-second cut.
                  </h2>
                  <p className="mt-3.5 max-w-[56ch] text-base leading-relaxed text-muted-foreground">
                    Press play, drag the playhead, or switch between{" "}
                    <span className="font-semibold text-foreground">VORQEL Cut</span> and{" "}
                    <span className="font-semibold text-foreground">Raw Footage</span> to see how
                    pacing, custom motion, and audio turn raw clips into watch-time machines.
                  </p>
                </div>
              </div>
            </FocusReveal>

            <FocusReveal delay={0.1}>
              <RetentionMonitor onStartProject={() => jumpToContact()} />
            </FocusReveal>
          </div>
        </section>

        {/* ACT 4 — BOLD FULL-BLEED EDITORIAL CRIMSON MANIFESTO BREAK */}
        <CrimsonManifestoBand />

        {/* ACT 5 — HIGH-CONTRAST ARCHITECTURAL IVORY ACT: CAPABILITIES, PROCESS & STUDIO */}
        <section id="capabilities" className="bg-paper text-paper-ink">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
                <FocusReveal>
                  <h2 className="font-display text-4xl font-extrabold leading-[1.0] tracking-tight text-paper-ink sm:text-5xl">
                    What you get when you hire VORQEL.
                  </h2>
                  <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-paper-muted">
                    Select any format on the right to inspect exact deliverables and tools. Every
                    project ships on a predictable <span className="font-mono-spec font-semibold text-paper-ink">48–72h</span>{" "}
                    turnaround.
                  </p>
                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => jumpToContact()}
                      className="group inline-flex min-h-[48px] items-center gap-2 rounded-md bg-paper-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary cursor-pointer"
                    >
                      Scope Your Project
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </FocusReveal>
              </div>

              {/* Interactive Focus-Directing Capabilities Accordion */}
              <div className="lg:col-span-7 border-t border-black/20">
                {CAPABILITIES.map((cap, idx) => {
                  const open = activeCapability === cap.id;
                  return (
                    <div
                      key={cap.id}
                      className="border-b border-black/14 transition-colors"
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setActiveCapability(cap.id)}
                        onMouseEnter={() => setActiveCapability(cap.id)}
                        className="flex w-full items-baseline justify-between gap-4 py-6 text-left cursor-pointer"
                      >
                        <div className="flex items-baseline gap-4">
                          <span
                            className={`font-mono-spec text-xs font-semibold transition-colors ${
                              open ? "text-primary" : "text-paper-muted"
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <h3
                            className={`font-display text-xl font-bold leading-snug transition-colors sm:text-2xl ${
                              open ? "text-paper-ink" : "text-paper-ink/70 hover:text-paper-ink"
                            }`}
                          >
                            {cap.title}
                          </h3>
                        </div>
                        <span
                          className={`font-mono-spec text-lg font-medium transition-transform duration-200 ${
                            open ? "rotate-45 text-primary" : "text-paper-muted"
                          }`}
                          aria-hidden="true"
                        >
                          +
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pb-7 pl-0 sm:pl-9">
                              <p className="max-w-[58ch] text-sm leading-relaxed text-paper-muted sm:text-base">
                                {cap.summary}
                              </p>
                              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                                {cap.deliverables.map((d) => (
                                  <li
                                    key={d}
                                    className="flex items-start gap-2 text-sm text-paper-ink"
                                  >
                                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                    <span>{d}</span>
                                  </li>
                                ))}
                              </ul>
                              <p className="mt-4 text-xs font-semibold text-primary">
                                Pipeline: {cap.tools}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Process & Behind VORQEL inside the Crisp Ivory Band */}
            <div
              id="studio"
              className="mt-20 grid gap-14 border-t border-black/15 pt-16 lg:grid-cols-12"
            >
              <FocusReveal className="lg:col-span-6">
                <h2 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight text-paper-ink sm:text-4xl">
                  From raw drop to final export in 48–72 hours.
                </h2>
                <p className="mt-3 max-w-[50ch] text-base leading-relaxed text-paper-muted">
                  Three clean handoffs built for creators and founders publishing on a real weekly
                  calendar.
                </p>

                <ol className="mt-8 border-t border-black/20">
                  {WORKFLOW_STAGES.map((stage) => (
                    <li
                      key={stage.window}
                      className="grid gap-2 border-b border-black/12 py-6 sm:grid-cols-12 sm:gap-4"
                    >
                      <div className="font-mono-spec text-xs font-semibold text-primary sm:col-span-3 sm:pt-1">
                        {stage.window}
                      </div>
                      <div className="sm:col-span-9">
                        <h3 className="font-display text-lg font-bold text-paper-ink">
                          {stage.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-paper-muted">
                          {stage.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </FocusReveal>

              <FocusReveal
                delay={0.1}
                className="lg:col-span-6 lg:border-l lg:border-black/15 lg:pl-12"
              >
                <h2 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight text-paper-ink sm:text-4xl">
                  Behind VORQEL.
                </h2>
                <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-paper-muted">
                  I&apos;m <span className="font-semibold text-paper-ink">AbdulRahman</span>—an
                  independent video editor, motion graphics designer, and graphic designer with{" "}
                  <span className="font-semibold text-paper-ink">2 years of hands-on focus</span>{" "}
                  building attention-focused content.
                </p>
                <p className="mt-3.5 max-w-[54ch] text-base leading-relaxed text-paper-muted">
                  Because pacing, motion animation, color grading, and graphic design happen under
                  one roof, your videos carry one cohesive visual language—never watered down by
                  junior handoffs or template packs.
                </p>

                <div className="mt-8">
                  <h3 className="text-sm font-bold text-paper-ink">Production Stack</h3>
                  <dl className="mt-3 border-t border-black/20">
                    {STUDIO_TOOLS.map((tool) => (
                      <div
                        key={tool.name}
                        className="grid gap-1 border-b border-black/12 py-3.5 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                      >
                        <dt className="text-sm font-bold text-paper-ink sm:col-span-5">
                          {tool.name}
                        </dt>
                        <dd className="text-xs leading-relaxed text-paper-muted sm:col-span-7 sm:text-sm">
                          {tool.role}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </FocusReveal>
            </div>
          </div>
        </section>

        {/* ACT 6 — DIRECT PROJECT BOOKING FINALE (DEEP OBSIDIAN STAGE + CRISP IVORY FORM) */}
        <section id="contact" className="border-t border-border bg-background text-foreground">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              <FocusReveal className="lg:col-span-5">
                <h2 className="font-display text-4xl font-extrabold leading-[1.0] tracking-tight text-foreground sm:text-5xl">
                  Ready to make people stop scrolling?
                </h2>
                <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-muted-foreground">
                  Tell me what you&apos;re publishing—short-form Reels, motion graphics, or a
                  monthly editing cadence. You&apos;ll hear back directly from AbdulRahman with a
                  clear plan and delivery window.
                </p>

                <div className="mt-8 space-y-3 border-t border-border pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-strong bg-card px-4 py-3">
                    <a
                      href={MAILTO}
                      className="inline-flex items-center gap-2.5 text-sm font-semibold text-foreground transition-colors hover:text-signal-bright break-all"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-signal-bright" />
                      {EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-border-strong bg-background px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:border-foreground cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-signal-bright" />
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
                    className="flex min-h-[52px] items-center justify-between rounded-lg border border-border-strong bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Instagram className="h-4 w-4 text-signal-bright" />
                      Instagram · @vorqel
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </a>
                </div>

                <p className="mt-6 text-xs text-muted-foreground">
                  Reels · Shorts · Motion Graphics · YouTube ·{" "}
                  <span className="font-mono-spec">48–72h</span> turnaround
                </p>
              </FocusReveal>

              <FocusReveal
                delay={0.08}
                className="rounded-xl border border-white/15 bg-paper p-6 text-paper-ink sm:p-8 lg:col-span-7 cinema-depth"
              >
                <div className="mb-6 border-b border-black/12 pb-4">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-paper-ink">
                    Start a Project
                  </h3>
                  <p className="mt-1 text-sm text-paper-muted">
                    Share your format, goal, and footage details—takes under a minute.
                  </p>
                </div>
                <ProjectInquiryForm referenceTitle={bookingReference} />
              </FocusReveal>
            </div>
          </div>
        </section>
      </main>

      {/* Cinema Footer */}
      <footer className="border-t border-border bg-[#050608] text-foreground">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <a href="#top" className="inline-flex items-center gap-2.5 text-foreground">
                <VorqelMark className="h-5 w-5" />
                <span className="font-display text-lg font-extrabold tracking-[0.18em]">
                  VORQEL
                </span>
              </a>
              <p className="mt-2.5 text-sm font-medium text-foreground">AbdulRahman</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Video Editing · Motion Graphics · Graphic Design
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <a href="#work" className="text-muted-foreground transition-colors hover:text-foreground">
                Work
              </a>
              <a href="#timeline" className="text-muted-foreground transition-colors hover:text-foreground">
                Edit Breakdown
              </a>
              <a href="#capabilities" className="text-muted-foreground transition-colors hover:text-foreground">
                Capabilities
              </a>
              <a href="#studio" className="text-muted-foreground transition-colors hover:text-foreground">
                Process
              </a>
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
