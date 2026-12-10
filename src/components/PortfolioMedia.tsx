import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Instagram, Play, Pause, Volume2, VolumeX, X } from "lucide-react";

const INSTAGRAM = "https://www.instagram.com/vorqel/";

export type PortfolioSlot = {
  id: string;
  orientation: "vertical" | "horizontal";
  position: number;
  title: string;
  description: string;
  tag: string;
  tools_used: string[];
  video_url: string | null;
  thumbnail_url: string | null;
  featured: boolean;
  updated_at: string;
};

type FormatFilter = "all" | "vertical" | "horizontal";

export function PortfolioMedia({
  previewPasscode,
  surface = "studio",
  onRequestSimilar,
  onRequestHookTest,
}: {
  previewPasscode?: string;
  surface?: "cinema" | "studio";
  onRequestSimilar?: (slot: PortfolioSlot) => void;
  onRequestHookTest?: () => void;
} = {}) {
  const [slots, setSlots] = useState<PortfolioSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<FormatFilter>("all");
  const [activeSlot, setActiveSlot] = useState<PortfolioSlot | null>(null);

  const isCinema = surface === "cinema";

  const loadSlots = useCallback(async () => {
    try {
      setLoadError(false);
      const res = await fetch(
        previewPasscode ? "/api/public/portfolio-slots?preview=true" : "/api/public/portfolio-slots",
        {
          cache: "no-store",
          headers: previewPasscode ? { "x-admin-passcode": previewPasscode } : undefined,
        },
      );
      if (!res.ok) {
        setLoadError(true);
        setSlots([]);
        return;
      }
      const json = await res.json();
      setSlots(Array.isArray(json.slots) ? json.slots : []);
    } catch (err) {
      console.error("Failed to load portfolio slots", err);
      setLoadError(true);
      setSlots([]);
    } finally {
      setLoading(false);
    }
  }, [previewPasscode]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const counts = useMemo(() => {
    const vertical = slots.filter((s) => s.orientation === "vertical").length;
    const horizontal = slots.filter((s) => s.orientation === "horizontal").length;
    return { all: slots.length, vertical, horizontal };
  }, [slots]);

  const visibleSlots = useMemo(() => {
    if (filter === "all") return slots;
    return slots.filter((s) => s.orientation === filter);
  }, [slots, filter]);

  const hasBothFormats = counts.vertical > 0 && counts.horizontal > 0;

  return (
    <>
      {loading ? (
        <div
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-6"
          aria-label="Loading selected edits"
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`sm:col-span-2 overflow-hidden rounded-lg border ${
                isCinema ? "border-white/10 bg-cinema-surface" : "border-border bg-card"
              }`}
            >
              <div
                className={`aspect-[9/16] animate-pulse ${
                  isCinema ? "bg-white/[0.05]" : "bg-secondary"
                }`}
              />
              <div className="space-y-2.5 p-4">
                <div
                  className={`h-4 w-2/3 rounded animate-pulse ${
                    isCinema ? "bg-white/10" : "bg-secondary"
                  }`}
                />
                <div
                  className={`h-3 w-full rounded animate-pulse ${
                    isCinema ? "bg-white/[0.06]" : "bg-secondary"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      ) : slots.length === 0 ? (
        <div
          className={`mt-10 rounded-lg border p-7 sm:p-9 ${
            isCinema
              ? "border-white/14 bg-cinema-surface text-cinema-foreground"
              : "border-border bg-card text-foreground"
          }`}
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Watch recent cuts on @vorqel, or test my editing directly on your own footage.
              </h3>
              <p
                className={`mt-3 max-w-[54ch] text-sm leading-relaxed sm:text-base ${
                  isCinema ? "text-cinema-muted" : "text-muted-foreground"
                }`}
              >
                {loadError
                  ? "The embedded reel player could not load right now. Watch active Reels on Instagram, or send one raw clip below for a free 3-second hook test."
                  : "New edits are being added to this reel archive. Watch recent Reels on Instagram or send one raw clip for a free 3-second hook test."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {onRequestHookTest && (
                  <button
                    type="button"
                    onClick={onRequestHookTest}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow cursor-pointer"
                  >
                    Claim Free 3s Hook Test
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <a
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex min-h-[46px] items-center gap-2 rounded-md border px-5 py-2.5 text-sm font-medium transition-colors ${
                    isCinema
                      ? "border-white/20 bg-white/[0.04] text-cinema-foreground hover:border-white/40"
                      : "border-border-strong bg-card text-foreground hover:bg-secondary"
                  }`}
                >
                  <Instagram className="h-4 w-4" />
                  Watch Reels on @vorqel
                </a>
              </div>
            </div>

            <dl
              className={`lg:col-span-5 grid grid-cols-2 gap-4 border-t pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 ${
                isCinema ? "border-white/12" : "border-border"
              }`}
            >
              <div>
                <dt className="font-mono-spec text-sm font-semibold">9:16</dt>
                <dd className={`mt-1 text-xs leading-snug ${isCinema ? "text-cinema-muted" : "text-muted-foreground"}`}>
                  Reels, TikTok &amp; YouTube Shorts
                </dd>
              </div>
              <div>
                <dt className="font-mono-spec text-sm font-semibold">16:9</dt>
                <dd className={`mt-1 text-xs leading-snug ${isCinema ? "text-cinema-muted" : "text-muted-foreground"}`}>
                  YouTube edits &amp; brand motion
                </dd>
              </div>
              <div>
                <dt className="font-mono-spec text-sm font-semibold">48–72h</dt>
                <dd className={`mt-1 text-xs leading-snug ${isCinema ? "text-cinema-muted" : "text-muted-foreground"}`}>
                  Delivery window per cut
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold">Resolve + AE</dt>
                <dd className={`mt-1 text-xs leading-snug ${isCinema ? "text-cinema-muted" : "text-muted-foreground"}`}>
                  Custom motion, PS &amp; AI pipeline
                </dd>
              </div>
            </dl>
          </div>
        </div>
      ) : (
        <>
          {hasBothFormats ? (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div role="group" aria-label="Filter projects by aspect ratio" className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: "All cuts", count: counts.all },
                    { id: "vertical", label: "Vertical 9:16", count: counts.vertical },
                    { id: "horizontal", label: "Horizontal 16:9", count: counts.horizontal },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? isCinema
                            ? "border-cinema-foreground bg-cinema-foreground text-cinema"
                            : "border-foreground bg-foreground text-background"
                          : isCinema
                            ? "border-white/15 text-cinema-muted hover:border-white/35 hover:text-cinema-foreground"
                            : "border-border-strong text-muted-foreground hover:border-foreground hover:text-foreground"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="font-mono-spec opacity-75">{tab.count}</span>
                    </button>
                  );
                })}
              </div>
              <span
                className={`text-xs ${
                  isCinema ? "text-cinema-muted" : "text-muted-foreground"
                }`}
              >
                Hover to preview · Click any frame to watch with audio
              </span>
            </div>
          ) : (
            <p
              className={`mt-6 text-xs ${
                isCinema ? "text-cinema-muted" : "text-muted-foreground"
              }`}
            >
              Hover to preview · Click any frame to watch with audio
            </p>
          )}

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-6 items-start">
            {visibleSlots.map((slot, index) => (
              <div
                key={slot.id}
                className={slot.orientation === "vertical" ? "sm:col-span-2" : "sm:col-span-3"}
              >
                <VideoCard
                  slot={slot}
                  reelIndex={index + 1}
                  isCinema={isCinema}
                  onOpen={() => setActiveSlot(slot)}
                />
              </div>
            ))}
          </div>
        </>
      )}

      <VideoPlayerModal
        slot={activeSlot}
        onClose={() => setActiveSlot(null)}
        onRequestSimilar={
          onRequestSimilar
            ? (slot) => {
                setActiveSlot(null);
                onRequestSimilar(slot);
              }
            : undefined
        }
      />
    </>
  );
}

