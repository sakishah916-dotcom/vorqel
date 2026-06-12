import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X, Loader2, Pause, Volume2, VolumeX, Wrench } from "lucide-react";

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

export function PortfolioMedia() {
  const [slots, setSlots] = useState<PortfolioSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlot, setActiveSlot] = useState<PortfolioSlot | null>(null);

  const loadSlots = useCallback(async () => {
    try {
      const res = await fetch("/api/public/portfolio-slots", { cache: "no-store" });
      const json = await res.json();
      setSlots(json.slots ?? []);
    } catch (err) {
      console.error("Failed to load portfolio slots", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const vertical = slots.filter((s) => s.orientation === "vertical");
  const horizontal = slots.filter((s) => s.orientation === "horizontal");

  return (
    <>
      {loading ? (
        <div className="mt-12 flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {vertical.length > 0 && (
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {vertical.map((s) => (
                <VideoCard key={s.id} slot={s} onOpen={() => setActiveSlot(s)} />
              ))}
            </div>
          )}

          {horizontal.length > 0 && (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              {horizontal.map((s) => (
                <VideoCard key={s.id} slot={s} onOpen={() => setActiveSlot(s)} />
              ))}
            </div>
          )}
        </>
      )}

      <VideoPlayerModal slot={activeSlot} onClose={() => setActiveSlot(null)} />
    </>
  );
}

function VideoCard({ slot, onOpen }: { slot: PortfolioSlot; onOpen: () => void }) {
  const aspect = slot.orientation === "vertical" ? "aspect-[9/16]" : "aspect-[16/9]";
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

  return (
    <div
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={() => slot.video_url && onOpen()}
      data-cursor={slot.video_url ? "video" : undefined}
      className={`group relative rounded-2xl border border-border bg-card/40 overflow-hidden transition-all duration-500 ${
        slot.video_url ? "cursor-pointer" : "cursor-default"
      } ${hovering && slot.video_url ? "scale-[1.015] border-primary/60 shadow-[0_20px_60px_-20px_color-mix(in_oklab,var(--primary)_55%,transparent)]" : ""}`}
    >
      <div className={`relative ${aspect} overflow-hidden bg-gradient-to-br from-secondary to-background`}>
        {slot.thumbnail_url && (
          <img
            src={slot.thumbnail_url}
            alt={slot.title}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
              hovering && slot.video_url ? "opacity-0 scale-105" : "opacity-100"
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
            className={`absolute inset-0 h-full w-full object-cover transition-[filter] duration-500 ${
              hovering ? "contrast-110 saturate-110" : ""
            }`}
          />
        ) : !slot.thumbnail_url ? (
          <>
            <div className="absolute inset-0 grid-noise opacity-60" />
            <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl transition-all duration-700 group-hover:scale-150" />
          </>
        ) : null}

        {/* Subtle purple accent on hover */}
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
            hovering && slot.video_url ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "linear-gradient(180deg, color-mix(in oklab, var(--primary) 0%, transparent) 0%, color-mix(in oklab, var(--primary) 22%, transparent) 100%)",
          }}
        />

        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
            hovering && slot.video_url ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background/60 backdrop-blur transition-transform duration-500 group-hover:scale-110 group-hover:border-primary">
            <Play className="h-6 w-6 text-foreground translate-x-0.5" fill="currentColor" />
          </div>
        </div>

        {slot.tag && (
          <div className="absolute top-4 left-4 text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
            {slot.tag}
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-foreground">{slot.title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{slot.description}</p>
      </div>
    </div>
  );
}

function VideoPlayerModal({
  slot,
  onClose,
}: {
  slot: PortfolioSlot | null;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!slot) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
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
      videoRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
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
        >
          <div className="absolute inset-0 bg-background/95 backdrop-blur-xl" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className={`relative w-full my-auto ${
              slot.orientation === "vertical" ? "max-w-[480px]" : "max-w-5xl"
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute -top-12 right-0 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className={`relative overflow-hidden rounded-2xl border border-border bg-black ${
                slot.orientation === "vertical" ? "aspect-[9/16]" : "aspect-video"
              }`}
            >
              {slot.video_url ? (
                <video
                  ref={videoRef}
                  src={slot.video_url}
                  controls
                  playsInline
                  muted={muted}
                  className="absolute inset-0 h-full w-full object-contain"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                  No video uploaded
                </div>
              )}

              {slot.video_url && (
                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/60 backdrop-blur text-foreground hover:border-primary/60 transition-colors"
                    aria-label={playing ? "Pause" : "Play"}
                  >
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/60 backdrop-blur text-foreground hover:border-primary/60 transition-colors"
                    aria-label={muted ? "Unmute" : "Mute"}
                  >
                    {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 px-1">
              {slot.tag && (
                <div className="text-[10px] tracking-[0.25em] uppercase text-primary">
                  {slot.tag}
                </div>
              )}
              <h3 className="mt-2 font-display text-2xl md:text-3xl font-semibold leading-tight">
                {slot.title}
              </h3>
              {slot.description && (
                <p className="mt-3 text-sm md:text-base text-muted-foreground max-w-2xl leading-relaxed">
                  {slot.description}
                </p>
              )}

              {slot.tools_used && slot.tools_used.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-3">
                    <Wrench className="h-3 w-3" /> Tools Used
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {slot.tools_used.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs text-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
