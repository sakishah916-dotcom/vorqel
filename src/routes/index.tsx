import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Check, Copy, Instagram, Mail, Menu, Play, X } from "lucide-react";
import { PortfolioMedia, type PortfolioSlot } from "@/components/PortfolioMedia";
import { ProjectInquiryForm } from "@/components/ProjectInquiryForm";
import { RetentionMonitor } from "@/components/RetentionMonitor";
import { VorqelMark } from "@/components/VorqelMark";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VORQEL — AbdulRahman | Video Editing & Motion Design" },
      {
        name: "description",
        content:
          "Edits people actually finish. Clean, engaging Reels, Shorts, YouTube edits, and custom motion graphics by AbdulRahman (VORQEL).",
      },
      { property: "og:title", content: "VORQEL — Video Editing & Motion Design" },
      {
        property: "og:description",
        content:
          "Edits people actually finish. Clean video editing and custom motion graphics delivered in 48–72 hours.",
      },
    ],
  }),
  component: Index,
});

const EMAIL = "theeditrommofficial@gmail.com";
const MAILTO = `mailto:${EMAIL}`;
const INSTAGRAM = "https://www.instagram.com/vorqel/";

const STEPS = [
  {
    n: "01",
    title: "Send your clips",
    desc: "Drop raw footage with a quick voice note or reference link.",
  },
  {
    n: "02",
    title: "I cut & animate",
    desc: "Clean story pacing, custom After Effects motion, sound, and color.",
  },
  {
    n: "03",
    title: "Delivered in 48–72h",
    desc: "One focused revision round, exported ready to post.",
  },
] as const;

const TOOLS = [
  "DaVinci Resolve",
  "After Effects",
  "Photoshop",
  "Illustrator",
] as const;

