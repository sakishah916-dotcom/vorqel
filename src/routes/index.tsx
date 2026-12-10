import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Check, Copy, Instagram, Mail, Menu, Play, X } from "lucide-react";
import { PortfolioMedia, type PortfolioSlot } from "@/components/PortfolioMedia";
import { ProjectInquiryForm } from "@/components/ProjectInquiryForm";
import { RetentionMonitor } from "@/components/RetentionMonitor";
import { VorqelMark } from "@/components/VorqelMark";
import { SmoothScroll, smoothScrollTo } from "@/components/SmoothScroll";
import { Fireflies, Ridge, Stars } from "@/components/Atmosphere";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VORQEL — AbdulRahman | Video Editing & Motion Design" },
      {
        name: "description",
        content:
          "Edits that keep people watching. Reels, Shorts, brand films and custom motion design by AbdulRahman (VORQEL).",
      },
      { property: "og:title", content: "VORQEL — Edits that keep people watching" },
      {
        property: "og:description",
        content: "Reels, Shorts, brand films and custom motion design by AbdulRahman. Delivered in 48–72 hours.",
      },
    ],
  }),
  component: Index,
});

const EMAIL = "theeditrommofficial@gmail.com";
const MAILTO = `mailto:${EMAIL}`;
const INSTAGRAM = "https://www.instagram.com/vorqel/";
const EASE = [0.16, 1, 0.3, 1] as const;

