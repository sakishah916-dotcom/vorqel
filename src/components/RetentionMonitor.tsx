import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play } from "lucide-react";

const TOTAL_SECONDS = 45;

type BeatId = "hook" | "pacing" | "motion" | "finish";

type Beat = {
  id: BeatId;
  label: string;
  window: string;
  startSec: number;
  endSec: number;
  summary: string;
  stageTitle: string;
  stageTag: string;
};

const BEATS: Beat[] = [
  {
    id: "hook",
    label: "Hook",
    window: "0:00",
    startSec: 0,
    endSec: 5,
    stageTitle: "Open straight on the sharpest moment.",
    stageTag: "0:00 – 0:03",
    summary: "No dead air, no slow intro—viewers immediately know why to keep watching.",
  },
  {
    id: "pacing",
    label: "Pacing",
    window: "0:05",
    startSec: 5,
    endSec: 19,
    stageTitle: "Tight rhythm, zero filler.",
    stageTag: "0:03 – 0:18",
    summary: "Clean breath trims and gentle framing shifts keep the story moving naturally.",
  },
  {
    id: "motion",
    label: "Motion",
    window: "0:19",
    startSec: 19,
    endSec: 35,
    stageTitle: "Custom visuals that explain the point.",
    stageTag: "0:18 – 0:35",
    summary: "Purpose-built After Effects graphics make ideas easy to follow on a phone screen.",
  },
  {
    id: "finish",
    label: "Finish",
    window: "0:35",
    startSec: 35,
    endSec: 45,
    stageTitle: "Balanced audio, clean color, smooth close.",
    stageTag: "0:35 – 0:45",
    summary: "Graded in DaVinci Resolve with crisp sound so the ending feels effortless.",
  },
];

const WAVEFORM = [
  36, 78, 56, 44, 68, 92, 52, 40, 66, 82, 48, 34, 72, 86, 58, 42,
  68, 94, 60, 48, 76, 82, 44, 56, 80, 90, 64, 46, 70, 58, 86, 92,
  54, 38, 72, 80, 60, 48, 76, 88, 66, 52, 78, 70, 46, 62, 88, 54,
];

function formatShortTime(seconds: number) {
  const s = Math.max(0, Math.min(TOTAL_SECONDS, Math.floor(seconds)));
  return `00:${String(s).padStart(2, "0")}`;
}

