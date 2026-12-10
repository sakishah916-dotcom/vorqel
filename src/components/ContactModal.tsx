import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { ProjectInquiryForm } from "@/components/ProjectInquiryForm";

export function ContactModal({
  open,
  onClose,
  referenceTitle,
}: {
  open: boolean;
  onClose: () => void;
  referenceTitle?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl border border-black/15 bg-paper p-6 text-paper-ink sm:p-8 cinema-depth"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-black/12 pb-4">
              <div>
                <h2
                  id="contact-modal-title"
                  className="font-display text-2xl font-bold tracking-tight text-paper-ink"
                >
                  Start a Project
                </h2>
                <p className="mt-1 text-xs text-paper-muted">
                  <span className="font-mono-spec">48–72h</span> turnaround · Direct with AbdulRahman
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project brief modal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-black/20 bg-white text-paper-muted transition-colors hover:border-black hover:text-paper-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ProjectInquiryForm
              referenceTitle={referenceTitle}
              autoFocusName
              onClose={onClose}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
