import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

type Beat = {
  id: string;
  label: string;
  window: string;
  timecode: string;
  playheadPct: number;
  rawProblem: string;
  vorqelFix: string;
  tools: string;
  activeTracks: ("video" | "motion" | "type" | "audio")[];
};

const BEATS: Beat[] = [
  {
    id: "hook",
    label: "Hook",
    window: "0:00–0:03",
    timecode: "00:00:01:18",
    playheadPct: 8,
    rawProblem: "Dead breath, slow intro, and a static frame give viewers an immediate excuse to swipe.",
    vorqelFix:
      "Cut directly onto the sharpest claim, pair a visual anchor within frame 12, and land a clean audio transient before the thumb moves.",
    tools: "DaVinci Resolve · After Effects",
    activeTracks: ["video", "type", "audio"],
  },
  {
    id: "pacing",
    label: "Pacing",
    window: "0:03–0:18",
    timecode: "00:00:11:04",
    playheadPct: 33,
    rawProblem: "Flat talking-head stretches kill retention even when the script itself is strong.",
    vorqelFix:
      "Tighten sentence cadence, trim filler pauses on the beat, and shift framing or visual density every 2.5–4 seconds without chaotic over-editing.",
    tools: "DaVinci Resolve",
    activeTracks: ["video", "audio"],
  },
  {
    id: "motion",
    label: "Motion",
    window: "0:18–0:35",
    timecode: "00:00:26:09",
    playheadPct: 62,
    rawProblem: "Stock template overlays and bouncy preset captions make founder and brand clips look cheap.",
    vorqelFix:
      "Build custom UI callouts, vector diagrams, and eased kinetic graphics from scratch so complex ideas read effortlessly on a phone screen.",
    tools: "After Effects · Illustrator · Photoshop",
    activeTracks: ["motion", "type"],
  },
  {
    id: "payoff",
    label: "Payoff",
    window: "0:35–0:45",
    timecode: "00:00:41:22",
    playheadPct: 88,
    rawProblem: "Abrupt sign-offs trigger drop-off right before the call-to-action or profile visit.",
    vorqelFix:
      "Deliver the visual payoff cleanly, balance dialogue and room tone, grade for mobile screens, and loop the closing line seamlessly back into frame one.",
    tools: "DaVinci Resolve · After Effects",
    activeTracks: ["video", "motion", "audio"],
  },
];

const TRACK_LANES: {
  key: "video" | "motion" | "type" | "audio";
  code: string;
  shortName: string;
  name: string;
  accent: string;
  segments: { left: number; width: number; beatId: string }[];
}[] = [
  {
    key: "motion",
    code: "V3",
    shortName: "GFX",
    name: "Motion GFX",
    accent: "bg-[#3B6AF0]",
    segments: [
      { left: 4, width: 16, beatId: "hook" },
      { left: 48, width: 32, beatId: "motion" },
      { left: 82, width: 15, beatId: "payoff" },
    ],
  },
  {
    key: "type",
    code: "V2",
    shortName: "TYPE",
    name: "Key Typography",
    accent: "bg-[#E25335]",
    segments: [
      { left: 2, width: 22, beatId: "hook" },
      { left: 28, width: 16, beatId: "pacing" },
      { left: 52, width: 24, beatId: "motion" },
    ],
  },
  {
    key: "video",
    code: "V1",
    shortName: "CUT",
    name: "Primary Cut",
    accent: "bg-[#D9D6CC]",
    segments: [
      { left: 0, width: 23, beatId: "hook" },
      { left: 24, width: 26, beatId: "pacing" },
      { left: 51, width: 28, beatId: "motion" },
      { left: 80, width: 20, beatId: "payoff" },
    ],
  },
  {
    key: "audio",
    code: "A1",
    shortName: "MIX",
    name: "SFX & Mix",
    accent: "bg-[#7A8291]",
    segments: [
      { left: 0, width: 14, beatId: "hook" },
      { left: 16, width: 31, beatId: "pacing" },
      { left: 49, width: 29, beatId: "motion" },
      { left: 80, width: 20, beatId: "payoff" },
    ],
  },
];