const NAV = [
  { id: "work", label: "Work" },
  { id: "edit", label: "Process" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
] as const;

const STEPS = [
  {
    n: "i.",
    title: "You send the clips",
    desc: "Raw footage, a voice note, a reference you love. That's enough to begin.",
  },
  {
    n: "ii.",
    title: "I shape the story",
    desc: "Pacing, sound, colour and custom motion — built around one idea worth watching.",
  },
  {
    n: "iii.",
    title: "You post it",
    desc: "A finished cut in 48–72 hours, with a round of changes if you need them.",
  },
] as const;

function Rise({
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
      initial={{ y: 30 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroReel, setHeroReel] = useState<PortfolioSlot | null>(null);
  const [modalSlot, setModalSlot] = useState<PortfolioSlot | null>(null);
  const [reference, setReference] = useState<string | undefined>(undefined);
  const [copied, setCopied] = useState(false);

  // Global progress line
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  // Hero parallax: painting drifts slower than the copy
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const paintY = useTransform(heroP, [0, 1], ["0%", "18%"]);
  const paintScale = useTransform(heroP, [0, 1], [1.04, 1.14]);
  const copyY = useTransform(heroP, [0, 1], ["0%", "-38%"]);
  const copyFade = useTransform(heroP, [0, 0.7], [1, 0]);

  // Night valley ridges: three depths moving at different speeds
  const valleyRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: valleyP } = useScroll({ target: valleyRef, offset: ["start end", "end start"] });
  const farY = useTransform(valleyP, [0, 1], [70, -20]);
  const midY = useTransform(valleyP, [0, 1], [40, -10]);

  // Cabin painting slow push-in
  const cabinRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: cabinP } = useScroll({ target: cabinRef, offset: ["start end", "end start"] });
  const cabinScale = useTransform(cabinP, [0, 1], [1.14, 1]);

  // Lake painting drift
  const lakeRef = useRef<HTMLElement>(null);
  const { scrollYProgress: lakeP } = useScroll({ target: lakeRef, offset: ["start end", "end start"] });
  const lakeY = useTransform(lakeP, [0, 1], ["-10%", "8%"]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSlotsLoaded = useCallback((slots: PortfolioSlot[]) => {
    setHeroReel(
      slots.find((s) => s.orientation === "horizontal" && s.title.toLowerCase().includes("motion")) ??
        slots.find((s) => s.orientation === "horizontal" && s.video_url) ??
        slots.find((s) => s.video_url) ??
        null,
    );
  }, []);

  const goTo = (id: string) => {
    setMenuOpen(false);
    smoothScrollTo(id);
  };

  const startProject = (ref?: string) => {
    if (ref) setReference(ref);
    goTo("brief");
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = MAILTO;
    }
  };

  return (
    <div className="min-h-screen bg-twilight text-twilight-ink">
      <SmoothScroll />

      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress, transformOrigin: "0% 50%" }}
        className="fixed inset-x-0 top-0 z-[70] h-px bg-sunset"
      />

      {/* ───────── Header ───────── */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled || menuOpen ? "border-b border-white/[0.08] bg-[#141229]/92 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-6 sm:px-10">
          <a href="#top" aria-label="VORQEL home" className="inline-flex min-h-[44px] items-center gap-2.5">
            <VorqelMark className="h-[18px] w-[18px]" />
            <span className="text-[13px] font-semibold tracking-[0.32em]">VORQEL</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-10 md:flex">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-[13px] text-twilight-ink/75 transition-colors hover:text-twilight-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => startProject()}
              className="hidden min-h-[40px] items-center rounded-full border border-white/30 px-5 text-[13px] font-medium transition-colors hover:border-sunset hover:bg-sunset hover:text-twilight sm:inline-flex cursor-pointer"
            >
              Let&apos;s talk
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 md:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="border-t border-white/10 bg-[#141229]/98 px-6 py-6 shadow-2xl backdrop-blur-md md:hidden">
            <nav aria-label="Mobile" className="flex flex-col">
              {NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(item.id)}
                  className="flex min-h-[48px] items-center font-display text-2xl text-twilight-ink cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => startProject()}
              className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-sunset px-6 text-sm font-semibold text-twilight cursor-pointer"
            >
              Start a project
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </header>

      <main id="main-content">
        {/* ───────── 1 · Dusk ───────── */}
        <section id="top" ref={heroRef} className="relative h-[100svh] min-h-[640px] overflow-hidden">
          <motion.img
            src="/scenes/hero-dusk.webp"
            alt="An editor sits on a mountain ridge at dusk, laptop glowing, watching the sun set over violet hills."
            style={{ y: paintY, scale: paintScale }}
            className="absolute inset-0 h-full w-full object-cover object-[78%_center] sm:object-[68%_center]"
            fetchPriority="high"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 sm:hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(20,18,41,0.72) 0%, rgba(20,18,41,0.52) 44%, rgba(20,18,41,0.12) 72%, #141229 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden sm:block"
            style={{
              background:
                "linear-gradient(90deg, rgba(20,18,41,0.62) 0%, rgba(20,18,41,0.28) 42%, rgba(20,18,41,0) 65%), linear-gradient(180deg, rgba(20,18,41,0) 55%, #141229 100%)",
            }}
          />
          <Fireflies count={12} seed={3} className="top-1/2" />

          <motion.div
            style={{ y: copyY, opacity: copyFade }}
            className="relative mx-auto flex h-full max-w-[1240px] flex-col justify-start px-6 pb-24 pt-28 sm:justify-center sm:px-10 sm:pb-0 sm:pt-16"
          >
            <h1 className="font-display text-[3.1rem] leading-[1.02] tracking-[-0.015em] text-twilight-ink sm:text-[5rem] lg:text-[6.25rem]">
              <motion.span
                className="block"
                initial={{ y: 26 }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE }}
              >
                Edits that keep
              </motion.span>
              <motion.span
                className="block"
                initial={{ y: 34 }}
                animate={{ y: 0 }}
                transition={{ duration: 1.2, delay: 0.08, ease: EASE }}
              >
                people <em className="text-sunset">watching.</em>
              </motion.span>
            </h1>

            <p className="mt-5 max-w-[34ch] text-[15.5px] leading-[1.68] text-twilight-ink/90 sm:mt-8 sm:max-w-[38ch] sm:text-[17px] sm:leading-[1.7] sm:text-twilight-ink/80">
              I&apos;m AbdulRahman. I edit Reels, Shorts and brand films — and design the motion
              that holds them together.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-5 sm:mt-10 sm:gap-6">
              <button
                id="hero-primary-cta"
                type="button"
                onClick={() => startProject()}
                className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-twilight-ink px-6 text-sm font-semibold text-twilight transition-colors hover:bg-sunset sm:min-h-[52px] sm:px-7 cursor-pointer"
              >
                Start a project
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <a
                href="#work"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm text-twilight-ink/90 underline decoration-white/35 underline-offset-[6px] transition-colors hover:text-twilight-ink hover:decoration-sunset sm:text-twilight-ink/80 sm:decoration-white/30"
              >
                See the work
              </a>
            </div>
          </motion.div>

          <div className="absolute inset-x-0 bottom-0">
            <div className="mx-auto grid max-w-[1240px] grid-cols-[1fr_auto_1fr] items-end gap-3 px-6 pb-6 text-[11px] text-twilight-ink/65 sm:px-10 sm:pb-8 sm:text-xs sm:text-twilight-ink/60">
              <span className="leading-snug">Video editing &amp; motion design</span>
              <a href="#work" className="flex flex-col items-center justify-self-center gap-2 hover:text-twilight-ink" aria-label="Scroll to work">
                <span className="relative block h-8 w-px overflow-hidden bg-white/25 sm:h-10 sm:bg-white/20">
                  <span className="absolute inset-x-0 top-0 h-4 animate-[scroll-cue_2.2s_ease-in-out_infinite] bg-sunset" />
                </span>
              </a>
              <span className="text-right leading-snug">48–72h delivery</span>
            </div>
          </div>
        </section>

        {/* ───────── 2 · Night valley — Selected work ───────── */}
        <section id="work" className="relative overflow-hidden">
          <Stars className="opacity-70" />
          <Fireflies count={18} seed={11} />

          <div className="relative mx-auto max-w-[1240px] px-6 pb-28 pt-28 sm:px-10 sm:pt-36 lg:pb-36">
            <Rise className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <h2 className="font-display text-5xl leading-[1.04] sm:text-6xl lg:col-span-7 lg:text-7xl">
                A few things
                <br />
                I&apos;ve <em className="text-sunset">made.</em>
              </h2>
              <p className="max-w-[36ch] text-[15px] leading-[1.75] text-twilight-muted lg:col-span-5 lg:justify-self-end">
                Short-form, motion and brand stories. Each one cut to hold attention from the first
                frame to the last. Sound on is better.
              </p>
            </Rise>

            <PortfolioMedia
              onSlotsLoaded={handleSlotsLoaded}
              externalActiveSlot={modalSlot}
              onClearExternalSlot={() => setModalSlot(null)}
              onRequestSimilar={(slot) => startProject(slot.title.trim())}
            />
          </div>

          {/* Ridges bridging the valley into the cabin */}
          <div ref={valleyRef} className="relative h-[180px] sm:h-[240px]">
            <motion.div style={{ y: farY }} className="absolute inset-x-0 bottom-0">
              <Ridge variant="far" fill="#2a2358" className="h-[180px] sm:h-[240px]" />
            </motion.div>
            <motion.div style={{ y: midY }} className="absolute inset-x-0 bottom-0">
              <Ridge variant="mid" fill="#1e1942" className="h-[160px] sm:h-[210px]" />
            </motion.div>
            <div className="absolute inset-x-0 bottom-0">
              <Ridge variant="pines" fill="#0f0d21" className="h-[120px] sm:h-[160px]" />
            </div>
          </div>
        </section>

        {/* ───────── 3 · The cabin — How I edit ───────── */}
        <section id="edit" className="relative bg-[#0f0d21]">
          <div className="mx-auto max-w-[1240px] px-6 pt-20 sm:px-10 sm:pt-28">
            <Rise className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-5xl leading-[1.05] sm:text-6xl">
                Where the <em className="text-sunset">quiet work</em> happens.
              </h2>
              <p className="mx-auto mt-6 max-w-[42ch] text-[15px] leading-[1.75] text-twilight-muted">
                Here&apos;s what happens to a raw clip over 45 seconds. Press play, or drag the
                line yourself.
              </p>
            </Rise>

            <div ref={cabinRef} className="relative mt-12 overflow-hidden rounded-[22px] sm:mt-20 sm:rounded-[28px]">
              <motion.img
                src="/scenes/edit-cabin.webp"
                alt="A cosy wooden cabin studio at night with an editing monitor, a warm lamp and mountains outside the window."
                loading="lazy"
                style={{ scale: cabinScale }}
                className="aspect-[16/11] w-full object-cover sm:aspect-[16/8]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: "linear-gradient(180deg, rgba(15,13,33,0) 55%, #0f0d21 100%)" }}
              />
            </div>

            <Rise className="relative z-10 mx-auto -mt-8 max-w-5xl sm:-mt-40">
              <RetentionMonitor onStartProject={() => startProject()} />
            </Rise>
          </div>

          {/* Three steps, lots of air */}
          <div className="mx-auto max-w-[1240px] px-6 py-20 sm:px-10 sm:py-36">
            <Rise>
              <h2 className="font-display text-4xl leading-[1.08] sm:text-5xl">
                Working together is simple.
              </h2>
            </Rise>
            <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-3 md:gap-10">
              {STEPS.map((s, i) => (
                <Rise key={s.n} delay={i * 0.08}>
                  <div className="border-t border-white/12 pt-7">
                    <span className="font-display text-2xl italic text-sunset">{s.n}</span>
                    <h3 className="mt-4 font-display text-[1.75rem] leading-tight">{s.title}</h3>
                    <p className="mt-3 max-w-[30ch] text-[15px] leading-[1.75] text-twilight-muted">{s.desc}</p>
                  </div>
                </Rise>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── 4 · About ───────── */}
        <section id="about" className="relative bg-[#0f0d21]">
          <div className="mx-auto max-w-[1240px] px-6 pb-32 sm:px-10 sm:pb-44">
            <div className="grid gap-12 border-t border-white/10 pt-24 lg:grid-cols-12 lg:gap-16 lg:pt-32">
              <Rise className="lg:col-span-5">
                <h2 className="font-display text-5xl leading-[1.05] sm:text-6xl">
                  One editor.
                  <br />
                  <em className="text-twilight-muted">No hand-offs.</em>
                </h2>
              </Rise>
              <Rise delay={0.08} className="lg:col-span-6 lg:col-start-7">
                <p className="text-[17px] leading-[1.8] text-twilight-ink/85">
                  For the last 3.68 years I&apos;ve done one thing: make videos people don&apos;t
                  scroll past. I cut, animate, mix and grade every project myself — so the person
                  you brief is the person who delivers.
                </p>
                <p className="mt-6 text-[15px] leading-[1.8] text-twilight-muted">
                  DaVinci Resolve for the edit and colour. After Effects for motion. Photoshop and
                  Illustrator for everything that needs to look designed.
                </p>
                <a
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-10 inline-flex min-h-[44px] items-center gap-2 text-sm text-twilight-ink underline decoration-white/30 underline-offset-[6px] transition-colors hover:decoration-sunset"
                >
                  <Instagram className="h-4 w-4" />
                  More on @vorqel
                </a>
              </Rise>
            </div>
          </div>
        </section>

        {/* ───────── 5 · Lantern by the lake ───────── */}
        <section id="contact" ref={lakeRef} className="relative overflow-hidden">
          <div className="relative h-[92svh] min-h-[620px] overflow-hidden">
            <motion.img
              src="/scenes/lantern-lake.webp"
              alt="A paper lantern glows on a wooden dock at a calm mountain lake under the stars."
              loading="lazy"
              style={{ y: lakeY }}
              className="absolute inset-x-0 top-[-9%] h-[118%] w-full object-cover object-[45%_center]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, #0f0d21 0%, rgba(15,13,33,0.2) 22%, rgba(15,13,33,0) 52%, rgba(13,11,29,0.75) 80%, #0d0b1d 94%, #0d0b1d 100%)",
              }}
            />
            <Fireflies count={10} seed={23} className="top-1/2" />

            <div className="relative mx-auto flex h-full max-w-[1240px] flex-col items-center px-6 pt-32 text-center sm:px-10 sm:pt-40">
              <Rise>
                <h2 className="font-display text-5xl leading-[1.04] sm:text-7xl">
                  Have something
                  <br />
                  worth <em className="text-sunset">watching?</em>
                </h2>
                <p className="mx-auto mt-7 max-w-[38ch] text-[16px] leading-[1.75] text-twilight-ink/80">
                  Tell me about it. I read every message myself and reply with a clear plan.
                </p>
                <button
                  type="button"
                  onClick={() => goTo("brief")}
                  className="mt-10 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/35 px-6 text-sm font-medium transition-colors hover:border-sunset hover:bg-sunset hover:text-twilight cursor-pointer"
                >
                  Write to me
                  <ArrowDown className="h-4 w-4" />
                </button>
              </Rise>
            </div>
          </div>

          <div id="brief" className="relative bg-[#0d0b1d]">
            <div className="mx-auto grid max-w-[1240px] gap-12 px-6 pb-28 pt-8 sm:gap-14 sm:px-10 sm:pb-32 lg:grid-cols-12 lg:gap-16">
              <Rise className="min-w-0 lg:col-span-4">
                <h3 className="font-display text-3xl leading-tight">Prefer to just message?</h3>
                <div className="mt-7 space-y-3 sm:mt-8">
                  <div className="flex min-w-0 items-center justify-between gap-2.5 overflow-hidden rounded-2xl border border-white/10 px-4 py-3.5">
                    <a
                      href={MAILTO}
                      className="inline-flex min-w-0 flex-1 items-center gap-2.5 text-sm text-twilight-ink transition-colors hover:text-sunset"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-sunset" />
                      <span className="truncate">{EMAIL}</span>
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-label="Copy email address"
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-3 text-xs text-twilight-ink transition-colors hover:border-sunset cursor-pointer"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-sunset" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <a
                    href={INSTAGRAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[52px] items-center justify-between rounded-2xl border border-white/10 px-4 py-3.5 text-sm text-twilight-ink transition-colors hover:border-sunset"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Instagram className="h-4 w-4 text-sunset" />
                      @vorqel
                    </span>
                    <ArrowRight className="h-4 w-4 text-twilight-muted" />
                  </a>
                </div>

                {heroReel?.video_url && (
                  <button
                    type="button"
                    onClick={() => setModalSlot(heroReel)}
                    className="group mt-10 hidden w-full items-center gap-4 rounded-2xl border border-white/10 p-3 text-left transition-colors hover:border-sunset/60 lg:flex cursor-pointer"
                  >
                    <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-black">
                      <video
                        src={`${heroReel.video_url}#t=2.2`}
                        muted
                        playsInline
                        preload="metadata"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </span>
                    <span>
                      <span className="block text-xs text-twilight-muted">Before you go</span>
                      <span className="mt-0.5 inline-flex items-center gap-1.5 font-display text-lg">
                        <Play className="h-3.5 w-3.5 text-sunset" fill="currentColor" />
                        {heroReel.title.trim()}
                      </span>
                    </span>
                  </button>
                )}
              </Rise>

              <Rise delay={0.08} className="min-w-0 lg:col-span-8">
                <div className="rounded-[24px] bg-[#faf9fc] p-6 text-[#16132e] sm:rounded-[28px] sm:p-10">
                  <h3 className="font-display text-3xl leading-tight">Start a project</h3>
                  <p className="mt-2 text-sm text-[#4c4968]">Takes about a minute.</p>
                  <div className="mt-8">
                    <ProjectInquiryForm referenceTitle={reference} />
                  </div>
                </div>
              </Rise>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] bg-[#0d0b1d]">
        <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-6 px-6 py-10 text-xs text-twilight-muted sm:flex-row sm:items-center sm:px-10">
          <div className="flex items-center gap-2.5 text-twilight-ink">
            <VorqelMark className="h-4 w-4" />
            <span className="font-semibold tracking-[0.3em]">VORQEL</span>
            <span className="text-twilight-muted">· AbdulRahman</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            {NAV.map((item) => (
              <a key={item.id} href={`#${item.id}`} className="transition-colors hover:text-twilight-ink">
                {item.label}
              </a>
            ))}
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
