import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";

const TOTAL_SECONDS = 45;

type BeatId = "hook" | "pacing" | "motion" | "finish";
type LaneKey = "video" | "motion" | "type" | "audio";

type Beat = {
  id: BeatId;
  label: string;
  window: string;
  startSec: number;
  endSec: number;
  headline: string;
  problem: string;
  fix: string;
  tools: string[];
  activeTracks: LaneKey[];
  cue: string;
  badge: string;
};

const BEATS: Beat[] = [
  {
    id: "hook",
    label: "Hook",
    window: "0:00–0:03",
    startSec: 0,
    endSec: 4,
    headline: "The first second decides everything.",
    problem: "A slow breath, dead air or a static wide shot gives people an easy reason to swipe away.",
    fix: "Open on the strongest moment, punch in on a clear visual anchor and land a crisp sound hit before the thumb moves.",
    tools: ["DaVinci Resolve", "After Effects"],
    activeTracks: ["video", "type", "audio"],
    cue: "Opening punch-in · sound hit",
    badge: "Visual anchor",
  },
  {
    id: "pacing",
    label: "Pacing",
    window: "0:03–0:18",
    startSec: 4,
    endSec: 18,
    headline: "No dead air. A fresh frame every few seconds.",
    problem: "Long talking-head stretches lose people, even when what's being said is great.",
    fix: "Trim pauses on the rhythm of the voice, change framing gently and drop B-roll in where the eye needs something new.",
    tools: ["DaVinci Resolve"],
    activeTracks: ["video", "audio"],
    cue: "Rhythm cuts · pauses trimmed",
    badge: "~3s shot rhythm",
  },
  {
    id: "motion",
    label: "Motion",
    window: "0:18–0:35",
    startSec: 18,
    endSec: 35,
    headline: "Custom motion that explains, not decorates.",
    problem: "Template captions and stock stickers make a founder or brand feel cheap.",
    fix: "Design callouts, diagrams and kinetic type from scratch in After Effects and Illustrator, so the idea is easy to follow on a phone.",
    tools: ["After Effects", "Illustrator", "Photoshop"],
    activeTracks: ["motion", "type"],
    cue: "Custom callout · eased motion",
    badge: "Made from scratch",
  },
  {
    id: "finish",
    label: "Finish",
    window: "0:35–0:45",
    startSec: 35,
    endSec: 45,
    headline: "Clean colour, clear sound, a smooth ending.",
    problem: "Abrupt endings make people leave right before the message lands or they visit your profile.",
    fix: "Grade for phone screens, balance voice and music, and bridge the last line back into the opening so it loops naturally.",
    tools: ["DaVinci Resolve", "After Effects"],
    activeTracks: ["video", "motion", "audio"],
    cue: "Colour grade · seamless loop",
    badge: "Ready to post",
  },
];

const LANES: {
  key: LaneKey;
  code: string;
  name: string;
  clip: string;
  clipText: string;
  segments: { start: number; end: number; label: string }[];
}[] = [
  {
    key: "motion",
    code: "V3",
    name: "GFX",
    clip: "bg-sunset",
    clipText: "text-twilight",
    segments: [
      { start: 0.8, end: 4.2, label: "Hook title" },
      { start: 18.2, end: 34.4, label: "Custom AE callouts" },
      { start: 36.2, end: 44.2, label: "Loop bridge" },
    ],
  },
  {
    key: "type",
    code: "V2",
    name: "TYPE",
    clip: "bg-twilight-ink",
    clipText: "text-twilight",
    segments: [
      { start: 0.2, end: 5.5, label: "Headline" },
      { start: 9.0, end: 16.5, label: "Key words" },
      { start: 20.5, end: 32.0, label: "Labels" },
    ],
  },
  {
    key: "video",
    code: "V1",
    name: "CUT",
    clip: "bg-[#5b4aa8]",
    clipText: "text-twilight-ink",
    segments: [
      { start: 0, end: 4.1, label: "Punch-in" },
      { start: 4.4, end: 11.2, label: "Tight cut" },
      { start: 11.5, end: 17.8, label: "B-roll" },
      { start: 18.1, end: 34.8, label: "Story" },
      { start: 35.1, end: 45.0, label: "Graded close" },
    ],
  },
  { key: "audio", code: "A1", name: "MIX", clip: "", clipText: "", segments: [] },
];