export function RetentionMonitor({
  onRequestHookTest,
}: {
  onRequestHookTest: () => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = BEATS[activeIndex];

  return (
    <div
      className="flex h-full flex-col rounded-lg border border-black/15 bg-cinema text-cinema-foreground cinema-shadow overflow-hidden"
      aria-label="Interactive retention editing timeline breakdown"
    >
      {/* Monitor top bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2 w-2 rounded-full bg-[#E25335]"
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-cinema-muted">
            Edit breakdown · <span className="font-mono-spec">9:16</span>
          </span>
        </div>
        <span className="font-mono-spec text-xs font-medium text-cinema-foreground">
          {current.timecode}
        </span>
      </div>

      {/* Interactive Beat Selector Strip */}
      <div
        role="tablist"
        aria-label="Inspect timeline stages"
        className="grid grid-cols-4 border-b border-white/10 bg-[#15171B]"
      >
        {BEATS.map((beat, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={beat.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`beat-panel-${beat.id}`}
              id={`beat-tab-${beat.id}`}
              onClick={() => setActiveIndex(idx)}
              className={`min-h-[50px] px-2.5 py-2.5 text-left transition-colors border-r last:border-r-0 border-white/10 cursor-pointer ${
                selected
                  ? "bg-white/[0.09] text-cinema-foreground"
                  : "text-cinema-muted hover:bg-white/[0.04] hover:text-cinema-foreground"
              }`}
            >
              <div className="font-mono-spec text-[10px] text-cinema-muted">
                {beat.window}
              </div>
              <div className="mt-0.5 text-xs font-semibold sm:text-[13px]">
                {beat.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Multi-Track Scrubbable Timeline Visualization */}
      <div className="relative border-b border-white/10 bg-[#0D0E10] px-4 py-5 sm:px-5">
        {/* Time ruler aligned with track canvas */}
        <div className="mb-3 flex justify-between font-mono-spec text-[10px] text-cinema-muted pl-[76px]">
          <span>00:00</span>
          <span>00:15</span>
          <span>00:30</span>
          <span>00:45</span>
        </div>

        <div className="relative space-y-2">
          {/* Playhead line spanning the tracks area */}
          <div className="pointer-events-none absolute inset-y-0 left-[76px] right-0 z-10">
            <motion.div
              className="absolute top-[-6px] bottom-[-6px] w-[2px] bg-[#E25335]"
              animate={{ left: `${current.playheadPct}%` }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
            >
              <span className="absolute -left-[4px] -top-1 h-2.5 w-2.5 rounded-[2px] bg-[#E25335]" />
            </motion.div>
          </div>

          {TRACK_LANES.map((lane) => {
            const laneIsActive = current.activeTracks.includes(lane.key);
            return (
              <div key={lane.key} className="flex items-center gap-3">
                <div className="w-16 shrink-0 flex items-center gap-1.5 text-[10px]">
                  <span
                    className={`font-mono-spec ${
                      laneIsActive ? "text-cinema-foreground font-semibold" : "text-cinema-muted"
                    }`}
                  >
                    {lane.code}
                  </span>
                  <span
                    className={`text-[10px] font-medium ${
                      laneIsActive ? "text-cinema-foreground" : "text-cinema-muted"
                    }`}
                  >
                    {lane.shortName}
                  </span>
                </div>
                <div className="relative h-6 flex-1 rounded-[3px] bg-white/[0.04] border border-white/[0.06] overflow-hidden">
                  {lane.segments.map((seg, idx) => {
                    const segMatchesBeat = seg.beatId === current.id;
                    return (
                      <button
                        key={`${lane.key}-${idx}`}
                        type="button"
                        onClick={() => {
                          const targetIdx = BEATS.findIndex((b) => b.id === seg.beatId);
                          if (targetIdx >= 0) setActiveIndex(targetIdx);
                        }}
                        aria-label={`Inspect ${lane.name} during ${seg.beatId}`}
                        style={{ left: `${seg.left}%`, width: `${seg.width}%` }}
                        className={`absolute top-1 bottom-1 rounded-[2px] transition-opacity cursor-pointer ${lane.accent} ${
                          segMatchesBeat ? "opacity-100" : "opacity-30 hover:opacity-65"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Beat Details */}
      <div
        role="tabpanel"
        id={`beat-panel-${current.id}`}
        aria-labelledby={`beat-tab-${current.id}`}
        className="flex flex-1 flex-col justify-between gap-4 bg-cinema-surface p-4 sm:p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-cinema-muted">
              Why viewers swipe
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-cinema-muted">
              {current.rawProblem}
            </p>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8FB0FF]">
              How VORQEL cuts it
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-cinema-foreground">
              {current.vorqelFix}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
          <span className="text-xs text-cinema-muted">{current.tools}</span>
          <button
            type="button"
            onClick={onRequestHookTest}
            className="group inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-cinema-foreground underline decoration-white/35 hover:decoration-white transition-colors cursor-pointer"
          >
            Test this on your clip (free)
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
