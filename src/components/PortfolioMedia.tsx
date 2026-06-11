import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X, Loader2, Pause, Volume2, VolumeX } from "lucide-react";

export type PortfolioSlot = {
  id: string;
  orientation: "vertical" | "horizontal";
  position: number;
  title: string;
  description: string;
  tag: string;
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
        <div className="mt-16 flex justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {vertical.length > 0 && (
            <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
      className={`group relative rounded-2xl border border-border bg-card/40 overflow-hidden hover-glow ${
        slot.video_url ? "cursor-pointer" : "cursor-default"
      }`}
    >
      <div className={`relative ${aspect} overflow-hidden bg-gradient-to-br from-secondary to-background`}>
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
          <>
            <div className="absolute inset-0 grid-noise opacity-60" />
            <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl transition-all duration-700 group-hover:scale-150" />
          </>
        ) : null}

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
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-background/95 backdrop-blur-xl" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className={`relative w-full ${
              slot.orientation === "vertical" ? "max-w-[420px]" : "max-w-5xl"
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

            <div className="mt-5 px-1">
              {slot.tag && (
                <div className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
                  {slot.tag}
                </div>
              )}
              <h3 className="mt-2 font-display text-2xl font-semibold">{slot.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground max-w-2xl">{slot.description}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
