import { createFileRoute } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "framer-motion";
import { createContext, useContext, useRef, useState } from "react";
import {
  ArrowRight,
  Mail,
  Instagram,
  Play,
  Sparkles,
  Eye,
  Lightbulb,
  Zap,
  MessageSquare,
  Palette,
  Wand2,
} from "lucide-react";
import { ContactModal } from "@/components/ContactModal";

const ContactCtx = createContext<() => void>(() => {});
const useOpenContact = () => useContext(ContactCtx);

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VORQEL — AbdulRahman | Video Editor & Motion Graphics Designer" },
      {
        name: "description",
        content:
          "Portfolio of AbdulRahman (VORQEL) — high-retention video editing, motion graphics, and visual storytelling for creators.",
      },
      { property: "og:title", content: "VORQEL — AbdulRahman" },
      {
        property: "og:description",
        content: "Attention is earned. I make sure you keep it.",
      },
    ],
  }),
  component: Index,
});

const EMAIL = "theeditrommofficial@gmail.com";
const MAILTO = `mailto:${EMAIL}`;
const INSTAGRAM = "https://www.instagram.com/vorqel/";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] as [number, number, number, number] },
  }),
};

function Reveal({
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
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={fadeUp}
      custom={delay}
    >
      {children}
    </motion.div>
  );
}

function Nav() {
  const openContact = useOpenContact();
  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/40 border-b border-border">
      <div className="mx-auto max-w-7xl px-6 md:px-10 h-16 flex items-center justify-between">
        <motion.a
          href="#top"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="font-display text-lg font-bold tracking-[0.2em]"
        >
          VORQEL
        </motion.a>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#about" className="hover:text-foreground transition-colors">About</a>
          <a href="#work" className="hover:text-foreground transition-colors">Work</a>
          <a href="#process" className="hover:text-foreground transition-colors">Process</a>
          <button type="button" onClick={openContact} className="hover:text-foreground transition-colors cursor-pointer">Contact</button>
        </nav>
        <button
          type="button"
          onClick={openContact}
          className="hidden sm:inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary-glow transition-colors cursor-pointer"
        >
          Hire Me <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}

