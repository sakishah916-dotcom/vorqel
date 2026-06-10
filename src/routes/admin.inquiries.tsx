import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Lock, Mail, Instagram, RefreshCw, CheckCircle2, XCircle } from "lucide-react";

export const Route = createFileRoute("/admin/inquiries")({
  head: () => ({
    meta: [{ title: "Inquiries — VORQEL Admin" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminInquiries,
});

type Inquiry = {
  id: string;
  name: string;
  project_type: string;
  description: string;
  budget: string;
  contact_method: string;
  contact_info: string;
  instagram_username: string | null;
  email_sent: boolean;
  created_at: string;
};

const STORAGE_KEY = "vorqel_admin_passcode";

function AdminInquiries() {
  const [passcode, setPasscode] = useState("");
  const [authed, setAuthed] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/public/list-inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ passcode: code }),
      });
      if (res.status === 401) {
        setAuthed(false);
        sessionStorage.removeItem(STORAGE_KEY);
        setError("Invalid passcode");
        return;
      }
      if (!res.ok) {
        setError("Failed to load inquiries");
        return;
      }
      const data = await res.json();
      setInquiries(data.inquiries ?? []);
      setAuthed(true);
      sessionStorage.setItem(STORAGE_KEY, code);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      setPasscode(saved);
      load(saved);
    }
  }, []);

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(passcode);
          }}
          className="w-full max-w-sm rounded-2xl border border-border bg-card/70 backdrop-blur p-8"
        >
          <div className="flex items-center gap-2 text-xs tracking-[0.3em] uppercase text-primary">
            <Lock className="h-3.5 w-3.5" /> Admin
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold">Inquiries</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enter your passcode to continue.</p>
          <input
            type="password"
            autoFocus
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Passcode"
            className="mt-6 w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
          />
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={loading || !passcode}
            className="mt-5 w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-glow transition disabled:opacity-50"
          >
            {loading ? "Checking..." : "Unlock"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div>
            <div className="text-xs tracking-[0.3em] uppercase text-primary">Admin</div>
            <h1 className="font-display text-2xl font-bold">Inquiries</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">{inquiries.length} total</span>
            <button
              onClick={() => load(passcode)}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs hover:border-primary/60 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={() => {
                sessionStorage.removeItem(STORAGE_KEY);
                setAuthed(false);
                setPasscode("");
              }}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {inquiries.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card/40 p-12 text-center text-muted-foreground">
            No inquiries yet.
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((q) => (
              <article
                key={q.id}
                className="rounded-2xl border border-border bg-card/60 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold">{q.name}</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(q.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Tag>{q.project_type}</Tag>
                    <Tag>{q.budget}</Tag>
                    <Tag>
                      {q.contact_method === "Instagram" ? (
                        <Instagram className="h-3 w-3" />
                      ) : (
                        <Mail className="h-3 w-3" />
                      )}
                      {q.contact_method}
                    </Tag>
                    <Tag>
                      {q.email_sent ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 text-green-500" /> Notified
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3 text-muted-foreground" /> Not sent
                        </>
                      )}
                    </Tag>
                  </div>
                </div>

                <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
                  <Field label="Contact">
                    {q.contact_method === "Email" ? (
                      <a
                        href={`mailto:${q.contact_info}`}
                        className="text-primary hover:underline break-all"
                      >
                        {q.contact_info}
                      </a>
                    ) : (
                      <a
                        href={`https://instagram.com/${(q.instagram_username ?? q.contact_info).replace(/^@+/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline break-all"
                      >
                        @{(q.instagram_username ?? q.contact_info).replace(/^@+/, "")}
                      </a>
                    )}
                  </Field>
                </div>

                <Field label="Description" className="mt-4">
                  <p className="whitespace-pre-wrap text-sm text-foreground/90">
                    {q.description}
                  </p>
                </Field>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1 text-[11px] uppercase tracking-wider text-muted-foreground">
      {children}
    </span>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-1">
        {label}
      </div>
      {children}
    </div>
  );
}