function GentleRise({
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
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Index() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [heroReel, setHeroReel] = useState<PortfolioSlot | null>(null);
  const [externalModalSlot, setExternalModalSlot] = useState<PortfolioSlot | null>(null);
  const [bookingReference, setBookingReference] = useState<string | undefined>(undefined);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: pageProgress } = useScroll();
  const smoothProgress = useSpring(pageProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const reelY = useTransform(heroScroll, [0, 1], [0, 44]);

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

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Subtle Sunset-Orange Scroll Progress Line */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        aria-hidden="true"
        className="fixed left-0 right-0 top-0 z-[70] h-[2px] bg-sunset"
      />

      {/* Minimal Twilight Header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-twilight/90 text-twilight-ink backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 sm:px-10">
          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-twilight-ink"
            aria-label="VORQEL Home"
          >
            <VorqelMark className="h-5 w-5" />
            <span className="font-display text-sm font-extrabold tracking-[0.2em]">VORQEL</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-9 md:flex">
            <a
              href="#work"
              className="text-sm font-medium text-twilight-muted transition-colors hover:text-twilight-ink"
            >
              Work
            </a>
            <a
              href="#timeline"
              className="text-sm font-medium text-twilight-muted transition-colors hover:text-twilight-ink"
            >
              How I Edit
            </a>
            <a
              href="#about"
              className="text-sm font-medium text-twilight-muted transition-colors hover:text-twilight-ink"
            >
              About
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpToContact()}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 px-5 py-2 text-xs font-semibold text-twilight-ink transition-colors hover:border-sunset hover:bg-sunset hover:text-twilight sm:inline-flex cursor-pointer"
            >
              Let&apos;s Talk
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-twilight-ink md:hidden cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-white/10 bg-twilight px-6 py-5 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {[
                { href: "#work", label: "Work" },
                { href: "#timeline", label: "How I Edit" },
                { href: "#about", label: "About" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="flex min-h-[44px] items-center text-sm font-medium text-twilight-ink"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => jumpToContact()}
                className="mt-3 inline-flex min-h-[46px] w-full items-center justify-center rounded-full bg-sunset px-5 py-2.5 text-sm font-bold text-twilight cursor-pointer"
              >
                Start a Project
              </button>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content">
        {/* SECTION 1 — SERENE, BOLD TWILIGHT HERO (Ref #3, #4, #5 Palette + Open Space) */}
        <section
          id="top"
          ref={heroRef}
          className="relative overflow-hidden twilight-atmosphere text-twilight-ink"
        >
          <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-between px-6 py-14 sm:px-10 sm:py-20">
            <div className="my-auto grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Left 7 Cols: Bold Display + Calm Human Clarity */}
              <div className="lg:col-span-7">
                <h1 className="font-display text-[2.75rem] font-extrabold leading-[0.98] text-twilight-ink text-balance sm:text-6xl lg:text-[4.5rem]">
                  <motion.span
                    className="block"
                    initial={{ y: 12 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  >
                    Edits people
                  </motion.span>
                  <motion.span
                    className="mt-1 block"
                    initial={{ y: 16 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    actually <span className="text-sunset">finish.</span>
                  </motion.span>
                </h1>

                <p className="mt-7 max-w-[44ch] text-base leading-relaxed text-twilight-muted sm:text-lg">
                  I&apos;m AbdulRahman—a video editor and motion designer crafting clean Reels,
                  Shorts, and brand videos that hold attention naturally.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    id="hero-primary-cta"
                    type="button"
                    onClick={() => jumpToContact()}
                    className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-twilight-ink px-7 py-3 text-sm font-bold text-twilight transition-colors hover:bg-sunset cursor-pointer"
                  >
                    Start a Project
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>

                  <a
                    href="#work"
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-twilight-muted transition-colors hover:text-twilight-ink"
                  >
                    Watch my work
                    <ArrowDown className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Right 5 Cols: Floating Live Showreel Window */}
              <motion.div style={{ y: reelY }} className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() => {
                    if (heroReel) setExternalModalSlot(heroReel);
                    else {
                      document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  aria-label="Watch featured Motion Reel with sound"
                  className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-twilight text-left twilight-shadow cursor-pointer"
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
                    <div className="absolute inset-0 flex items-center justify-center bg-twilight-card text-xs text-twilight-muted">
                      Loading reel…
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-twilight/75 via-transparent to-transparent" />

                  {heroReel?.video_url && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sunset text-twilight shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
                      </span>
                    </div>
                  )}

                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-twilight-ink">
                    <span className="font-semibold">
                      {heroReel ? heroReel.title.trim() : "Featured Reel"}
                    </span>
                    <span className="text-twilight-muted">Play with sound</span>
                  </div>
                </button>
              </motion.div>
            </div>

            {/* Quiet Bottom Cue */}
            <div className="mt-12 flex items-center justify-between text-xs text-twilight-muted">
              <span>AbdulRahman · VORQEL</span>
              <span>48–72h turnaround</span>
            </div>
          </div>
        </section>

        {/* SECTION 2 — SELECTED WORK IN EXPANSIVE GALLERY WHITE SPACE (Ref #6/#7 Spirit) */}
        <section id="work" className="bg-background text-foreground">
          <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-32 lg:py-40">
            <GentleRise>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-4xl font-extrabold leading-[1.02] text-foreground sm:text-5xl">
                    Selected work.
                  </h2>
                  <p className="mt-3 max-w-[44ch] text-base leading-relaxed text-muted-foreground">
                    Short-form Reels, motion design, and brand stories.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => jumpToContact()}
                  className="inline-flex min-h-[44px] w-fit items-center gap-2 text-sm font-bold text-primary transition-colors hover:text-foreground cursor-pointer"
                >
                  Work together
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </GentleRise>

            <PortfolioMedia
              onSlotsLoaded={handleSlotsLoaded}
              externalActiveSlot={externalModalSlot}
              onClearExternalSlot={() => setExternalModalSlot(null)}
              onRequestSimilar={(slot) => jumpToContact(slot.title.trim())}
            />
          </div>
        </section>

        {/* SECTION 3 — EFFORTLESS PLAYABLE TIMELINE (DEEP TWILIGHT STAGE) */}
        <section id="timeline" className="twilight-atmosphere text-twilight-ink">
          <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-32 lg:py-40">
            <GentleRise className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="font-display text-4xl font-extrabold leading-[1.04] text-twilight-ink sm:text-5xl">
                How a raw clip becomes a finished edit.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-twilight-muted">
                Press play or drag the orange bar to see what changes at each moment.
              </p>
            </GentleRise>

            <GentleRise delay={0.08}>
              <RetentionMonitor />
            </GentleRise>
          </div>
        </section>

        {/* SECTION 4 — CALM PROCESS & HONEST ABOUT (EXPANSIVE WHITE SPACE) */}
        <section id="about" className="bg-background text-foreground">
          <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-32 lg:py-40">
            <GentleRise>
              <h2 className="font-display text-3xl font-extrabold leading-[1.06] text-foreground sm:text-5xl">
                Simple from start to export.
              </h2>
            </GentleRise>

            <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
              {STEPS.map((step, idx) => (
                <GentleRise key={step.n} delay={idx * 0.06}>
                  <div className="border-t border-border-strong pt-6">
                    <span className="font-mono-spec text-xs font-medium text-primary">
                      {step.n}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 max-w-[32ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {step.desc}
                    </p>
                  </div>
                </GentleRise>
              ))}
            </div>

            {/* Quiet, Believable Human Note */}
            <GentleRise className="mt-24 border-t border-border pt-20 sm:mt-32 sm:pt-24">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-5">
                  <h2 className="font-display text-3xl font-extrabold leading-[1.06] text-foreground sm:text-4xl">
                    One editor.
                    <br />
                    No middlemen.
                  </h2>
                </div>
                <div className="lg:col-span-7">
                  <p className="max-w-[52ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
                    I&apos;m <span className="font-semibold text-foreground">AbdulRahman</span>. For
                    the past two years, I&apos;ve focused on editing and motion design that respects
                    the viewer&apos;s time—clear pacing, custom graphics, and zero recycled
                    templates.
                  </p>
                  <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
                    You talk directly with the person cutting your videos, from raw upload to final
                    export.
                  </p>

                  <div className="mt-8 flex flex-wrap gap-2.5">
                    {TOOLS.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-border-strong bg-card px-4 py-1.5 text-xs font-semibold text-foreground"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </GentleRise>
          </div>
        </section>

        {/* SECTION 5 — CALM TWILIGHT BOOKING CLOSE */}
        <section id="contact" className="twilight-atmosphere text-twilight-ink">
          <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10 sm:py-32 lg:py-36">
            <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
              <GentleRise className="lg:col-span-5">
                <h2 className="font-display text-4xl font-extrabold leading-[1.04] text-twilight-ink sm:text-5xl">
                  Let&apos;s build your next video.
                </h2>
                <p className="mt-5 max-w-[38ch] text-base leading-relaxed text-twilight-muted">
                  Tell me what you&apos;re working on. I read every brief myself and reply directly.
                </p>

                <div className="mt-10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-twilight/70 px-4 py-3.5">
                    <a
                      href={MAILTO}
                      className="inline-flex items-center gap-2.5 text-sm font-medium text-twilight-ink transition-colors hover:text-sunset break-all"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-sunset" />
                      {EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-twilight-ink transition-colors hover:border-sunset hover:text-sunset cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-sunset" />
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
                    className="flex min-h-[52px] items-center justify-between rounded-xl border border-white/15 bg-twilight/70 px-4 py-3.5 text-sm font-medium text-twilight-ink transition-colors hover:border-sunset"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Instagram className="h-4 w-4 text-sunset" />
                      @vorqel on Instagram
                    </span>
                    <ArrowRight className="h-4 w-4 text-twilight-muted" />
                  </a>
                </div>
              </GentleRise>

              <GentleRise
                delay={0.08}
                className="rounded-2xl bg-card p-7 text-foreground sm:p-9 lg:col-span-7 twilight-shadow"
              >
                <ProjectInquiryForm referenceTitle={bookingReference} />
              </GentleRise>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Twilight Footer */}
      <footer className="border-t border-white/10 bg-twilight text-twilight-ink">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 py-10 text-xs text-twilight-muted sm:flex-row sm:items-center sm:px-10">
          <div className="flex items-center gap-2.5 text-twilight-ink">
            <VorqelMark className="h-4 w-4" />
            <span className="font-display font-bold tracking-[0.18em]">VORQEL</span>
            <span className="text-twilight-muted">· AbdulRahman</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#work" className="hover:text-twilight-ink transition-colors">
              Work
            </a>
            <a href="#timeline" className="hover:text-twilight-ink transition-colors">
              How I Edit
            </a>
            <a href="#about" className="hover:text-twilight-ink transition-colors">
              About
            </a>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-twilight-ink transition-colors"
            >
              @vorqel
            </a>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