export function RetentionMonitor() {
  const [currentTime, setCurrentTime] = useState(1.5);
  const [isPlaying, setIsPlaying] = useState(true);
  const [mode, setMode] = useState<"edited" | "raw">("edited");
  const [dragging, setDragging] = useState(false);
  const scrubRef = useRef<HTMLDivElement>(null);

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
        const next = prev + dt * 2.4;
        return next >= TOTAL_SECONDS ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, dragging]);

  const seekFromClientX = (clientX: number) => {
    const el = scrubRef.current;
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

  const pct = (currentTime / TOTAL_SECONDS) * 100;

  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/12 bg-twilight-card text-twilight-ink twilight-shadow"
      aria-label="Interactive timeline preview"
    >
      {/* Simple Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4 sm:px-8">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause preview" : "Play preview"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sunset text-twilight transition-transform hover:scale-105 cursor-pointer"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />}
          </button>
          <span className="font-mono-spec text-sm font-medium text-twilight-ink">
            {formatShortTime(currentTime)}
            <span className="ml-1.5 text-twilight-muted">/ 00:45</span>
          </span>
        </div>

        {/* Clean 2-Option Mode Switch */}
        <div
          role="group"
          aria-label="Compare edited cut vs raw footage"
          className="inline-flex rounded-full border border-white/15 bg-twilight p-1"
        >
          <button
            type="button"
            aria-pressed={mode === "edited"}
            onClick={() => setMode("edited")}
            className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "edited"
                ? "bg-twilight-ink text-twilight"
                : "text-twilight-muted hover:text-twilight-ink"
            }`}
          >
            Edited
          </button>
          <button
            type="button"
            aria-pressed={mode === "raw"}
            onClick={() => setMode("raw")}
            className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "raw"
                ? "bg-twilight-ink text-twilight"
                : "text-twilight-muted hover:text-twilight-ink"
            }`}
          >
            Raw
          </button>
        </div>
      </div>

      {/* Spacious Preview Stage */}
      <div className="px-6 py-10 sm:px-10 sm:py-12">
        <div className="relative mx-auto flex min-h-[210px] max-w-3xl flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-twilight p-6 sm:min-h-[230px] sm:p-8">
          {mode === "raw" ? (
            <div className="my-auto text-center py-6">
              <p className="font-display text-2xl font-bold text-twilight-muted sm:text-3xl">
                Unedited raw camera clip.
              </p>
              <p className="mt-2.5 text-sm text-twilight-muted">
                Flat pacing, long pauses, and nothing guiding the viewer&apos;s eye.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBeat.id}
                initial={{ opacity: 0.25, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0.2, y: -8 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                className="my-auto flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="max-w-lg">
                  <span className="font-mono-spec text-xs font-medium text-sunset">
                    {currentBeat.stageTag}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight text-twilight-ink sm:text-3xl">
                    {currentBeat.stageTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-twilight-muted sm:text-base">
                    {currentBeat.summary}
                  </p>
                </div>

                {/* Clean Minimal Visual Cue on the Right */}
                <div className="shrink-0 sm:w-44">
                  {currentBeat.id === "hook" && (
                    <div className="rounded-lg border border-sunset/40 bg-sunset/10 p-4 text-center">
                      <div className="font-mono-spec text-xs text-sunset">0.5s</div>
                      <div className="mt-1 font-display text-sm font-bold text-twilight-ink">
                        Visual Anchor
                      </div>
                    </div>
                  )}
                  {currentBeat.id === "pacing" && (
                    <div className="flex items-center justify-center gap-2">
                      {["Cut", "Punch", "B-Roll"].map((step, i) => (
                        <span
                          key={step}
                          className={`rounded-md border px-2.5 py-2 text-xs font-semibold ${
                            i === 1
                              ? "border-sunset bg-sunset/15 text-sunset"
                              : "border-white/15 bg-white/[0.04] text-twilight-muted"
                          }`}
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                  )}
                  {currentBeat.id === "motion" && (
                    <div className="flex h-16 items-end gap-1.5 rounded-lg border border-white/12 bg-white/[0.03] p-3">
                      {[35, 55, 45, 78, 65, 95].map((h, i) => (
                        <motion.span
                          key={i}
                          initial={{ scaleY: 0.2 }}
                          animate={{ scaleY: 1 }}
                          transition={{ delay: i * 0.05, duration: 0.25 }}
                          style={{ height: `${h}%`, transformOrigin: "bottom" }}
                          className={`flex-1 rounded-t-xs ${
                            i >= 4 ? "bg-sunset" : "bg-twilight-muted/45"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                  {currentBeat.id === "finish" && (
                    <div className="rounded-lg border border-white/15 bg-white/[0.04] p-4 text-center">
                      <div className="font-mono-spec text-xs text-sunset">48–72h</div>
                      <div className="mt-1 font-display text-sm font-bold text-twilight-ink">
                        Ready to Post
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Clean Draggable Timeline Scrubber + 4 Stage Pills */}
        <div className="mx-auto mt-8 max-w-3xl">
          <div
            ref={scrubRef}
            role="slider"
            tabIndex={0}
            aria-label="Drag timeline playhead"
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
            className="relative flex h-12 cursor-ew-resize select-none items-center gap-[3px] rounded-xl border border-white/12 bg-twilight px-3 touch-none"
          >
            {WAVEFORM.map((h, i) => {
              const barPct = (i / WAVEFORM.length) * 100;
              const passed = barPct <= pct;
              return (
                <span
                  key={i}
                  style={{ height: `${Math.max(20, h * 0.65)}%` }}
                  className={`flex-1 rounded-full transition-colors ${
                    passed ? "bg-sunset" : "bg-white/18"
                  }`}
                />
              );
            })}

            {/* Playhead Handle */}
            <div
              style={{ left: `${pct}%` }}
              className="pointer-events-none absolute top-[-4px] bottom-[-4px] w-[2px] bg-twilight-ink"
            >
              <span className="absolute -left-[5px] -top-1 h-3 w-3 rounded-full bg-sunset ring-2 ring-twilight" />
            </div>
          </div>

          <div
            role="group"
            aria-label="Jump to timeline stage"
            className="mt-4 grid grid-cols-4 gap-2"
          >
            {BEATS.map((beat) => {
              const active = beat.id === currentBeat.id;
              return (
                <button
                  key={beat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCurrentTime(beat.startSec + 0.6);
                    setIsPlaying(false);
                  }}
                  className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                    active
                      ? "border-sunset bg-sunset/15 text-twilight-ink"
                      : "border-white/10 bg-transparent text-twilight-muted hover:border-white/25 hover:text-twilight-ink"
                  }`}
                >
                  {beat.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
