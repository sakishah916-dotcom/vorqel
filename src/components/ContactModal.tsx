import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, Instagram, CheckCircle2 } from "lucide-react";


const INSTAGRAM = "https://www.instagram.com/vorqel/";

const PROJECT_TYPES = [
  "Short-form Content",
  "Motion Graphics",
  "YouTube Editing",
  "Other",
] as const;

const BUDGETS = [
  "Under $100",
  "$100–300",
  "$300–500",
  "$500–1000",
  "$1000+",
] as const;
const CONTACT_METHODS = ["Email", "Instagram"] as const;
const PROJECT_GOALS = [
  "Grow Audience",
  "Increase Engagement",
  "Improve Retention",
  "Promote Product or Service",
  "Build Personal Brand",
  "Other",
] as const;

type FormState = {
  name: string;
  projectType: (typeof PROJECT_TYPES)[number] | "";
  projectGoal: (typeof PROJECT_GOALS)[number] | "";
  description: string;
  budget: (typeof BUDGETS)[number] | "";
  contactMethod: (typeof CONTACT_METHODS)[number] | "";
  contactInfo: string;
};

const initial: FormState = {
  name: "",
  projectType: "",
  projectGoal: "",
  description: "",
  budget: "",
  contactMethod: "",
  contactInfo: "",
};

export function ContactModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormState>(initial);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      // Reset after close animation
      const t = setTimeout(() => {
        setForm(initial);
        setSubmitted(false);
        setError(null);
      }, 300);
      return () => clearTimeout(t);
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const name = form.name.trim();
    const description = form.description.trim();
    const contactInfo = form.contactInfo.trim();

    if (
      !name ||
      !form.projectType ||
      !form.projectGoal ||
      !description ||
      !form.budget ||
      !form.contactMethod ||
      !contactInfo
    ) {
      setError("Please complete all fields.");
      return;
    }
    if (name.length > 100 || description.length > 1500 || contactInfo.length > 200) {
      setError("Please shorten your inputs.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/submit-contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          projectType: form.projectType,
          projectGoal: form.projectGoal,
          description,
          budget: form.budget,
          contactMethod: form.contactMethod,
          contactInfo,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error ?? "Could not send. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-md"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-title"
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/60 text-muted-foreground hover:text-foreground hover:border-primary/60 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-7 sm:p-9">
              {submitted ? (
                <div className="py-6 text-center">
                  <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3
                    id="contact-title"
                    className="mt-6 font-display text-2xl md:text-3xl font-bold leading-tight"
                  >
                    Message Sent
                  </h3>
                  <p className="mt-3 text-sm md:text-base text-muted-foreground max-w-md mx-auto">
                    Thanks for reaching out. I'll review your project and get back to you shortly.
                  </p>
                  <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a
                      href={INSTAGRAM}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card/30 px-5 py-3 text-sm text-foreground hover:border-primary/60 transition-all"
                    >
                      <Instagram className="h-4 w-4" /> Follow @vorqel
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-xs tracking-[0.3em] text-primary uppercase">Contact</div>
                  <h3
                    id="contact-title"
                    className="mt-3 font-display text-2xl md:text-3xl font-bold leading-tight"
                  >
                    Tell me about your project
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    A few quick details so I can review and reply with the right plan.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                    <Field label="Name">
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder="Your name"
                        className={inputCls}
                      />
                    </Field>

                    <Field label="Project Type">
                      <ChipGroup
                        options={PROJECT_TYPES}
                        value={form.projectType}
                        onChange={(v) => update("projectType", v as FormState["projectType"])}
                      />
                    </Field>

                    <Field label="Project Goal">
                      <select
                        required
                        value={form.projectGoal}
                        onChange={(e) =>
                          update("projectGoal", e.target.value as FormState["projectGoal"])
                        }
                        className={inputCls}
                      >
                        <option value="" disabled>
                          Select a goal…
                        </option>
                        {PROJECT_GOALS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Project Description">
                      <textarea
                        required
                        maxLength={1500}
                        rows={4}
                        value={form.description}
                        onChange={(e) => update("description", e.target.value)}
                        placeholder="Goals, references, timeline, anything useful..."
                        className={`${inputCls} resize-none`}
                      />
                    </Field>

                    <Field label="Budget Range">
                      <ChipGroup
                        options={BUDGETS}
                        value={form.budget}
                        onChange={(v) => update("budget", v as FormState["budget"])}
                      />
                    </Field>

                    <Field label="Preferred Contact Method">
                      <ChipGroup
                        options={CONTACT_METHODS}
                        value={form.contactMethod}
                        onChange={(v) =>
                          update("contactMethod", v as FormState["contactMethod"])
                        }
                      />
                    </Field>

                    <Field
                      label={
                        form.contactMethod === "Instagram"
                          ? "Instagram Handle"
                          : form.contactMethod === "Email"
                            ? "Email Address"
                            : "Contact Information"
                      }
                    >
                      <input
                        type="text"
                        required
                        maxLength={200}
                        value={form.contactInfo}
                        onChange={(e) => update("contactInfo", e.target.value)}
                        placeholder={
                          form.contactMethod === "Instagram"
                            ? "@yourhandle"
                            : "you@example.com"
                        }
                        className={inputCls}
                      />
                    </Field>

                    {error && (
                      <p className="text-xs text-destructive">{error}</p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground hover:bg-primary-glow transition-all purple-glow disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {submitting ? "Sending..." : "Send Message"}
                      {!submitting && (
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      )}
                    </button>

                    <div className="relative my-2">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-card px-3 text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
                          Or
                        </span>
                      </div>
                    </div>

                    <a
                      href={INSTAGRAM}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card/30 px-6 py-3.5 text-sm font-medium text-foreground hover:border-primary/60 transition-all"
                    >
                      <Instagram className="h-4 w-4" />
                      Reach Me on Instagram
                    </a>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const inputCls =
  "w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-2 text-xs tracking-[0.2em] uppercase text-muted-foreground">
        {label}
      </div>
      {children}
    </label>
  );
}

function ChipGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: string;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`rounded-full border px-4 py-2 text-xs font-medium transition-all ${
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background/40 text-muted-foreground hover:border-primary/60 hover:text-foreground"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
