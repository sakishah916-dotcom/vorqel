import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { ProjectInquiryForm, type InquiryIntent } from "@/components/ProjectInquiryForm";

export function ContactModal({
  open,
  onClose,
  initialIntent = "hook-test",
  referenceTitle,
}: {
  open: boolean;
  onClose: () => void;
  initialIntent?: InquiryIntent;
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
            className="absolute inset-0 bg-cinema/75 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-modal-title"
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-lg border border-border-strong bg-background p-6 sm:p-8 cinema-shadow"
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2
                  id="contact-modal-title"
                  className="font-display text-2xl font-bold tracking-tight text-foreground"
                >
                  Start with VORQEL
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  <span className="font-mono-spec">48–72h</span> turnaround · Direct with AbdulRahman
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project brief modal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border-strong bg-card text-muted-foreground transition-colors hover:border-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ProjectInquiryForm
              intent={initialIntent}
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
