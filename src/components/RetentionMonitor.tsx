import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";

const TOTAL_SECONDS = 45;

type BeatId = "hook" | "pacing" | "motion" | "payoff";

type Beat = {
  id: BeatId;
  label: string;
  window: string;
  startSec: number;
  endSec: number;
  headline: string;
  rawProblem: string;
  vorqelFix: string;
  tools: string[];
  activeTracks: ("video" | "motion" | "type" | "audio")[];
  previewCue: string;
  previewBadge: string;
};

const BEATS: Beat[] = [
  {
    id: "hook",
    label: "Hook",
    window: "0:00–0:03",
    startSec: 0,
    endSec: 4,
    headline: "Frame 1–12 stops the thumb.",
    rawProblem:
      "Slow breath, dead air, and a static wide shot give scrolling viewers an instant reason to swipe.",
    vorqelFix:
      "Cut directly onto peak tension, punch into frame 12 with kinetic headline framing, and land a clean sub-transient audio hit.",
    tools: ["DaVinci Resolve", "After Effects"],
    activeTracks: ["video", "type", "audio"],
    previewCue: "KINETIC OPENER · +14% PUNCH-IN",
    previewBadge: "FRAME 12 ANCHOR",
  },
  {
    id: "pacing",
    label: "Pacing",
    window: "0:03–0:18",
    startSec: 4,
    endSec: 18,
    headline: "Zero dead air. Visual density shifts every 3 seconds.",
    rawProblem:
      "Flat talking-head stretches lose half the audience even when the script itself is gold.",
    vorqelFix:
      "Trim micro-pauses on the vocal rhythm, alternate focal framing, and sequence B-roll beats so the eye keeps locking forward.",
    tools: ["DaVinci Resolve"],
    activeTracks: ["video", "audio"],
    previewCue: "RHYTHM J-CUTS · SILENCE TRIMMED",
    previewBadge: "2.8S BEAT CADENCE",
  },
  {
    id: "motion",
    label: "Motion",
    window: "0:18–0:35",
    startSec: 18,
    endSec: 35,
    headline: "Bespoke After Effects motion that clarifies, never clutters.",
    rawProblem:
      "Recycled template captions and bouncy preset stickers cheapen founder and brand authority.",
    vorqelFix:
      "Build custom vector diagrams, UI callouts, and spring-eased kinetic graphics from scratch in After Effects, Illustrator, and Photoshop.",
    tools: ["After Effects", "Illustrator", "Photoshop"],
    activeTracks: ["motion", "type"],
    previewCue: "CUSTOM VECTOR UI · SPRING CURVE",
    previewBadge: "BESPOKE AE LAYER",
  },
  {
    id: "payoff",
    label: "Payoff",
    window: "0:35–0:45",
    startSec: 35,
    endSec: 45,
    headline: "Color-finished and looped straight back into frame one.",
    rawProblem:
      "Abrupt outros cause early drop-off right before the message lands or the viewer checks your profile.",
    vorqelFix:
      "Grade skin tones and highlights for mobile screens, master dialogue clarity, and bridge the closing line seamlessly back into the opening beat.",
    tools: ["DaVinci Resolve", "After Effects"],
    activeTracks: ["video", "motion", "audio"],
    previewCue: "COLOR GRADE · SEAMLESS LOOP",
    previewBadge: "FINAL MASTER",
  },
];