function VideoCard({
  slot,
  reelIndex,
  isCinema,
  onOpen,
}: {
  slot: PortfolioSlot;
  reelIndex: number;
  isCinema: boolean;
  onOpen: () => void;
}) {
  const aspect = slot.orientation === "vertical" ? "aspect-[9/16]" : "aspect-[16/9]";
  const ratioLabel = slot.orientation === "vertical" ? "9:16" : "16:9";
  const reelCode = `REEL ${String(reelIndex).padStart(2, "0")}`;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (hovering && slot.video_url) {
      v.currentTime = 0;
      v.play().catch(() => {});
    } else {
      v.pause();
      if (v.readyState > 0) v.currentTime = 0;
    }
  }, [hovering, slot.video_url]);

  const InteractiveTag = slot.video_url ? "button" : "div";

  return (
    <article
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className={`group overflow-hidden rounded-lg border transition-colors duration-200 ${
        isCinema
          ? "border-white/12 bg-cinema-surface hover:border-white/30"
          : "border-border bg-card hover:border-foreground"
      }`}
    >
      {/* Contact-sheet ticket header */}
      <div
        className={`flex items-center justify-between border-b px-3.5 py-2 font-mono-spec text-[11px] ${
          isCinema
            ? "border-white/10 text-cinema-muted"
            : "border-border text-muted-foreground"
        }`}
      >
        <span>{reelCode}</span>
        <div className="flex items-center gap-2">
          {slot.tag && <span className="uppercase">{slot.tag}</span>}
          <span className="opacity-50">·</span>
          <span>{ratioLabel}</span>
        </div>
      </div>

      {/* Media stage */}
      <InteractiveTag
        {...(slot.video_url
          ? {
              type: "button" as const,
              onClick: onOpen,
              "aria-label": `Play ${slot.title} with audio`,
            }
          : {})}
        className={`relative block w-full ${aspect} overflow-hidden bg-black text-left ${
          slot.video_url ? "cursor-pointer" : "cursor-default"
        }`}
      >
        {slot.thumbnail_url && (
          <img
            src={slot.thumbnail_url}
            alt={slot.title}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              hovering && slot.video_url ? "opacity-0" : "opacity-100"
            }`}
            loading="lazy"
          />
        )}
        {slot.video_url ? (
          <video
            ref={videoRef}
            src={slot.video_url}
            muted
            playsInline
            loop
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : !slot.thumbnail_url ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[#181A1F] font-mono-spec text-xs text-cinema-muted">
            MEDIA PENDING
          </div>
        ) : null}

        {slot.video_url && (
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity duration-200 ${
              hovering ? "opacity-0" : "opacity-100"
            }`}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-black/65 text-white transition-transform duration-200 group-hover:scale-105">
              <Play className="h-5 w-5 translate-x-0.5" fill="currentColor" />
            </span>
          </div>
        )}
      </InteractiveTag>

      {/* Contact-sheet metadata footer */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3
            className={`font-display text-lg font-bold leading-snug ${
              isCinema ? "text-cinema-foreground" : "text-foreground"
            }`}
          >
            {slot.title}
          </h3>
          {slot.video_url && (
            <button
              type="button"
              onClick={onOpen}
              className={`shrink-0 text-xs font-semibold underline decoration-current/35 hover:decoration-current cursor-pointer ${
                isCinema ? "text-[#8FB0FF]" : "text-primary"
              }`}
            >
              Watch
            </button>
          )}
        </div>
        {slot.description && (
          <p
            className={`mt-1.5 text-sm leading-relaxed ${
              isCinema ? "text-cinema-muted" : "text-muted-foreground"
            }`}
          >
            {slot.description}
          </p>
        )}
        {slot.tools_used && slot.tools_used.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5 pt-3 border-t border-current/10">
            {slot.tools_used.map((tool) => (
              <span
                key={tool}
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  isCinema
                    ? "bg-white/[0.06] text-cinema-muted"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {tool}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function VideoPlayerModal({
  slot,
  onClose,
  onRequestSimilar,
}: {
  slot: PortfolioSlot | null;
  onClose: () => void;
  onRequestSimilar?: (slot: PortfolioSlot) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!slot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [slot, onClose]);

  useEffect(() => {
    if (slot && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }, [slot]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <AnimatePresence>
      {slot && (
        <motion.div
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <div
            className="absolute inset-0 bg-black/90 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={`relative my-auto w-full rounded-lg border border-white/15 bg-cinema p-4 sm:p-6 text-cinema-foreground cinema-shadow ${
              slot.orientation === "vertical" ? "max-w-[500px]" : "max-w-4xl"
            }`}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="font-mono-spec text-xs text-cinema-muted">
                {slot.tag ? `${slot.tag.toUpperCase()} · ` : ""}
                {slot.orientation === "vertical" ? "9:16 VERTICAL" : "16:9 HORIZONTAL"}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close video player"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/[0.04] text-cinema-muted transition-colors hover:border-white/40 hover:text-cinema-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className={`relative overflow-hidden rounded border border-white/12 bg-black ${
                slot.orientation === "vertical" ? "aspect-[9/16] max-h-[62vh] mx-auto" : "aspect-video"
              }`}
            >
              {slot.video_url ? (
                <video
                  ref={videoRef}
                  src={slot.video_url}
                  controls
                  playsInline
                  muted={muted}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  className="absolute inset-0 h-full w-full object-contain"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-cinema-muted">
                  No video uploaded
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h3
                  id="video-modal-title"
                  className="font-display text-xl font-bold leading-snug sm:text-2xl"
                >
                  {slot.title}
                </h3>
                {slot.description && (
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-cinema-muted">
                    {slot.description}
                  </p>
                )}
                {slot.tools_used && slot.tools_used.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {slot.tools_used.map((tool) => (
                      <span
                        key={tool}
                        className="rounded border border-white/12 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-cinema-muted"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {slot.video_url && (
                  <>
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={playing ? "Pause video" : "Play video"}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/[0.05] text-cinema-foreground hover:border-white/35 cursor-pointer"
                    >
                      {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? "Unmute video" : "Mute video"}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/[0.05] text-cinema-foreground hover:border-white/35 cursor-pointer"
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                  </>
                )}
                {onRequestSimilar && (
                  <button
                    type="button"
                    onClick={() => onRequestSimilar(slot)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-glow cursor-pointer"
                  >
                    Want an edit like this?
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
