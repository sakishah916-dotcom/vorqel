import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Instagram, Pause, Play, Volume2, VolumeX, X } from "lucide-react";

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

type FormatFilter = "all" | "horizontal" | "vertical";

export function PortfolioMedia({
  previewPasscode,
  onRequestSimilar,
  onSlotsLoaded,
  externalActiveSlot,
  onClearExternalSlot,
}: {
  previewPasscode?: string;
  onRequestSimilar?: (slot: PortfolioSlot) => void;
  onSlotsLoaded?: (slots: PortfolioSlot[]) => void;
  externalActiveSlot?: PortfolioSlot | null;
  onClearExternalSlot?: () => void;
} = {}) {
  const [slots, setSlots] = useState<PortfolioSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<FormatFilter>("all");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeSlot, setActiveSlot] = useState<PortfolioSlot | null>(null);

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
      const loaded: PortfolioSlot[] = Array.isArray(json.slots) ? json.slots : [];
      setSlots(loaded);
      onSlotsLoaded?.(loaded);
    } catch (err) {
      console.error("Failed to load portfolio slots", err);
      setLoadError(true);
      setSlots([]);
    } finally {
      setLoading(false);
    }
  }, [previewPasscode, onSlotsLoaded]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const modalSlot = externalActiveSlot ?? activeSlot;
  const closeModal = () => {
    setActiveSlot(null);
    onClearExternalSlot?.();
  };

  const counts = useMemo(() => {
    const horizontal = slots.filter((s) => s.orientation === "horizontal").length;
    const vertical = slots.filter((s) => s.orientation === "vertical").length;
    return { all: slots.length, horizontal, vertical };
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
          {[0, 1].map((i) => (
            <div
              key={`h-${i}`}
              className="sm:col-span-3 overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="aspect-video animate-pulse bg-white/[0.05]" />
              <div className="space-y-2.5 p-5">
                <div className="h-4 w-1/2 rounded animate-pulse bg-white/10" />
                <div className="h-3 w-3/4 rounded animate-pulse bg-white/[0.06]" />
              </div>
            </div>
          ))}
        </div>
      ) : slots.length === 0 ? (
        <div className="mt-10 rounded-xl border border-border-strong bg-card p-8 sm:p-10">
          <div className="max-w-xl">
            <h3 className="font-display text-2xl font-bold tracking-tight text-foreground">
              {loadError
                ? "Unable to load embedded videos right now."
                : "New portfolio edits are being published."}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Watch recent cuts directly on Instagram @vorqel or send your project brief below.
            </p>
            <div className="mt-6">
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <Instagram className="h-4 w-4" />
                Watch Reels on @vorqel
              </a>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            {hasBothFormats ? (
              <div
                role="group"
                aria-label="Filter projects by aspect ratio"
                className="flex flex-wrap gap-2"
              >
                {(
                  [
                    { id: "all", label: "All Edits", count: counts.all },
                    { id: "horizontal", label: "Widescreen 16:9", count: counts.horizontal },
                    { id: "vertical", label: "Vertical 9:16", count: counts.vertical },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(tab.id)}
                      className={`relative inline-flex min-h-[42px] items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-border-strong bg-card text-muted-foreground hover:border-foreground hover:text-foreground"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="font-mono-spec opacity-75">{tab.count}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div />
            )}

            <span className="text-xs text-muted-foreground">
              Hover any frame to preview · Click to watch full-screen with audio
            </span>
          </div>

          <motion.div
            layout
            className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-6 items-start"
          >
            {visibleSlots.map((slot, index) => {
              const isDimmed = hoveredId !== null && hoveredId !== slot.id;
              return (
                <motion.div
                  key={slot.id}
                  layout
                  initial={{ y: 16 }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.05, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={
                    slot.orientation === "vertical" ? "sm:col-span-2" : "sm:col-span-3"
                  }
                >
                  <VideoCard
                    slot={slot}
                    reelIndex={index + 1}
                    dimmed={isDimmed}
                    onHoverChange={(hovering) =>
                      setHoveredId(hovering ? slot.id : (prev) => (prev === slot.id ? null : prev))
                    }
                    onOpen={() => setActiveSlot(slot)}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        </>
      )}

      <VideoPlayerModal
        slot={modalSlot}
        onClose={closeModal}
        onRequestSimilar={
          onRequestSimilar
            ? (slot) => {
                closeModal();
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
  dimmed,
  onHoverChange,
  onOpen,
}: {
  slot: PortfolioSlot;
  reelIndex: number;
  dimmed: boolean;
  onHoverChange: (hovering: boolean) => void;
  onOpen: () => void;
}) {
  const aspect = slot.orientation === "vertical" ? "aspect-[9/16]" : "aspect-video";
  const ratioLabel = slot.orientation === "vertical" ? "9:16" : "16:9";
  const reelCode = `REEL ${String(reelIndex).padStart(2, "0")}`;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovering, setHovering] = useState(false);

  const seekPosterFrame = () => {
    const v = videoRef.current;
    if (!v || hovering || !Number.isFinite(v.duration) || v.duration <= 0) return;
    try {
      v.currentTime = Math.min(2.2, v.duration * 0.3);
    } catch {
      // Ignore seek restrictions
    }
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (hovering && slot.video_url) {
      v.currentTime = 0;
      v.play().catch(() => {});
    } else {
      v.pause();
      if (v.readyState >= 1 && Number.isFinite(v.duration) && v.duration > 0) {
        try {
          v.currentTime = Math.min(2.2, v.duration * 0.3);
        } catch {
          // ignore
        }
      }
    }
  }, [hovering, slot.video_url]);

  return (
    <article
      onMouseEnter={() => {
        setHovering(true);
        onHoverChange(true);
      }}
      onMouseLeave={() => {
        setHovering(false);
        onHoverChange(false);
      }}
      className={`group overflow-hidden rounded-xl border bg-card transition-all duration-300 ${
        hovering
          ? "border-signal-bright -translate-y-1 cinema-depth opacity-100"
          : dimmed
            ? "border-border opacity-55"
            : "border-border-strong opacity-100"
      }`}
    >
      {/* Top Cinema Frame Metadata Bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5 text-[11px] text-muted-foreground">
        <span className="font-mono-spec font-medium text-foreground">{reelCode}</span>
        <div className="flex items-center gap-2">
          {slot.tag && <span className="font-medium">{slot.tag}</span>}
          <span className="opacity-40">·</span>
          <span className="font-mono-spec">{ratioLabel}</span>
        </div>
      </div>

      {/* Video Stage */}
      <button
        type="button"
        onClick={() => slot.video_url && onOpen()}
        disabled={!slot.video_url}
        aria-label={`Play ${slot.title} with audio`}
        className={`relative block w-full ${aspect} overflow-hidden bg-[#050608] text-left ${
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
            src={`${slot.video_url}#t=2.2`}
            muted
            playsInline
            loop
            preload="metadata"
            onLoadedMetadata={seekPosterFrame}
            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
              hovering ? "scale-[1.03]" : "scale-100"
            }`}
          />
        ) : !slot.thumbnail_url ? (
          <div className="absolute inset-0 flex items-center justify-center font-mono-spec text-xs text-muted-foreground">
            MEDIA PENDING
          </div>
        ) : null}

        {/* Subtle bottom vignette for focal depth */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Focal Play Button */}
        {slot.video_url && (
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
              hovering ? "opacity-0" : "opacity-100"
            }`}
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/35 bg-black/60 text-white backdrop-blur-xs transition-transform duration-300 group-hover:scale-110">
              <Play className="h-6 w-6 translate-x-0.5" fill="currentColor" />
            </span>
          </div>
        )}

        {/* Active Hover Sound Prompt */}
        {slot.video_url && hovering && (
          <div className="pointer-events-none absolute bottom-3 right-3 rounded bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white">
            Click for sound
          </div>
        )}
      </button>

      {/* Card Footer */}
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold leading-snug text-foreground sm:text-xl">
            {slot.title.trim()}
          </h3>
          {slot.video_url && (
            <button
              type="button"
              onClick={onOpen}
              className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-signal-bright hover:underline cursor-pointer"
            >
              Watch
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {slot.description && (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {slot.description}
          </p>
        )}

        {slot.tools_used && slot.tools_used.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-border pt-3">
            {slot.tools_used.map((tool) => (
              <span
                key={tool}
                className="rounded bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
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

export function VideoPlayerModal({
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
          className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-black/92 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`relative my-auto w-full rounded-xl border border-border-strong bg-card p-4 sm:p-6 text-foreground cinema-depth ${
              slot.orientation === "vertical" ? "max-w-[490px]" : "max-w-4xl"
            }`}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {slot.tag && <span className="font-semibold text-foreground">{slot.tag}</span>}
                <span className="opacity-40">·</span>
                <span className="font-mono-spec">
                  {slot.orientation === "vertical" ? "9:16" : "16:9"}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close video player"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-background text-muted-foreground transition-colors hover:border-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className={`relative overflow-hidden rounded-lg border border-border bg-black ${
                slot.orientation === "vertical"
                  ? "mx-auto aspect-[9/16] max-h-[64vh]"
                  : "aspect-video"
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
                <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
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
                  {slot.title.trim()}
                </h3>
                {slot.description && (
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                    {slot.description}
                  </p>
                )}
                {slot.tools_used && slot.tools_used.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {slot.tools_used.map((tool) => (
                      <span
                        key={tool}
                        className="rounded border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground"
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
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-background text-foreground hover:border-foreground cursor-pointer"
                    >
                      {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? "Unmute video" : "Mute video"}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-background text-foreground hover:border-foreground cursor-pointer"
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
                    Book a similar edit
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