const TRACK_LANES: {
  key: "video" | "motion" | "type" | "audio";
  code: string;
  shortName: string;
  accent: string;
  segments: { start: number; end: number; label: string; beatId: BeatId }[];
}[] = [
  {
    key: "motion",
    code: "V3",
    shortName: "GFX",
    accent: "bg-[#E6392A]",
    segments: [
      { start: 0.8, end: 4.2, label: "Hook Slam", beatId: "hook" },
      { start: 18.2, end: 34.4, label: "Custom AE Callouts", beatId: "motion" },
      { start: 36.2, end: 44.2, label: "Loop Bridge", beatId: "payoff" },
    ],
  },
  {
    key: "type",
    code: "V2",
    shortName: "TYPE",
    accent: "bg-[#F5F3EE]",
    segments: [
      { start: 0.2, end: 5.5, label: "Headline Lock", beatId: "hook" },
      { start: 9.0, end: 16.5, label: "Emphasis Cuts", beatId: "pacing" },
      { start: 20.5, end: 32.0, label: "Data Labels", beatId: "motion" },
    ],
  },
  {
    key: "video",
    code: "V1",
    shortName: "CUT",
    accent: "bg-[#4A5363]",
    segments: [
      { start: 0, end: 4.1, label: "A-Cam Punch", beatId: "hook" },
      { start: 4.4, end: 11.2, label: "Tight Cut", beatId: "pacing" },
      { start: 11.5, end: 17.8, label: "B-Roll Beat", beatId: "pacing" },
      { start: 18.1, end: 34.8, label: "Visual Story", beatId: "motion" },
      { start: 35.1, end: 45.0, label: "Graded Close", beatId: "payoff" },
    ],
  },
  {
    key: "audio",
    code: "A1",
    shortName: "MIX",
    accent: "bg-[#2C3340]",
    segments: [
      { start: 0, end: 45, label: "VO + SFX Transients", beatId: "hook" },
    ],
  },
];

const WAVEFORM_BARS = [
  38, 86, 62, 48, 72, 92, 54, 42, 68, 80, 50, 36, 74, 88, 60, 44,
  70, 95, 64, 52, 78, 84, 46, 58, 82, 90, 66, 48, 72, 60, 86, 94,
  56, 40, 74, 82, 62, 50, 78, 88, 68, 54, 80, 72, 48, 64, 90, 58,
];

