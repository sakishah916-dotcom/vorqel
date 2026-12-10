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
        <div className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-6" aria-label="Loading selected work">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-4 sm:col-span-3">
              <div className="aspect-video animate-pulse rounded-2xl bg-white/[0.05]" />
              <div className="h-6 w-1/3 animate-pulse rounded bg-white/[0.06]" />
            </div>
          ))}
        </div>
      ) : slots.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-white/10 bg-twilight-card/70 p-10">
          <h3 className="font-display text-3xl text-twilight-ink">
            {loadError ? "The reel is resting for a moment." : "New work is on its way."}
          </h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-twilight-muted">
            You can watch recent cuts on Instagram in the meantime.
          </p>
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-twilight-ink transition-colors hover:border-sunset hover:text-sunset"
          >
            <Instagram className="h-4 w-4" />
            @vorqel
          </a>
        </div>
      ) : (
        <>
          {hasBothFormats && (
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3 sm:mt-14 sm:gap-4">
              <div role="group" aria-label="Filter by format" className="inline-flex flex-wrap gap-1.5 sm:gap-2">
                {(
                  [
                    { id: "all", label: "Everything", count: counts.all },
                    { id: "horizontal", label: "Widescreen", count: counts.horizontal },
                    { id: "vertical", label: "Vertical", count: counts.vertical },
                  ] as const
                ).map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors sm:min-h-[40px] sm:gap-2 sm:px-4 sm:text-xs cursor-pointer ${
                        active
                          ? "border-twilight-ink bg-twilight-ink text-twilight"
                          : "border-white/15 text-twilight-muted hover:border-white/40 hover:text-twilight-ink"
                      }`}
                    >
                      {tab.label}
                      <span className="font-mono-spec opacity-70">{tab.count}</span>
                    </button>
                  );
                })}
              </div>
              <span className="hidden text-xs text-twilight-muted sm:inline">Hover to preview · click for sound</span>
              <span className="text-xs text-twilight-muted sm:hidden">Tap any video to watch with sound</span>
            </div>
          )}

          {/* Mobile layout: full-width widescreens + swipeable reel carousel for verticals (no orphan cards) */}
          <div className="mt-8 space-y-10 sm:hidden">
            {visibleSlots.some((s) => s.orientation === "horizontal") && (
              <div className="space-y-8">
                {visibleSlots
                  .filter((s) => s.orientation === "horizontal")
                  .map((slot) => (
                    <VideoCard
                      key={slot.id}
                      slot={slot}
                      dimmed={false}
                      onHoverChange={() => {}}
                      onOpen={() => setActiveSlot(slot)}
                    />
                  ))}
              </div>
            )}

            {visibleSlots.some((s) => s.orientation === "vertical") && (
              <div>
                <div className="mb-3 flex items-center justify-between text-xs text-twilight-muted">
                  <span className="eyebrow-caps text-sunset">Vertical Reels</span>
                  <span>Swipe →</span>
                </div>
                <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {visibleSlots
                    .filter((s) => s.orientation === "vertical")
                    .map((slot) => (
                      <div key={slot.id} className="w-[70vw] max-w-[260px] shrink-0 snap-start">
                        <VideoCard
                          slot={slot}
                          dimmed={false}
                          onHoverChange={() => {}}
                          onOpen={() => setActiveSlot(slot)}
                        />
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Desktop / tablet layout (unchanged) */}
          <motion.div
            layout
            className="mt-10 hidden items-start sm:grid sm:grid-cols-6 sm:gap-x-8 sm:gap-y-14 lg:gap-x-10 lg:gap-y-16"
          >
            {visibleSlots.map((slot, index) => (
              <motion.div
                key={slot.id}
                layout
                initial={{ y: 28 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.7, delay: Math.min(index * 0.06, 0.24), ease: [0.16, 1, 0.3, 1] }}
                className={slot.orientation === "vertical" ? "col-span-1 sm:col-span-2" : "col-span-2 sm:col-span-3"}
              >
                <VideoCard
                  slot={slot}
                  dimmed={hoveredId !== null && hoveredId !== slot.id}
                  onHoverChange={(hovering) =>
                    setHoveredId(hovering ? slot.id : (prev) => (prev === slot.id ? null : prev))
                  }
                  onOpen={() => setActiveSlot(slot)}
                />
              </motion.div>
            ))}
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

  const posterTime = (v: HTMLVideoElement) => Math.min(2.2, v.duration * 0.3);

  const seekPoster = () => {
    const v = videoRef.current;
    if (!v || hovering || !Number.isFinite(v.duration) || v.duration <= 0) return;
    try {
      v.currentTime = posterTime(v);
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
          v.currentTime = posterTime(v);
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
      className={`group transition-opacity duration-500 ${dimmed ? "opacity-40" : "opacity-100"}`}
    >
      <button
        type="button"
        onClick={() => slot.video_url && onOpen()}
        disabled={!slot.video_url}
        aria-label={`Play ${slot.title.trim()} with sound`}
        className={`relative block w-full ${aspect} overflow-hidden rounded-2xl border bg-twilight text-left transition-all duration-500 ${
          slot.video_url ? "cursor-pointer" : "cursor-default"
        } ${
          hovering
            ? "-translate-y-1.5 border-sunset/60 shadow-[0_24px_60px_-24px_rgba(255,147,59,0.45)]"
            : "border-white/10 shadow-[0_24px_60px_-30px_rgba(5,4,15,0.8)]"
        }`}
      >
        {slot.thumbnail_url && (
          <img
            src={slot.thumbnail_url}
            alt={slot.title}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              hovering && slot.video_url ? "opacity-0" : "opacity-100"
            }`}
          />
        )}

        {slot.video_url && (
          <video
            ref={videoRef}
            src={`${slot.video_url}#t=2.2`}
            muted
            playsInline
            loop
            preload="metadata"
            onLoadedMetadata={seekPoster}
            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${
              hovering ? "scale-[1.04]" : "scale-100"
            }`}
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-twilight/55 via-transparent to-transparent" />

        {slot.video_url && (
          <span
            className={`pointer-events-none absolute bottom-4 left-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-twilight-ink/90 text-twilight transition-all duration-300 ${
              hovering ? "scale-110 bg-sunset" : ""
            }`}
          >
            <Play className="h-4 w-4 translate-x-0.5" fill="currentColor" />
          </span>
        )}
      </button>

      <div className="mt-5 flex items-baseline justify-between gap-4 px-1">
        <h3 className="font-display text-xl leading-tight text-twilight-ink sm:text-[1.7rem]">
          {slot.title.trim()}
        </h3>
        {slot.tag && <span className="eyebrow-caps hidden shrink-0 text-sunset sm:inline">{slot.tag}</span>}
      </div>
      {slot.description && (
        <p className="mt-1.5 max-w-[46ch] px-1 text-sm leading-relaxed text-twilight-muted">
          {slot.description}
        </p>
      )}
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
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-[#0b0a18]/94 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className={`relative my-auto w-full text-twilight-ink ${
              slot.orientation === "vertical" ? "max-w-[440px]" : "max-w-5xl"
            }`}
          >
            <div className="mb-4 flex items-center justify-between gap-4">
              <span className="eyebrow-caps text-sunset">{slot.tag || "Selected work"}</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close video"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-twilight-muted transition-colors hover:border-white/50 hover:text-twilight-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className={`relative overflow-hidden rounded-2xl bg-black ${
                slot.orientation === "vertical" ? "mx-auto aspect-[9/16] max-h-[70vh]" : "aspect-video"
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

            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h3 id="video-modal-title" className="font-display text-3xl leading-tight">
                  {slot.title.trim()}
                </h3>
                {slot.description && (
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-twilight-muted">{slot.description}</p>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {slot.video_url && (
                  <>
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={playing ? "Pause video" : "Play video"}
                      className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/20 hover:border-white/50 sm:inline-flex cursor-pointer"
                    >
                      {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? "Unmute video" : "Mute video"}
                      className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/20 hover:border-white/50 sm:inline-flex cursor-pointer"
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                  </>
                )}
                {onRequestSimilar && (
                  <button
                    type="button"
                    onClick={() => onRequestSimilar(slot)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-sunset px-5 py-2 text-xs font-bold text-twilight transition-colors hover:bg-twilight-ink sm:min-h-[42px] sm:w-auto cursor-pointer"
                  >
                    I want one like this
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
