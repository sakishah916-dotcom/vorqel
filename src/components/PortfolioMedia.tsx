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
          className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-6 lg:gap-10"
          aria-label="Loading selected edits"
        >
          {[0, 1].map((i) => (
            <div key={`h-${i}`} className="sm:col-span-3 space-y-4">
              <div className="aspect-video animate-pulse rounded-2xl bg-secondary" />
              <div className="h-5 w-1/3 rounded animate-pulse bg-secondary" />
            </div>
          ))}
        </div>
      ) : slots.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-border bg-card p-10 gallery-shadow">
          <h3 className="font-display text-2xl font-bold text-foreground">
            {loadError
              ? "Videos are temporarily unavailable here."
              : "New edits are being published."}
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Watch recent Reels on Instagram @vorqel or send a project note below.
          </p>
          <div className="mt-6">
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-foreground px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary"
            >
              <Instagram className="h-4 w-4" />
              Watch on @vorqel
            </a>
          </div>
        </div>
      ) : (
        <>
          {hasBothFormats && (
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
              <div
                role="group"
                aria-label="Filter edits by format"
                className="inline-flex flex-wrap gap-2"
              >
                {(
                  [
                    { id: "all", label: "All", count: counts.all },
                    { id: "horizontal", label: "16:9", count: counts.horizontal },
                    { id: "vertical", label: "9:16", count: counts.vertical },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "border-foreground bg-foreground text-white"
                          : "border-border-strong bg-card text-muted-foreground hover:border-foreground hover:text-foreground"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="font-mono-spec opacity-70">{tab.count}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-muted-foreground">
                Hover to preview · Click to watch with sound
              </span>
            </div>
          )}

          <motion.div
            layout
            className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-6 lg:gap-x-10 lg:gap-y-14 items-start"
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
  dimmed,
  onHoverChange,
  onOpen,
}: {
  slot: PortfolioSlot;
  dimmed: boolean;
  onHoverChange: (hovering: boolean) => void;
  onOpen: () => void;
}) {
  const aspect = slot.orientation === "vertical" ? "aspect-[9/16]" : "aspect-video";
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovering, setHovering] = useState(false);

  const seekPosterFrame = () => {
    const v = videoRef.current;
    if (!v || hovering || !Number.isFinite(v.duration) || v.duration <= 0) return;
    try {
      v.currentTime = Math.min(2.2, v.duration * 0.3);
    } catch {
      // ignore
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
      className={`group transition-opacity duration-300 ${dimmed ? "opacity-50" : "opacity-100"}`}
    >
      <button
        type="button"
        onClick={() => slot.video_url && onOpen()}
        disabled={!slot.video_url}
        aria-label={`Play ${slot.title} with sound`}
        className={`relative block w-full ${aspect} overflow-hidden rounded-2xl bg-twilight text-left transition-all duration-300 gallery-shadow ${
          slot.video_url ? "cursor-pointer" : "cursor-default"
        } ${hovering ? "-translate-y-1.5 ring-2 ring-sunset" : ""}`}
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
          <div className="absolute inset-0 flex items-center justify-center font-mono-spec text-xs text-twilight-muted">
            MEDIA PENDING
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-twilight/60 to-transparent" />

        {slot.video_url && (
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
              hovering ? "opacity-0" : "opacity-100"
            }`}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-twilight shadow-lg transition-transform duration-300 group-hover:scale-110">
              <Play className="h-5 w-5 translate-x-0.5" fill="currentColor" />
            </span>
          </div>
        )}
      </button>

      {/* Clean Minimal Caption Underneath — Zero Clutter */}
      <div className="mt-4 flex items-baseline justify-between gap-4 px-1">
        <div>
          <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">
            {slot.title.trim()}
          </h3>
          {slot.description && (
            <p className="mt-1 max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
              {slot.description}
            </p>
          )}
        </div>
        {slot.tag && (
          <span className="shrink-0 text-xs font-semibold text-primary">
            {slot.tag}
          </span>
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
            className="absolute inset-0 bg-twilight/92 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`relative my-auto w-full rounded-2xl border border-white/15 bg-twilight-card p-5 text-twilight-ink sm:p-6 twilight-shadow ${
              slot.orientation === "vertical" ? "max-w-[460px]" : "max-w-4xl"
            }`}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-twilight-muted">
                {slot.tag || "Selected Edit"}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close video player"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-twilight text-twilight-muted transition-colors hover:border-white/40 hover:text-twilight-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className={`relative overflow-hidden rounded-xl bg-black ${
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
                <div className="absolute inset-0 flex items-center justify-center text-sm text-twilight-muted">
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
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-twilight-muted">
                    {slot.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {slot.video_url && (
                  <>
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={playing ? "Pause video" : "Play video"}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-twilight text-twilight-ink hover:border-white/40 cursor-pointer"
                    >
                      {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? "Unmute video" : "Mute video"}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-twilight text-twilight-ink hover:border-white/40 cursor-pointer"
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                  </>
                )}
                {onRequestSimilar && (
                  <button
                    type="button"
                    onClick={() => onRequestSimilar(slot)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-sunset px-5 py-2 text-xs font-bold text-twilight transition-colors hover:bg-white cursor-pointer"
                  >
                    Want something like this?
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
