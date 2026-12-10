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

export type InquiryIntent = "hook-test" | "project";

type FormState = {
  name: string;
  projectType: (typeof PROJECT_TYPES)[number] | "";
  projectGoal: (typeof PROJECT_GOALS)[number] | "";
  description: string;
  budget: (typeof BUDGETS)[number] | "";
  contactMethod: (typeof CONTACT_METHODS)[number] | "";
  contactInfo: string;
};

function makeInitialState(intent: InquiryIntent, referenceTitle?: string): FormState {
  if (intent === "hook-test") {
    return {
      name: "",
      projectType: "Short-form Content",
      projectGoal: "Improve Retention",
      description: referenceTitle
        ? `Style reference: "${referenceTitle}". Here is the link to my raw clip / video for a free 3-second hook test: `
        : "",
      budget: "Under $100",
      contactMethod: "Email",
      contactInfo: "",
    };
  }
  return {
    name: "",
    projectType: "",
    projectGoal: "",
    description: referenceTitle ? `Interested in a similar direction to "${referenceTitle}". ` : "",
    budget: "",
    contactMethod: "Email",
    contactInfo: "",
  };
}

export function ProjectInquiryForm({
  intent = "hook-test",
  onIntentChange,
  referenceTitle,
  autoFocusName = false,
  onClose,
}: {
  intent?: InquiryIntent;
  onIntentChange?: (next: InquiryIntent) => void;
  referenceTitle?: string;
  autoFocusName?: boolean;
  onClose?: () => void;
}) {
  const uid = useId();
  const [localIntent, setLocalIntent] = useState<InquiryIntent>(intent);
  const activeIntent = onIntentChange ? intent : localIntent;
  const setIntent = (next: InquiryIntent) => {
    if (onIntentChange) onIntentChange(next);
    else setLocalIntent(next);
  };

  const [form, setForm] = useState<FormState>(() => makeInitialState(activeIntent, referenceTitle));
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setForm((prev) => {
      if (activeIntent === "hook-test") {
        return {
          ...prev,
          projectType: prev.projectType || "Short-form Content",
          projectGoal: "Improve Retention",
          budget: prev.budget || "Under $100",
          contactMethod: prev.contactMethod || "Email",
        };
      }
      return {
        ...prev,
        budget: prev.budget === "Under $100" ? "" : prev.budget,
      };
    });
  }, [activeIntent]);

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
    const rawDescription = form.description.trim();
    const contactInfo = form.contactInfo.trim();

    if (!name) {
      setError("Enter your name so AbdulRahman knows who to reply to.");
      return;
    }
    if (!form.projectType) {
      setError("Choose the format you need edited.");
      return;
    }
    if (!form.projectGoal) {
      setError("Select your primary goal for the edit.");
      return;
    }
    if (!rawDescription) {
      setError(
        activeIntent === "hook-test"
          ? "Paste a link to your raw clip or published video, or describe what you want tested."
          : "Add a short note about your footage, frequency, or deadline.",
      );
      return;
    }
    const effectiveBudget =
      activeIntent === "hook-test" ? "Under $100" : form.budget;

    if (!effectiveBudget) {
      setError("Select an approximate budget range so we can match the right scope.");
      return;
    }
    if (!form.contactMethod || !contactInfo) {
      setError("Add your email address or Instagram handle so I can send your reply.");
      return;
    }

    const prefix = activeIntent === "hook-test" ? "[Free 3s Hook Test / Audit] " : "";
    const description = `${prefix}${rawDescription}`;

    if (name.length > 100 || description.length > 1500 || contactInfo.length > 200) {
      setError("Please keep your description under 1,450 characters.");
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
          budget: effectiveBudget,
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
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-md bg-accent text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-foreground">
          {activeIntent === "hook-test" ? "Hook test request received." : "Project brief received."}
        </h3>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          AbdulRahman reviews every submission personally and replies via{" "}
          <span className="font-medium text-foreground">{form.contactMethod}</span> with next steps
          and a concrete turnaround window.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-border-strong bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <Instagram className="h-4 w-4" />
            Message @vorqel on Instagram
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setForm(makeInitialState(activeIntent));
              if (onClose) onClose();
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          >
            {onClose ? "Close" : "Send another brief"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Mode Switcher: Free 3s Hook Test vs Full Project */}
      <div
        role="group"
        aria-label="Choose inquiry type"
        className="grid grid-cols-2 rounded-md border border-border-strong bg-secondary p-1"
      >
        <button
          type="button"
          aria-pressed={activeIntent === "hook-test"}
          onClick={() => setIntent("hook-test")}
          className={`min-h-[42px] rounded px-3 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            activeIntent === "hook-test"
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Free 3s Hook Test / Audit
        </button>
        <button
          type="button"
          aria-pressed={activeIntent === "project"}
          onClick={() => setIntent("project")}
          className={`min-h-[42px] rounded px-3 py-2 text-xs font-semibold transition-colors sm:text-sm cursor-pointer ${
            activeIntent === "project"
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Book Edit / Retainer
        </button>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {activeIntent === "hook-test"
          ? "Share one raw clip or published video. I'll send back a tightened 3-second opening cut or timestamped retention breakdown—zero obligation."
          : "Tell me your content format, publishing rhythm, and target goal. I'll reply with scope and a 48–72 hour delivery schedule."}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${uid}-name`}
              className="mb-1.5 block text-xs font-semibold text-foreground"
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
              className="mb-1.5 block text-xs font-semibold text-foreground"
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
                Choose outcome…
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
          <legend className="mb-2 text-xs font-semibold text-foreground">Content format</legend>
          <div className="flex flex-wrap gap-2">
            {PROJECT_TYPES.map((opt) => {
              const active = form.projectType === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update("projectType", opt)}
                  className={`min-h-[40px] rounded-md border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border-strong bg-card text-foreground hover:border-foreground hover:bg-secondary"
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
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            {activeIntent === "hook-test"
              ? "Raw clip link or published video URL + quick context"
              : "Project details, cadence & links"}
          </label>
          <textarea
            id={`${uid}-desc`}
            required
            maxLength={1450}
            rows={4}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder={
              activeIntent === "hook-test"
                ? "Paste a Google Drive / Dropbox / Instagram Reel link and note what isn't landing yet…"
                : "Share footage link, how many edits per month, reference creators, or target launch date…"
            }
            className={`${inputCls} resize-y`}
          />
        </div>

        {activeIntent === "project" && (
          <fieldset>
            <legend className="mb-2 text-xs font-semibold text-foreground">
              Estimated project budget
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
                    className={`min-h-[40px] rounded-md border px-3.5 py-2 font-mono-spec text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border-strong bg-card text-foreground hover:border-foreground hover:bg-secondary"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="grid gap-4 sm:grid-cols-12">
          <fieldset className="sm:col-span-5">
            <legend className="mb-1.5 text-xs font-semibold text-foreground">Reply via</legend>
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
                        ? "border-foreground bg-foreground text-background"
                        : "border-border-strong bg-card text-foreground hover:border-foreground"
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
              className="mb-1.5 block text-xs font-semibold text-foreground"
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
              placeholder={
                form.contactMethod === "Instagram" ? "@yourhandle" : "you@company.com"
              }
              className={inputCls}
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-md border border-destructive/35 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending brief…
            </>
          ) : (
            <>
              {activeIntent === "hook-test" ? "Request Free 3-Second Hook Test" : "Send Project Brief"}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

const inputCls =
  "w-full min-h-[44px] rounded-md border border-input bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