function formatTimecode(seconds: number) {
  const clamped = Math.max(0, Math.min(TOTAL_SECONDS, seconds));
  const whole = Math.floor(clamped);
  const frames = Math.floor((clamped - whole) * 24);
  return `00:00:${String(whole).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

export function RetentionMonitor({
  onStartProject,
}: {
  onStartProject: () => void;
}) {
  const [currentTime, setCurrentTime] = useState(1.6);
  const [isPlaying, setIsPlaying] = useState(true);
  const [compareMode, setCompareMode] = useState<"after" | "before">("after");
  const [dragging, setDragging] = useState(false);
  const trackAreaRef = useRef<HTMLDivElement>(null);

  const currentBeat = useMemo(() => {
    return (
      BEATS.find((b) => currentTime >= b.startSec && currentTime < b.endSec) ??
      BEATS[BEATS.length - 1]
    );
  }, [currentTime]);

  useEffect(() => {
    if (!isPlaying || dragging) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt * 2.6; // smooth preview speed (~17s full arc)
        return next >= TOTAL_SECONDS ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, dragging]);

  const seekFromClientX = (clientX: number) => {
    const el = trackAreaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setCurrentTime(ratio * TOTAL_SECONDS);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => seekFromClientX(e.clientX);
    const onUp = () => setDragging(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging]);

  const playheadPct = (currentTime / TOTAL_SECONDS) * 100;

  return (
    <div
      className="overflow-hidden rounded-xl border border-border-strong bg-card text-foreground cinema-depth"
      aria-label="Interactive playable retention editing suite"
    >
      {/* Top Studio Transport Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-[#0C0E12] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause timeline playback" : "Play timeline playback"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary-glow cursor-pointer"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setCurrentTime(0);
              setIsPlaying(true);
            }}
            aria-label="Restart timeline from 00:00"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-card text-muted-foreground transition-colors hover:border-foreground hover:text-foreground cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <div className="pl-1">
            <div className="font-mono-spec text-sm font-semibold text-foreground sm:text-base">
              {formatTimecode(currentTime)}
              <span className="ml-2 text-xs text-muted-foreground">/ 00:00:45:00</span>
            </div>
            <div className="text-[11px] text-muted-foreground">
              Drag the playhead or click any clip to inspect how each second is cut
            </div>
          </div>
        </div>

        {/* Before / After Preview Switch */}
        <div
          role="group"
          aria-label="Toggle raw footage vs VORQEL edit preview"
          className="inline-flex rounded-md border border-border-strong bg-background p-1"
        >
          <button
            type="button"
            aria-pressed={compareMode === "after"}
            onClick={() => setCompareMode("after")}
            className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              compareMode === "after"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            VORQEL Cut
          </button>
          <button
            type="button"
            aria-pressed={compareMode === "before"}
            onClick={() => setCompareMode("before")}
            className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              compareMode === "before"
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Raw Footage
          </button>
        </div>
      </div>

      {/* Main Split Stage: Live Animated Monitor (Left 5) + Interactive Multi-Track NLE (Right 7) */}
      <div className="grid lg:grid-cols-12">
        {/* Left 5 Cols: Live Animated Cinema Preview Stage */}
        <div className="relative flex flex-col justify-between border-b border-border bg-[#07080B] p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium text-foreground">
              {compareMode === "after" ? "Master Program Monitor" : "Unedited Camera Raw"}
            </span>
            <span className="font-mono-spec text-[11px] text-signal-bright">
              {compareMode === "after" ? currentBeat.previewBadge : "FLAT LOG · NO CUTS"}
            </span>
          </div>

          {/* Animated 16:10 Visual Frame Reacting to Playhead */}
          <div className="relative my-5 aspect-[16/10] w-full overflow-hidden rounded-lg border border-border-strong bg-[#0E1117]">
            {/* Safe-zone cinema corner ticks */}
            <div className="pointer-events-none absolute inset-3 z-20">
              <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-white/25" />
              <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-white/25" />
              <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-white/25" />
              <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-white/25" />
            </div>

            {compareMode === "before" ? (
              <div className="flex h-full flex-col items-center justify-center bg-[#181A1E] px-6 text-center">
                <div className="h-14 w-14 rounded-full border border-white/15 bg-white/[0.04]" />
                <div className="mt-4 h-2.5 w-36 rounded bg-white/10" />
                <div className="mt-2 h-2 w-24 rounded bg-white/[0.06]" />
                <p className="mt-5 font-mono-spec text-[11px] text-muted-foreground">
                  STATIC FRAME · NO VISUAL ANCHOR · HIGH SWIPE RISK
                </p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBeat.id}
                  initial={{ opacity: 0.25, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2, scale: 1.02 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex h-full flex-col justify-between p-5"
                  style={{
                    background:
                      currentBeat.id === "hook"
                        ? "radial-gradient(circle at 80% 20%, rgba(200,38,25,0.34), #0E1117 65%)"
                        : currentBeat.id === "pacing"
                          ? "linear-gradient(135deg, #131822 0%, #0B0D12 100%)"
                          : currentBeat.id === "motion"
                            ? "radial-gradient(circle at 20% 80%, rgba(200,38,25,0.28), #0E1117 65%)"
                            : "linear-gradient(135deg, #191212 0%, #0A0B0F 100%)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-primary px-2 py-0.5 font-mono-spec text-[10px] font-semibold text-primary-foreground">
                      {currentBeat.window}
                    </span>
                    <span className="font-mono-spec text-[10px] text-muted-foreground">
                      24 FPS · REC 709
                    </span>
                  </div>

                  {/* Dynamic Beat Visual */}
                  {currentBeat.id === "hook" && (
                    <div className="my-auto">
                      <motion.div
                        initial={{ y: 16, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="font-display text-2xl font-extrabold leading-[0.95] text-foreground sm:text-3xl"
                      >
                        STOP THE SCROLL
                        <span className="block text-signal-bright">IN 0.5 SECONDS.</span>
                      </motion.div>
                      <div className="mt-3 flex items-center gap-2">
                        <span className="h-1.5 w-16 rounded-full bg-signal-bright" />
                        <span className="font-mono-spec text-[10px] text-muted-foreground">
                          AUDIO HIT + CAMERA PUNCH-IN
                        </span>
                      </div>
                    </div>
                  )}

                  {currentBeat.id === "pacing" && (
                    <div className="my-auto space-y-2.5">
                      <div className="grid grid-cols-3 gap-2">
                        {["100% WIDE", "114% PUNCH", "B-ROLL CUT"].map((frame, i) => (
                          <motion.div
                            key={frame}
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: i * 0.08, duration: 0.25 }}
                            className={`rounded border px-2.5 py-3 text-center font-mono-spec text-[10px] ${
                              i === 1
                                ? "border-signal-bright bg-primary/20 text-foreground"
                                : "border-white/15 bg-white/[0.04] text-muted-foreground"
                            }`}
                          >
                            {frame}
                          </motion.div>
                        ))}
                      </div>
                      <p className="font-mono-spec text-[10px] text-muted-foreground">
                        PATTERN SHIFT EVERY 2.8 SECONDS · DEAD PAUSES REMOVED
                      </p>
                    </div>
                  )}

                  {currentBeat.id === "motion" && (
                    <div className="my-auto">
                      <motion.div
                        initial={{ x: -12, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                        className="rounded-md border border-white/15 bg-black/55 p-3.5"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-foreground">
                            Custom After Effects Callout
                          </span>
                          <span className="font-mono-spec text-signal-bright">SPRING EASE</span>
                        </div>
                        <div className="mt-2.5 flex items-end gap-1.5 h-10">
                          {[35, 52, 48, 76, 68, 92, 86, 100].map((h, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{ delay: idx * 0.04, duration: 0.25 }}
                              style={{ height: `${h}%`, transformOrigin: "bottom" }}
                              className={`flex-1 rounded-t-xs ${
                                idx >= 6 ? "bg-signal-bright" : "bg-white/35"
                              }`}
                            />
                          ))}
                        </div>
                      </motion.div>
                    </div>
                  )}

                  {currentBeat.id === "payoff" && (
                    <div className="my-auto space-y-2.5">
                      <div className="flex items-center justify-between rounded border border-white/15 bg-white/[0.04] px-3 py-2">
                        <span className="font-mono-spec text-[10px] text-muted-foreground">
                          COLOR PIPELINE
                        </span>
                        <span className="font-mono-spec text-[10px] font-semibold text-signal-bright">
                          DAVINCI RESOLVE FINISHED
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded border border-signal-bright/45 bg-primary/15 px-3 py-2">
                        <span className="text-xs font-semibold text-foreground">
                          Seamless audio bridge → loops to 00:00
                        </span>
                        <span className="font-mono-spec text-[10px] text-foreground">LOOP</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
                    <span className="font-mono-spec text-[10px] text-muted-foreground">
                      {currentBeat.previewCue}
                    </span>
                    <span className="font-mono-spec text-[10px] text-foreground">
                      {Math.round(playheadPct)}%
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {currentBeat.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded border border-border-strong bg-card px-2.5 py-1 text-[11px] font-medium text-foreground"
                >
                  {tool}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={onStartProject}
              className="group inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-foreground underline decoration-white/35 hover:decoration-signal-bright hover:text-signal-bright transition-colors cursor-pointer"
            >
              Book an edit like this
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Right 7 Cols: Interactive Scrubbable Multi-Track Timeline + Beat Inspector */}
        <div className="flex flex-col justify-between lg:col-span-7">
          {/* Beat Jump Buttons */}
          <div
            role="group"
            aria-label="Jump to editing stage"
            className="grid grid-cols-2 border-b border-border bg-[#0F1218] sm:grid-cols-4"
          >
            {BEATS.map((beat) => {
              const selected = beat.id === currentBeat.id;
              return (
                <button
                  key={beat.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setCurrentTime(beat.startSec + 0.6);
                    setIsPlaying(false);
                  }}
                  className={`min-h-[54px] border-b border-r border-border px-3.5 py-2.5 text-left transition-colors sm:border-b-0 last:border-r-0 cursor-pointer ${
                    selected
                      ? "bg-white/[0.08] text-foreground"
                      : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                  }`}
                >
                  <div className="font-mono-spec text-[10px] text-muted-foreground">
                    {beat.window}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs font-bold sm:text-sm">
                    {selected && (
                      <span className="h-1.5 w-1.5 rounded-full bg-signal-bright" aria-hidden="true" />
                    )}
                    {beat.label}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Scrubbable Multi-Track NLE Canvas */}
          <div className="border-b border-border bg-[#090B0F] px-4 py-5 sm:px-6">
            {/* Click-and-Drag Scrubbing Time Ruler */}
            <div className="mb-3 flex items-center gap-3">
              <div className="w-16 shrink-0 font-mono-spec text-[10px] text-muted-foreground">
                SCRUB
              </div>
              <div
                ref={trackAreaRef}
                role="slider"
                tabIndex={0}
                aria-label="Scrub edit timeline from 0 to 45 seconds"
                aria-valuemin={0}
                aria-valuemax={TOTAL_SECONDS}
                aria-valuenow={Math.round(currentTime)}
                onPointerDown={(e) => {
                  setDragging(true);
                  setIsPlaying(false);
                  seekFromClientX(e.clientX);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    setIsPlaying(false);
                    setCurrentTime((t) => Math.min(TOTAL_SECONDS, t + 2));
                  } else if (e.key === "ArrowLeft") {
                    setIsPlaying(false);
                    setCurrentTime((t) => Math.max(0, t - 2));
                  } else if (e.key === " ") {
                    e.preventDefault();
                    setIsPlaying((p) => !p);
                  }
                }}
                className="relative flex h-7 flex-1 cursor-ew-resize select-none items-center justify-between rounded bg-white/[0.04] px-2 font-mono-spec text-[10px] text-muted-foreground touch-none"
              >
                <span>00:00</span>
                <span>00:15</span>
                <span>00:30</span>
                <span>00:45</span>
                <div
                  style={{ left: `${playheadPct}%` }}
                  className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-signal-bright"
                >
                  <span className="absolute -left-[5px] -top-1 h-3 w-3 rounded-[2px] bg-signal-bright" />
                </div>
              </div>
            </div>

            {/* 4 Track Rows with Synchronized Playhead */}
            <div className="relative space-y-2.5">
              <div className="pointer-events-none absolute inset-y-0 left-[76px] right-0 z-10">
                <div
                  style={{ left: `${playheadPct}%` }}
                  className="absolute top-[-10px] bottom-[-4px] w-[2px] bg-signal-bright"
                />
              </div>

              {TRACK_LANES.map((lane) => {
                const laneActive = currentBeat.activeTracks.includes(lane.key);
                return (
                  <div key={lane.key} className="flex items-center gap-3">
                    <div className="w-16 shrink-0 flex items-center gap-1.5 text-[10px]">
                      <span
                        className={`font-mono-spec ${
                          laneActive ? "font-semibold text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {lane.code}
                      </span>
                      <span
                        className={`text-[10px] font-medium ${
                          laneActive ? "text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {lane.shortName}
                      </span>
                    </div>

                    <div className="relative h-8 flex-1 overflow-hidden rounded border border-white/[0.08] bg-white/[0.03]">
                      {lane.key === "audio" ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const r = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                            setCurrentTime(r * TOTAL_SECONDS);
                            setIsPlaying(false);
                          }}
                          aria-label="Scrub audio mix track"
                          className="flex h-full w-full items-center gap-[2px] px-1.5 cursor-pointer"
                        >
                          {WAVEFORM_BARS.map((height, idx) => {
                            const barPct = (idx / WAVEFORM_BARS.length) * 100;
                            const passed = barPct <= playheadPct;
                            return (
                              <span
                                key={idx}
                                style={{ height: `${Math.max(18, height * 0.72)}%` }}
                                className={`flex-1 rounded-xs transition-colors ${
                                  passed ? "bg-signal-bright/85" : "bg-white/20"
                                }`}
                              />
                            );
                          })}
                        </button>
                      ) : (
                        lane.segments.map((seg, idx) => {
                          const leftPct = (seg.start / TOTAL_SECONDS) * 100;
                          const widthPct = ((seg.end - seg.start) / TOTAL_SECONDS) * 100;
                          const isCurrent =
                            currentTime >= seg.start && currentTime <= seg.end;
                          return (
                            <button
                              key={`${lane.key}-${idx}`}
                              type="button"
                              onClick={() => {
                                setCurrentTime(seg.start + 0.5);
                                setIsPlaying(false);
                              }}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                              className={`absolute top-1 bottom-1 flex items-center overflow-hidden rounded-[3px] px-2 text-left text-[10px] font-semibold transition-opacity cursor-pointer ${
                                lane.accent
                              } ${
                                lane.key === "type" ? "text-[#08090C]" : "text-white"
                              } ${isCurrent ? "opacity-100" : "opacity-35 hover:opacity-75"}`}
                            >
                              <span className="truncate">{seg.label}</span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Second Editorial Explanation */}
          <div className="p-5 sm:p-6 bg-card">
            <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">
              {currentBeat.headline}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-border bg-background/60 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Why viewers drop off
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {currentBeat.rawProblem}
                </p>
              </div>
              <div className="rounded-md border border-signal-bright/35 bg-primary/10 p-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-signal-bright">
                  What VORQEL changes
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                  {currentBeat.vorqelFix}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
