import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Instagram, Loader2 } from "lucide-react";

const INSTAGRAM = "https://www.instagram.com/vorqel/";

export const PROJECT_TYPES = [
  "Short-form Content",
  "Motion Graphics",
  "YouTube Editing",
  "Other",
] as const;

export const BUDGETS = [
  "Under $100",
  "$100–300",
  "$300–500",
  "$500–1000",
  "$1000+",
] as const;

export const CONTACT_METHODS = ["Email", "Instagram"] as const;

export const PROJECT_GOALS = [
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

function makeInitialState(referenceTitle?: string): FormState {
  return {
    name: "",
    projectType: "",
    projectGoal: "",
    description: referenceTitle
      ? `Interested in a similar editing & motion style to "${referenceTitle}". `
      : "",
    budget: "",
    contactMethod: "Email",
    contactInfo: "",
  };
}

export function ProjectInquiryForm({
  referenceTitle,
  autoFocusName = false,
  onClose,
}: {
  referenceTitle?: string;
  autoFocusName?: boolean;
  onClose?: () => void;
}) {
  const uid = useId();
  const [form, setForm] = useState<FormState>(() => makeInitialState(referenceTitle));
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (referenceTitle) {
      setForm((prev) => ({
        ...prev,
        description: prev.description.includes(referenceTitle)
          ? prev.description
          : `Style reference: "${referenceTitle}". ${prev.description}`.trim(),
      }));
    }
  }, [referenceTitle]);

  useEffect(() => {
    if (autoFocusName) {
      const t = setTimeout(() => nameInputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [autoFocusName]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const name = form.name.trim();
    const description = form.description.trim();
    const contactInfo = form.contactInfo.trim();

    if (!name) {
      setError("Enter your name so AbdulRahman knows who to reply to.");
      return;
    }
    if (!form.projectType) {
      setError("Choose the content format you want edited.");
      return;
    }
    if (!form.projectGoal) {
      setError("Select your primary goal for the edit.");
      return;
    }
    if (!description) {
      setError("Share a quick overview of your footage, cadence, or target deadline.");
      return;
    }
    if (!form.budget) {
      setError("Select an estimated budget range so we can scope the right deliverable.");
      return;
    }
    if (!form.contactMethod || !contactInfo) {
      setError("Add your email address or Instagram handle so I can reply directly.");
      return;
    }
    if (name.length > 100 || description.length > 1500 || contactInfo.length > 200) {
      setError("Please keep your description under 1,500 characters.");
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
        setError(
          data?.error ??
            "Could not deliver your brief right now. Email theeditrommofficial@gmail.com or DM @vorqel directly.",
        );
        return;
      }
      setSubmitted(true);
    } catch {
      setError(
        "Network interruption while sending. Retry below, or message @vorqel on Instagram directly.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="py-6" role="status" aria-live="polite">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-primary/15 text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-paper-ink">
          Project brief received.
        </h3>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-paper-muted">
          AbdulRahman reviews every project personally and replies via{" "}
          <span className="font-semibold text-paper-ink">{form.contactMethod}</span> with clear
          next steps and delivery timing.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-black/25 bg-white px-4 py-2.5 text-sm font-semibold text-paper-ink transition-colors hover:border-black"
          >
            <Instagram className="h-4 w-4" />
            Message @vorqel
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setForm(makeInitialState());
              if (onClose) onClose();
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md px-4 py-2.5 text-sm font-medium text-paper-muted transition-colors hover:text-paper-ink cursor-pointer"
          >
            {onClose ? "Close" : "Send another brief"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${uid}-name`}
            className="mb-1.5 block text-xs font-semibold text-paper-ink"
          >
            Your name
          </label>
          <input
            ref={nameInputRef}
            id={`${uid}-name`}
            type="text"
            required
            autoComplete="name"
            maxLength={100}
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="e.g. Jordan Reyes"
            className={inputCls}
          />
        </div>

        <div>
          <label
            htmlFor={`${uid}-goal`}
            className="mb-1.5 block text-xs font-semibold text-paper-ink"
          >
            Primary goal
          </label>
          <select
            id={`${uid}-goal`}
            required
            value={form.projectGoal}
            onChange={(e) => update("projectGoal", e.target.value as FormState["projectGoal"])}
            className={inputCls}
          >
            <option value="" disabled>
              Select outcome…
            </option>
            {PROJECT_GOALS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-paper-ink">Content format</legend>
        <div className="flex flex-wrap gap-2">
          {PROJECT_TYPES.map((opt) => {
            const active = form.projectType === opt;
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={active}
                onClick={() => update("projectType", opt)}
                className={`min-h-[42px] rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-black/22 bg-white text-paper-ink hover:border-black hover:bg-black/[0.04]"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor={`${uid}-desc`}
          className="mb-1.5 block text-xs font-semibold text-paper-ink"
        >
          Project brief, footage links &amp; timeline
        </label>
        <textarea
          id={`${uid}-desc`}
          required
          maxLength={1500}
          rows={4}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Tell me what you're publishing, how many videos you need, reference links, or target delivery dates…"
          className={`${inputCls} resize-y`}
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold text-paper-ink">
          Estimated budget range
        </legend>
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map((opt) => {
            const active = form.budget === opt;
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={active}
                onClick={() => update("budget", opt)}
                className={`min-h-[42px] rounded-md border px-3.5 py-2 font-mono-spec text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-black/22 bg-white text-paper-ink hover:border-black hover:bg-black/[0.04]"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-12">
        <fieldset className="sm:col-span-5">
          <legend className="mb-1.5 text-xs font-semibold text-paper-ink">Reply via</legend>
          <div className="grid grid-cols-2 gap-2">
            {CONTACT_METHODS.map((opt) => {
              const active = form.contactMethod === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update("contactMethod", opt)}
                  className={`min-h-[44px] rounded-md border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-paper-ink bg-paper-ink text-white"
                      : "border-black/22 bg-white text-paper-ink hover:border-black"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="sm:col-span-7">
          <label
            htmlFor={`${uid}-contact`}
            className="mb-1.5 block text-xs font-semibold text-paper-ink"
          >
            {form.contactMethod === "Instagram" ? "Your Instagram handle" : "Your email address"}
          </label>
          <input
            id={`${uid}-contact`}
            type={form.contactMethod === "Email" ? "email" : "text"}
            required
            autoComplete={form.contactMethod === "Email" ? "email" : "username"}
            maxLength={200}
            value={form.contactInfo}
            onChange={(e) => update("contactInfo", e.target.value)}
            placeholder={form.contactMethod === "Instagram" ? "@yourhandle" : "you@company.com"}
            className={inputCls}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-600/30 bg-red-600/10 px-3.5 py-2.5 text-xs font-semibold text-red-700"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending brief…
          </>
        ) : (
          <>
            Send Project Brief
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </button>
    </form>
  );
}

const inputCls =
  "w-full min-h-[44px] rounded-md border border-black/24 bg-white px-3.5 py-2.5 text-sm text-paper-ink placeholder:text-paper-muted transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