const WAVEFORM = [
  38, 86, 62, 48, 72, 92, 54, 42, 68, 80, 50, 36, 74, 88, 60, 44,
  70, 95, 64, 52, 78, 84, 46, 58, 82, 90, 66, 48, 72, 60, 86, 94,
  56, 40, 74, 82, 62, 50, 78, 88, 68, 54, 80, 72, 48, 64, 90, 58,
];

function timecode(seconds: number) {
  const c = Math.max(0, Math.min(TOTAL_SECONDS, seconds));
  const whole = Math.floor(c);
  const frames = Math.floor((c - whole) * 24);
  return `00:00:${String(whole).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

export function RetentionMonitor({ onStartProject }: { onStartProject?: () => void } = {}) {
  const [currentTime, setCurrentTime] = useState(1.6);
  const [isPlaying, setIsPlaying] = useState(true);
  const [mode, setMode] = useState<"edited" | "raw">("edited");
  const [dragging, setDragging] = useState(false);
  const rulerRef = useRef<HTMLDivElement>(null);

  const beat = useMemo(
    () => BEATS.find((b) => currentTime >= b.startSec && currentTime < b.endSec) ?? BEATS[BEATS.length - 1],
    [currentTime],
  );

  useEffect(() => {
    if (!isPlaying || dragging) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt * 2.6;
        return next >= TOTAL_SECONDS ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, dragging]);

  const seek = (clientX: number) => {
    const el = rulerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setCurrentTime(Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * TOTAL_SECONDS);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => seek(e.clientX);
    const onUp = () => setDragging(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging]);

  const pct = (currentTime / TOTAL_SECONDS) * 100;
  const jump = (sec: number) => {
    setCurrentTime(sec);
    setIsPlaying(false);
  };

  return (
    <div
      className="overflow-hidden rounded-[22px] border border-white/12 bg-twilight-card text-twilight-ink twilight-shadow"
      aria-label="Interactive editing timeline"
    >
      {/* Transport bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-twilight px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause timeline" : "Play timeline"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sunset text-twilight transition-transform hover:scale-105 cursor-pointer"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setCurrentTime(0);
              setIsPlaying(true);
            }}
            aria-label="Restart from the beginning"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-twilight-muted transition-colors hover:border-white/40 hover:text-twilight-ink cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <div className="min-w-0 pl-0.5 sm:pl-1">
            <div className="whitespace-nowrap font-mono-spec text-[13px] font-medium sm:text-base">
              {timecode(currentTime)}
              <span className="ml-1.5 text-[11px] text-twilight-muted sm:ml-2 sm:text-xs">/ 00:00:45:00</span>
            </div>
            <div className="text-[11px] text-twilight-muted">Drag the playhead or click any clip</div>
          </div>
        </div>

        <div role="group" aria-label="Compare edited cut with raw footage" className="inline-flex rounded-full border border-white/15 bg-twilight-card p-1">
          {(["edited", "raw"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                mode === m ? "bg-twilight-ink text-twilight" : "text-twilight-muted hover:text-twilight-ink"
              }`}
            >
              {m === "edited" ? "Edited" : "Raw"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12">
        {/* Program monitor */}
        <div className="flex min-w-0 flex-col justify-between border-b border-white/10 bg-[#100e22] p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium">{mode === "edited" ? "Program monitor" : "Raw camera clip"}</span>
            <span className="font-mono-spec text-[11px] text-sunset">{mode === "edited" ? beat.badge : "No cuts · flat"}</span>
          </div>

          <div className="relative my-5 aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/12 bg-twilight">
            <div className="pointer-events-none absolute inset-3 z-20">
              <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-white/25" />
              <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-white/25" />
              <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-white/25" />
              <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-white/25" />
            </div>

            {mode === "raw" ? (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                <div className="h-14 w-14 rounded-full border border-white/15 bg-white/[0.04]" />
                <div className="mt-4 h-2.5 w-36 rounded bg-white/10" />
                <div className="mt-2 h-2 w-24 rounded bg-white/[0.06]" />
                <p className="mt-5 text-xs text-twilight-muted">Static frame. Nothing guiding the eye.</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={beat.id}
                  initial={{ opacity: 0.3, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2, scale: 1.02 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex h-full flex-col justify-between p-5"
                  style={{
                    background:
                      beat.id === "hook"
                        ? "radial-gradient(circle at 80% 20%, rgba(255,147,59,0.32), #141229 65%)"
                        : beat.id === "pacing"
                          ? "linear-gradient(135deg, #241f4d 0%, #141229 100%)"
                          : beat.id === "motion"
                            ? "radial-gradient(circle at 20% 80%, rgba(91,74,168,0.55), #141229 65%)"
                            : "linear-gradient(135deg, #2a1f3d 0%, #141229 100%)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-sunset px-2.5 py-0.5 font-mono-spec text-[10px] font-semibold text-twilight">
                      {beat.window}
                    </span>
                    <span className="font-mono-spec text-[10px] text-twilight-muted">24 fps</span>
                  </div>

                  {beat.id === "hook" && (
                    <div className="my-auto">
                      <motion.div
                        initial={{ y: 14 }}
                        animate={{ y: 0 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="font-display text-3xl leading-[1.02] sm:text-4xl"
                      >
                        Stop the scroll
                        <span className="block italic text-sunset">in half a second.</span>
                      </motion.div>
                    </div>
                  )}

                  {beat.id === "pacing" && (
                    <div className="my-auto grid grid-cols-3 gap-2">
                      {["Wide", "Punch-in", "B-roll"].map((f, i) => (
                        <motion.div
                          key={f}
                          initial={{ y: 10 }}
                          animate={{ y: 0 }}
                          transition={{ delay: i * 0.08, duration: 0.25 }}
                          className={`rounded-lg border px-2 py-3.5 text-center text-xs font-semibold ${
                            i === 1 ? "border-sunset bg-sunset/15 text-twilight-ink" : "border-white/15 bg-white/[0.04] text-twilight-muted"
                          }`}
                        >
                          {f}
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {beat.id === "motion" && (
                    <div className="my-auto rounded-lg border border-white/15 bg-twilight/70 p-3.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold">Custom callout</span>
                        <span className="font-mono-spec text-sunset">eased</span>
                      </div>
                      <div className="mt-2.5 flex h-10 items-end gap-1.5">
                        {[35, 52, 48, 76, 68, 92, 86, 100].map((h, i) => (
                          <motion.span
                            key={i}
                            initial={{ scaleY: 0.15 }}
                            animate={{ scaleY: 1 }}
                            transition={{ delay: i * 0.04, duration: 0.25 }}
                            style={{ height: `${h}%`, transformOrigin: "bottom" }}
                            className={`flex-1 rounded-t-sm ${i >= 6 ? "bg-sunset" : "bg-twilight-muted/40"}`}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {beat.id === "finish" && (
                    <div className="my-auto space-y-2.5">
                      <div className="flex items-center justify-between rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs">
                        <span className="text-twilight-muted">Colour</span>
                        <span className="font-semibold">Graded in Resolve</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-sunset/45 bg-sunset/12 px-3 py-2 text-xs">
                        <span className="font-semibold">Last line loops to the first</span>
                        <span className="font-mono-spec text-sunset">loop</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
                    <span className="text-twilight-muted">{beat.cue}</span>
                    <span className="font-mono-spec">{Math.round(pct)}%</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {beat.tools.map((t) => (
                <span key={t} className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-twilight-muted">
                  {t}
                </span>
              ))}
            </div>
            {onStartProject && (
              <button
                type="button"
                onClick={onStartProject}
                className="group inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold underline decoration-white/30 underline-offset-4 transition-colors hover:text-sunset hover:decoration-sunset cursor-pointer"
              >
                Book an edit like this
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </div>

        {/* Timeline + inspector */}
        <div className="flex min-w-0 flex-col lg:col-span-7">
          <div role="group" aria-label="Jump to stage" className="grid grid-cols-2 border-b border-white/10 sm:grid-cols-4">
            {BEATS.map((b) => {
              const selected = b.id === beat.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => jump(b.startSec + 0.6)}
                  className={`min-h-[56px] border-b border-r border-white/10 px-4 py-2.5 text-left transition-colors last:border-r-0 sm:border-b-0 cursor-pointer ${
                    selected ? "bg-sunset/12 text-twilight-ink" : "text-twilight-muted hover:bg-white/[0.04] hover:text-twilight-ink"
                  }`}
                >
                  <div className="font-mono-spec text-[10px] text-twilight-muted">{b.window}</div>
                  <div className="mt-0.5 flex items-center gap-2 text-sm font-semibold">
                    {selected && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sunset" />}
                    {b.label}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Multi-track timeline */}
          <div className="border-b border-white/10 bg-[#100e22] px-4 py-5 sm:px-6">
            <div className="mb-2 flex items-center justify-between text-[11px] text-twilight-muted sm:hidden">
              <span>Tracks</span>
              <span>Swipe timeline ↔</span>
            </div>
            <div className="overflow-x-auto pb-1 sm:overflow-visible sm:pb-0">
              <div className="min-w-[640px] sm:min-w-0">
                <div className="mb-3 flex items-center gap-3">
                  <div className="w-16 shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-twilight-muted">Time</div>
                  <div
                    ref={rulerRef}
                    role="slider"
                    tabIndex={0}
                    aria-label="Scrub timeline"
                    aria-valuemin={0}
                    aria-valuemax={TOTAL_SECONDS}
                    aria-valuenow={Math.round(currentTime)}
                    onPointerDown={(e) => {
                      setDragging(true);
                      setIsPlaying(false);
                      seek(e.clientX);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight") jump(Math.min(TOTAL_SECONDS, currentTime + 2));
                      else if (e.key === "ArrowLeft") jump(Math.max(0, currentTime - 2));
                      else if (e.key === " ") {
                        e.preventDefault();
                        setIsPlaying((p) => !p);
                      }
                    }}
                    className="relative flex h-7 flex-1 cursor-ew-resize touch-none select-none items-center justify-between rounded-md bg-white/[0.05] px-2 font-mono-spec text-[10px] text-twilight-muted"
                  >
                    <span>00:00</span>
                    <span>00:15</span>
                    <span>00:30</span>
                    <span>00:45</span>
                    <div style={{ left: `${pct}%` }} className="pointer-events-none absolute inset-y-0 w-[2px] bg-sunset">
                      <span className="absolute -left-[5px] -top-1 h-3 w-3 rounded-full bg-sunset ring-2 ring-[#100e22]" />
                    </div>
                  </div>
                </div>

                <div className="relative space-y-2.5">
                  <div className="pointer-events-none absolute inset-y-0 left-[76px] right-0 z-10">
                    <div style={{ left: `${pct}%` }} className="absolute bottom-[-4px] top-[-10px] w-[2px] bg-sunset" />
                  </div>

                  {LANES.map((lane) => {
                    const active = beat.activeTracks.includes(lane.key);
                    return (
                      <div key={lane.key} className="flex items-center gap-3">
                        <div className="flex w-16 shrink-0 items-center gap-1.5 text-[10px]">
                          <span className={`font-mono-spec ${active ? "font-semibold text-twilight-ink" : "text-twilight-muted"}`}>{lane.code}</span>
                          <span className={active ? "text-twilight-ink" : "text-twilight-muted"}>{lane.name}</span>
                        </div>
                        <div className="relative h-8 flex-1 overflow-hidden rounded-md border border-white/[0.08] bg-white/[0.03]">
                          {lane.key === "audio" ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                const r = e.currentTarget.getBoundingClientRect();
                                jump(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * TOTAL_SECONDS);
                              }}
                              aria-label="Scrub audio track"
                              className="flex h-full w-full items-center gap-[2px] px-1.5 cursor-pointer"
                            >
                              {WAVEFORM.map((h, i) => (
                                <span
                                  key={i}
                                  style={{ height: `${Math.max(18, h * 0.72)}%` }}
                                  className={`flex-1 rounded-full transition-colors ${(i / WAVEFORM.length) * 100 <= pct ? "bg-sunset/85" : "bg-white/20"}`}
                                />
                              ))}
                            </button>
                          ) : (
                            lane.segments.map((seg, i) => {
                              const on = currentTime >= seg.start && currentTime <= seg.end;
                              return (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => jump(seg.start + 0.5)}
                                  style={{
                                    left: `${(seg.start / TOTAL_SECONDS) * 100}%`,
                                    width: `${((seg.end - seg.start) / TOTAL_SECONDS) * 100}%`,
                                  }}
                                  className={`absolute bottom-1 top-1 flex items-center overflow-hidden rounded px-2 text-left text-[10px] font-semibold transition-opacity cursor-pointer ${lane.clip} ${lane.clipText} ${
                                    on ? "opacity-100" : "opacity-35 hover:opacity-75"
                                  }`}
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
            </div>
          </div>

          {/* Written tips for the active stage */}
          <div className="flex-1 p-5 sm:p-6">
            <h3 className="font-display text-2xl leading-tight sm:text-[1.75rem]">{beat.headline}</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-twilight/60 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-twilight-muted">Why people drop off</div>
                <p className="mt-2 text-sm leading-relaxed text-twilight-muted">{beat.problem}</p>
              </div>
              <div className="rounded-xl border border-sunset/35 bg-sunset/10 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sunset">What I change</div>
                <p className="mt-2 text-sm leading-relaxed text-twilight-ink">{beat.fix}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