function Hero() {
  const openContact = useOpenContact();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative min-h-screen flex items-center overflow-hidden pt-16">
      {/* Ambient background */}
      <div className="absolute inset-0 grid-noise opacity-50" />
      <div className="absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-primary/20 blur-[120px] animate-float-slow" />
      <div className="absolute -bottom-40 -right-32 h-[520px] w-[520px] rounded-full bg-primary/15 blur-[140px] animate-float-slower" />

      <motion.div style={{ y, opacity }} className="relative mx-auto max-w-7xl px-6 md:px-10 py-24 w-full">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card/40 px-3 py-1 text-xs text-muted-foreground mb-8"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          Available for select projects
        </motion.div>

        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.95] text-balance max-w-5xl">
          {["ATTENTION IS EARNED.", "I MAKE SURE YOU KEEP IT."].map((line, lineIdx) => (
            <span key={line} className="block overflow-hidden">
              <motion.span
                className="inline-block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: 0.9,
                  delay: 0.2 + lineIdx * 0.12,
                  ease: [0.2, 0.8, 0.2, 1],
                }}
              >
                {lineIdx === 1 ? (
                  <>
                    I MAKE SURE YOU{" "}
                    <span className="text-primary">KEEP IT.</span>
                  </>
                ) : (
                  line
                )}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-8 max-w-2xl text-base md:text-lg text-muted-foreground leading-relaxed"
        >
          Helping creators turn ideas into high-retention content through motion graphics,
          visual storytelling, pacing, and psychology-driven editing.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.85 }}
          className="mt-10 flex flex-col sm:flex-row gap-3"
        >
          <button
            type="button"
            onClick={openContact}
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground hover:bg-primary-glow transition-all purple-glow cursor-pointer"
          >
            Let's Work Together
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
          <a
            href="#work"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card/30 px-6 py-3.5 text-sm font-medium text-foreground hover:border-primary/60 hover:bg-card/60 transition-all"
          >
            View My Work
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="absolute bottom-8 left-6 md:left-10 text-[10px] tracking-[0.3em] text-muted-foreground uppercase"
        >
          Scroll
        </motion.div>
      </motion.div>
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="max-w-3xl">
      <Reveal>
        <div className="text-xs tracking-[0.3em] text-primary uppercase mb-4">{eyebrow}</div>
      </Reveal>
      <Reveal delay={1}>
        <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.05] text-balance">
          {title}
        </h2>
      </Reveal>
      {subtitle && (
        <Reveal delay={2}>
          <p className="mt-5 text-base md:text-lg text-muted-foreground max-w-2xl">{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}

function CTAButton({
  onClick,
  children,
  variant = "primary",
}: {
  onClick: () => void;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}) {
  const base =
    "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-all cursor-pointer";
  const styles =
    variant === "primary"
      ? "bg-primary text-primary-foreground hover:bg-primary-glow purple-glow"
      : "border border-border bg-card/30 text-foreground hover:border-primary/60";
  return (
    <button type="button" onClick={onClick} className={`${base} ${styles}`}>
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </button>
  );
}

function About() {
  const tools = [
    { name: "DaVinci Resolve", desc: "Color, editing, finishing", icon: Wand2 },
    { name: "Adobe Photoshop", desc: "Composition & retouching", icon: Palette },
    { name: "Adobe Illustrator", desc: "Vector & motion assets", icon: Sparkles },
  ];

  return (
    <section id="about" className="relative py-32 md:py-40">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeading eyebrow="About Me" title="A self-taught editor obsessed with retention." />

        <div className="mt-14 grid lg:grid-cols-12 gap-10 lg:gap-16">
          <Reveal delay={1} className="lg:col-span-7 space-y-6 text-base md:text-lg text-muted-foreground leading-relaxed">
            <p>
              I am <span className="text-foreground font-medium">AbdulRahman</span>, a self-taught
              video editor, motion graphics designer, and graphic designer with{" "}
              <span className="text-foreground font-medium">2 years of experience</span> creating
              attention-focused content.
            </p>
            <p>
              My editing approach combines storytelling, psychology, pacing, motion design, and
              visual clarity to help content stand out and retain viewers.
            </p>
          </Reveal>

          <Reveal delay={2} className="lg:col-span-5">
            <div className="text-xs tracking-[0.3em] text-muted-foreground uppercase mb-5">
              Software I Use
            </div>
            <div className="space-y-3">
              {tools.map((t) => (
                <div
                  key={t.name}
                  className="hover-glow group flex items-center gap-4 rounded-2xl border border-border bg-card/40 p-4"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <t.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={3}>
          <div className="mt-14">
            <CTAButton onClick={useOpenContact()}>Start a Project</CTAButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

type Project = {
  title: string;
  desc: string;
  tag: string;
  orientation: "vertical" | "horizontal";
};

function ProjectCard({ p }: { p: Project }) {
  const aspect = p.orientation === "vertical" ? "aspect-[9/16]" : "aspect-[16/9]";
  return (
    <Reveal>
      <div className="hover-glow group cursor-pointer rounded-2xl border border-border bg-card/40 overflow-hidden">
        <div
          className={`relative ${aspect} overflow-hidden bg-gradient-to-br from-secondary to-background`}
        >
          {/* Decorative placeholder visual */}
          <div className="absolute inset-0 grid-noise opacity-60" />
          <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl transition-all duration-700 group-hover:scale-150" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background/60 backdrop-blur transition-transform duration-500 group-hover:scale-110 group-hover:border-primary">
              <Play className="h-6 w-6 text-foreground translate-x-0.5" fill="currentColor" />
            </div>
          </div>
          <div className="absolute top-4 left-4 text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
            {p.tag}
          </div>
        </div>
        <div className="p-5">
          <h3 className="font-display text-lg font-semibold text-foreground">{p.title}</h3>
          <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
        </div>
      </div>
    </Reveal>
  );
}

function Work() {
  const vertical: Project[] = [
    {
      title: "Short-Form Edit 01",
      desc: "Fast-paced vertical edit built around a single retention hook.",
      tag: "Short Form",
      orientation: "vertical",
    },
    {
      title: "Creator Reel 02",
      desc: "Psychology-driven pacing for sustained viewer attention.",
      tag: "Reels",
      orientation: "vertical",
    },
    {
      title: "Motion Story 03",
      desc: "Typography motion blended with narrative voiceover.",
      tag: "Motion",
      orientation: "vertical",
    },
  ];
  const horizontal: Project[] = [
    {
      title: "Brand Story 04",
      desc: "Long-form narrative edit with motion graphics and color treatment.",
      tag: "Long Form",
      orientation: "horizontal",
    },
    {
      title: "Motion Reel 05",
      desc: "Animated identity sequence designed for product launch.",
      tag: "Reel",
      orientation: "horizontal",
    },
  ];

  return (
    <section id="work" className="relative py-32 md:py-40 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeading
          eyebrow="Selected Projects"
          title="Featured Work"
          subtitle="A collection of my best work in short-form editing and motion graphics."
        />

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {vertical.map((p) => (
            <ProjectCard key={p.title} p={p} />
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {horizontal.map((p) => (
            <ProjectCard key={p.title} p={p} />
          ))}
        </div>

        <Reveal>
          <div className="mt-14">
            <CTAButton onClick={useOpenContact()}>Let's Discuss Your Project</CTAButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function WhyMe() {
  const items = [
    {
      icon: Eye,
      title: "Attention-Focused Editing",
      desc: "Content designed to keep viewers engaged.",
    },
    {
      icon: Zap,
      title: "Motion Graphics",
      desc: "Purposeful animation that enhances storytelling.",
    },
    {
      icon: Sparkles,
      title: "Visual Clarity",
      desc: "Information delivered clearly and effectively.",
    },
    {
      icon: Lightbulb,
      title: "Creative Problem Solving",
      desc: "Every project receives a thoughtful editing approach.",
    },
  ];

  return (
    <section className="relative py-32 md:py-40 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeading eyebrow="Why Me" title="Why Clients Choose My Work" />

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i}>
              <div className="hover-glow h-full rounded-2xl border border-border bg-card/40 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <it.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-foreground">
                  {it.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{it.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Process() {
  const steps = [
    { n: "01", title: "Share Your Vision", desc: "We align on goals, references, and outcome." },
    { n: "02", title: "Editing & Refinement", desc: "I craft, iterate, and refine with you in the loop." },
    { n: "03", title: "Final Delivery", desc: "Polished files delivered ready to publish." },
  ];

  return (
    <section id="process" className="relative py-32 md:py-40 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeading eyebrow="How It Works" title="Simple Process" />

        <div className="mt-16 relative">
          <div className="absolute left-0 right-0 top-7 h-px bg-border hidden md:block" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i}>
                <div className="relative">
                  <div className="relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-full border border-border bg-background font-display text-sm font-semibold text-primary">
                    {s.n}
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground max-w-xs leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal>
          <div className="mt-16">
            <CTAButton onClick={useOpenContact()}>
              <MessageSquare className="h-4 w-4" /> Contact Me
            </CTAButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function FinalCTA() {
  const openContact = useOpenContact();
  return (
    <section id="contact" className="relative py-32 md:py-44 border-t border-border overflow-hidden">
      <div className="absolute inset-0 grid-noise opacity-40" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[700px] rounded-full bg-primary/15 blur-[140px]" />

      <div className="relative mx-auto max-w-4xl px-6 md:px-10 text-center">
        <Reveal>
          <div className="text-xs tracking-[0.3em] text-primary uppercase mb-6">Let's Build</div>
        </Reveal>
        <Reveal delay={1}>
          <h2 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold leading-[1.05] text-balance">
            Ready To Make Your Content <span className="text-primary">Stand Out?</span>
          </h2>
        </Reveal>
        <Reveal delay={2}>
          <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Whether you need short-form content, motion graphics, or visual storytelling,
            let's create something worth watching.
          </p>
        </Reveal>
        <Reveal delay={3}>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={openContact}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-medium text-primary-foreground hover:bg-primary-glow transition-all purple-glow cursor-pointer"
            >
              <Mail className="h-4 w-4" />
              Start a Project
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card/30 px-6 py-4 text-sm text-foreground hover:border-primary/60 transition-all"
            >
              <Instagram className="h-4 w-4" />
              @vorqel
            </a>
          </div>
        </Reveal>
        <Reveal delay={4}>
          <button
            type="button"
            onClick={openContact}
            className="mt-8 inline-block text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer"
          >
            {EMAIL}
          </button>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-border py-14">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
          <div>
            <div className="font-display text-2xl font-bold tracking-[0.2em]">VORQEL</div>
            <div className="mt-3 text-sm text-foreground">AbdulRahman</div>
            <div className="mt-1 text-xs text-muted-foreground">
              Video Editor • Motion Graphics Designer • Graphic Designer
            </div>
          </div>
          <div className="flex flex-col md:items-end gap-2 text-sm">
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
            >
              <Instagram className="h-4 w-4" /> @vorqel
            </a>
            <a
              href={MAILTO}
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="h-4 w-4" /> {EMAIL}
            </a>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} VORQEL. All rights reserved.</span>
          <span className="tracking-[0.2em] uppercase">Crafted with intent</span>
        </div>
      </div>
    </footer>
  );
}

function Index() {
  const [contactOpen, setContactOpen] = useState(false);
  return (
    <ContactCtx.Provider value={() => setContactOpen(true)}>
      <main className="relative bg-background text-foreground">
        <Nav />
        <Hero />
        <About />
        <Work />
        <WhyMe />
        <Process />
        <FinalCTA />
        <Footer />
      </main>
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </ContactCtx.Provider>
  );
}
