import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Upload,
  Lock,
  X,
  Loader2,
  Pause,
  Volume2,
  VolumeX,
  ShieldCheck,
} from "lucide-react";

export type PortfolioSlot = {
  id: string;
  orientation: "vertical" | "horizontal";
  position: number;
  title: string;
  description: string;
  tag: string;
  video_url: string | null;
  storage_path: string | null;
  updated_at: string;
};

const ADMIN_KEY = "vorqel_admin_passcode";

export function PortfolioMedia() {
  const [slots, setSlots] = useState<PortfolioSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlot, setActiveSlot] = useState<PortfolioSlot | null>(null);

  const [passcode, setPasscode] = useState<string | null>(null);
  const [showAdminPrompt, setShowAdminPrompt] = useState(false);

  // Hydrate admin passcode from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(ADMIN_KEY);
    if (stored) setPasscode(stored);
  }, []);

  const isAdmin = Boolean(passcode);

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

  const handleUpload = useCallback(
    async (slotId: string, file: File) => {
      if (!passcode) return { error: "Not authenticated" };
      const form = new FormData();
      form.append("slotId", slotId);
      form.append("file", file);
      const res = await fetch("/api/public/upload-portfolio-video", {
        method: "POST",
        headers: { "x-admin-passcode": passcode },
        body: form,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          // Bad passcode — clear and prompt again
          window.localStorage.removeItem(ADMIN_KEY);
          setPasscode(null);
          setShowAdminPrompt(true);
        }
        return { error: (data as { error?: string }).error || "Upload failed" };
      }
      await loadSlots();
      return { ok: true };
    },
    [passcode, loadSlots],
  );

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
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {vertical.map((s) => (
              <VideoCard
                key={s.id}
                slot={s}
                isAdmin={isAdmin}
                onOpen={() => setActiveSlot(s)}
                onUpload={handleUpload}
              />
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            {horizontal.map((s) => (
              <VideoCard
                key={s.id}
                slot={s}
                isAdmin={isAdmin}
                onOpen={() => setActiveSlot(s)}
                onUpload={handleUpload}
              />
            ))}
          </div>
        </>
      )}

      {/* Floating admin lock/unlock */}
      <button
        type="button"
        onClick={() => {
          if (isAdmin) {
            window.localStorage.removeItem(ADMIN_KEY);
            setPasscode(null);
          } else {
            setShowAdminPrompt(true);
          }
        }}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-border bg-card/80 backdrop-blur px-3 py-2 text-[10px] tracking-[0.25em] uppercase text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors"
        aria-label={isAdmin ? "Lock admin" : "Unlock admin"}
      >
        {isAdmin ? <ShieldCheck className="h-3.5 w-3.5 text-primary" /> : <Lock className="h-3.5 w-3.5" />}
        {isAdmin ? "Admin" : "Admin"}
      </button>

      <PasscodeDialog
        open={showAdminPrompt}
        onClose={() => setShowAdminPrompt(false)}
        onSubmit={async (code) => {
          // Verify by attempting a dummy unauthorized request? Instead, just save and let upload validate.
          window.localStorage.setItem(ADMIN_KEY, code);
          setPasscode(code);
          setShowAdminPrompt(false);
        }}
      />

      <VideoPlayerModal slot={activeSlot} onClose={() => setActiveSlot(null)} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Video Card                                 */
/* -------------------------------------------------------------------------- */

function VideoCard({
  slot,
  isAdmin,
  onOpen,
  onUpload,
}: {
  slot: PortfolioSlot;
  isAdmin: boolean;
  onOpen: () => void;
  onUpload: (slotId: string, file: File) => Promise<{ error?: string; ok?: boolean }>;
}) {
  const aspect = slot.orientation === "vertical" ? "aspect-[9/16]" : "aspect-[16/9]";
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [hovering, setHovering] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const triggerPick = (e: React.MouseEvent) => {
    e.stopPropagation();
    fileRef.current?.click();
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setUploading(true);
    const res = await onUpload(slot.id, file);
    setUploading(false);
    if (res.error) setError(res.error);
  };

  return (
    <div
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={() => slot.video_url && onOpen()}
      className={`group relative cursor-pointer rounded-2xl border border-border bg-card/40 overflow-hidden hover-glow ${
        !slot.video_url ? "cursor-default" : ""
      }`}
    >
      <div className={`relative ${aspect} overflow-hidden bg-gradient-to-br from-secondary to-background`}>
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
        ) : (
          <>
            <div className="absolute inset-0 grid-noise opacity-60" />
            <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl transition-all duration-700 group-hover:scale-150" />
          </>
        )}

        {/* Play overlay when not hovering or no video */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
            hovering && slot.video_url ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background/60 backdrop-blur transition-transform duration-500 group-hover:scale-110 group-hover:border-primary">
            <Play className="h-6 w-6 text-foreground translate-x-0.5" fill="currentColor" />
          </div>
        </div>

        <div className="absolute top-4 left-4 text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
          {slot.tag}
        </div>

        {isAdmin && (
          <div className="absolute top-3 right-3 z-10">
            <button
              type="button"
              onClick={triggerPick}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 backdrop-blur px-3 py-1.5 text-[10px] tracking-[0.2em] uppercase text-foreground hover:border-primary/60 transition-colors disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Upload className="h-3 w-3" />
              )}
              {uploading ? "Uploading" : slot.video_url ? "Replace" : "Upload"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              className="hidden"
              onChange={onFile}
            />
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-foreground">{slot.title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{slot.description}</p>
        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Passcode Dialog                               */
/* -------------------------------------------------------------------------- */

function PasscodeDialog({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (code: string) => void;
}) {
  const [code, setCode] = useState("");

  useEffect(() => {
    if (!open) setCode("");
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-7 shadow-2xl"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Lock className="h-4 w-4" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold">Admin access</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter your passcode to upload or replace portfolio videos.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (code.trim()) onSubmit(code.trim());
              }}
              className="mt-5 space-y-3"
            >
              <input
                type="password"
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Passcode"
                className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-glow transition-colors purple-glow"
              >
                Unlock
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/*                            Video Player Modal                              */
/* -------------------------------------------------------------------------- */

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

              {/* Lightweight overlay shortcuts */}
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
              <div className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground">
                {slot.tag}
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold">{slot.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground max-w-2xl">{slot.description}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
