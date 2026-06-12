import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Lock,
  Loader2,
  Plus,
  Trash2,
  Star,
  StarOff,
  Upload,
  Image as ImageIcon,
  GripVertical,
  Save,
  RefreshCw,
  MessageSquare,
  LogOut,
} from "lucide-react";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin — VORQEL" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPanel,
});

const KEY = "vorqel_admin_passcode";

type Project = {
  id: string;
  orientation: "vertical" | "horizontal";
  position: number;
  title: string;
  description: string;
  tag: string;
  tools_used: string[];
  video_url: string | null;
  storage_path: string | null;
  thumbnail_path: string | null;
  featured: boolean;
  updated_at: string;
};

function AdminPanel() {
  const [passcode, setPasscode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState<"vertical" | "horizontal" | null>(null);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? sessionStorage.getItem(KEY) : null;
    if (saved) setPasscode(saved);
  }, []);

  const api = useCallback(
    async (body: unknown) => {
      if (!passcode) throw new Error("No passcode");
      const res = await fetch("/api/public/admin-projects", {
        method: "POST",
        headers: { "content-type": "application/json", "x-admin-passcode": passcode },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        sessionStorage.removeItem(KEY);
        setPasscode(null);
        throw new Error("Unauthorized");
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Request failed");
      return data;
    },
    [passcode],
  );

  const refresh = useCallback(async () => {
    if (!passcode) return;
    setLoading(true);
    try {
      const data = await api({ action: "list" });
      setProjects(data.projects ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }, [api, passcode]);

  useEffect(() => {
    if (passcode) refresh();
  }, [passcode, refresh]);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/public/admin-projects", {
        method: "POST",
        headers: { "content-type": "application/json", "x-admin-passcode": input },
        body: JSON.stringify({ action: "list" }),
      });
      if (res.status === 401) {
        setError("Invalid passcode");
        return;
      }
      if (!res.ok) {
        setError("Could not connect");
        return;
      }
      sessionStorage.setItem(KEY, input);
      setPasscode(input);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    sessionStorage.removeItem(KEY);
    setPasscode(null);
    setInput("");
    setProjects([]);
  };

  if (!passcode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <form
          onSubmit={unlock}
          className="w-full max-w-sm rounded-2xl border border-border bg-card/70 backdrop-blur p-8"
        >
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="h-4 w-4" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold">Admin access</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enter your passcode to continue.</p>
          <input
            type="password"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Passcode"
            className="mt-6 w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
          />
          {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={loading || !input}
            className="mt-5 w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-glow transition disabled:opacity-50"
          >
            {loading ? "Checking…" : "Unlock"}
          </button>
        </form>
      </div>
    );
  }

  const grouped = {
    vertical: projects.filter((p) => p.orientation === "vertical"),
    horizontal: projects.filter((p) => p.orientation === "horizontal"),
  } as const;

  const createProject = async (orientation: "vertical" | "horizontal") => {
    setCreating(orientation);
    try {
      await api({
        action: "create",
        orientation,
        title: "New project",
        description: "",
        tag: orientation === "vertical" ? "Short Form" : "Long Form",
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setCreating(null);
    }
  };

  const reorder = async (orientation: "vertical" | "horizontal", orderedIds: string[]) => {
    // Optimistic update
    setProjects((prev) => {
      const others = prev.filter((p) => p.orientation !== orientation);
      const sameMap = new Map(prev.filter((p) => p.orientation === orientation).map((p) => [p.id, p]));
      const reordered = orderedIds
        .map((id, i) => {
          const it = sameMap.get(id);
          return it ? { ...it, position: i + 1 } : null;
        })
        .filter((x): x is Project => x !== null);
      return [...others, ...reordered];
    });
    try {
      await api({ action: "reorder", orientation, orderedIds });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reorder failed");
      await refresh();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 z-10 bg-background/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <div className="text-xs tracking-[0.3em] uppercase text-primary">Admin</div>
            <h1 className="font-display text-xl font-bold">Portfolio</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin/inquiries"
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs hover:border-primary/60 transition"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Inquiries
            </Link>
            <button
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs hover:border-primary/60 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs hover:border-destructive/60 transition"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-12">
        {error && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <p className="text-xs text-muted-foreground -mb-6">
          Tip: drag the handle on the left of any card to reorder. The public portfolio updates instantly.
        </p>

        {(["vertical", "horizontal"] as const).map((orientation) => (
          <SortableSection
            key={orientation}
            orientation={orientation}
            items={grouped[orientation]}
            creating={creating === orientation}
            onCreate={() => createProject(orientation)}
            onReorder={(ids) => reorder(orientation, ids)}
            passcode={passcode}
            onChange={refresh}
            api={api}
          />
        ))}
      </main>
    </div>
  );
}

function SortableSection({
  orientation,
  items,
  creating,
  onCreate,
  onReorder,
  passcode,
  onChange,
  api,
}: {
  orientation: "vertical" | "horizontal";
  items: Project[];
  creating: boolean;
  onCreate: () => void;
  onReorder: (orderedIds: string[]) => void;
  passcode: string;
  onChange: () => Promise<void> | void;
  api: (body: unknown) => Promise<{ project?: Project; ok?: boolean }>;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((x) => x.id === active.id);
    const newIndex = items.findIndex((x) => x.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(items, oldIndex, newIndex);
    onReorder(next.map((x) => x.id));
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-lg font-semibold capitalize">
          {orientation} projects
          <span className="ml-2 text-xs text-muted-foreground">({items.length})</span>
        </h2>
        <button
          onClick={onCreate}
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary-glow transition disabled:opacity-50"
        >
          {creating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          Add {orientation} project
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/30 p-10 text-center text-sm text-muted-foreground">
          No {orientation} projects yet. Click “Add {orientation} project” to create one.
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {items.map((p) => (
                <SortableProjectRow
                  key={p.id}
                  project={p}
                  passcode={passcode}
                  onChange={onChange}
                  api={api}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </section>
  );
}

function SortableProjectRow(props: {
  project: Project;
  passcode: string;
  onChange: () => Promise<void> | void;
  api: (body: unknown) => Promise<{ project?: Project; ok?: boolean }>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.project.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 20 : "auto",
  } as React.CSSProperties;

  return (
    <div ref={setNodeRef} style={style}>
      <ProjectRow {...props} dragHandle={{ attributes, listeners }} />
    </div>
  );
}

function ProjectRow({
  project,
  passcode,
  onChange,
  api,
  dragHandle,
}: {
  project: Project;
  passcode: string;
  onChange: () => Promise<void> | void;
  api: (body: unknown) => Promise<{ project?: Project; ok?: boolean }>;
  dragHandle: {
    attributes: React.HTMLAttributes<HTMLButtonElement>;
    listeners: Record<string, unknown> | undefined;
  };
}) {
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [tag, setTag] = useState(project.tag);
  const [tools, setTools] = useState((project.tools_used ?? []).join(", "));
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const thumbRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitle(project.title);
    setDescription(project.description);
    setTag(project.tag);
    setTools((project.tools_used ?? []).join(", "));
  }, [project.title, project.description, project.tag, project.tools_used]);

  const parsedTools = tools
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const originalTools = (project.tools_used ?? []).join("|");
  const dirty =
    title !== project.title ||
    description !== project.description ||
    tag !== project.tag ||
    parsedTools.join("|") !== originalTools;

  const save = async () => {
    setSaving(true);
    try {
      await api({
        action: "update",
        id: project.id,
        patch: { title, description, tag, tools_used: parsedTools },
      });
      await onChange();
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async () => {
    setBusy("featured");
    try {
      await api({ action: "toggle_featured", id: project.id });
      await onChange();
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    setBusy("delete");
    try {
      await api({ action: "delete", id: project.id });
      await onChange();
    } finally {
      setBusy(null);
    }
  };

  const uploadFile = async (kind: "video" | "thumbnail", file: File) => {
    setBusy(kind);
    try {
      const form = new FormData();
      form.append("slotId", project.id);
      form.append("kind", kind);
      form.append("file", file);
      const res = await fetch("/api/public/upload-portfolio-video", {
        method: "POST",
        headers: { "x-admin-passcode": passcode },
        body: form,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert((data as { error?: string }).error ?? "Upload failed");
        return;
      }
      await onChange();
    } finally {
      setBusy(null);
    }
  };

  return (
    <article className="rounded-2xl border border-border bg-card/60 p-5">
      <div className="flex gap-3">
        <button
          type="button"
          aria-label="Drag to reorder"
          {...dragHandle.attributes}
          {...(dragHandle.listeners as React.HTMLAttributes<HTMLButtonElement>)}
          className="shrink-0 flex h-8 w-6 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-background/60 cursor-grab active:cursor-grabbing touch-none"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="flex-1 flex flex-col md:flex-row gap-5 min-w-0">
          {/* Preview */}
          <div
            className={`${
              project.orientation === "vertical" ? "aspect-[9/16] w-32" : "aspect-video w-56"
            } shrink-0 overflow-hidden rounded-xl border border-border bg-background/40 relative`}
          >
            {project.video_url ? (
              <video
                src={project.video_url}
                muted
                playsInline
                preload="metadata"
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-[10px] text-muted-foreground">
                No video
              </div>
            )}
            {project.featured && (
              <div className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-primary/90 px-2 py-0.5 text-[9px] font-medium text-primary-foreground">
                <Star className="h-2.5 w-2.5 fill-current" /> Featured
              </div>
            )}
          </div>

          {/* Fields */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title"
                className="sm:col-span-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:outline-none focus:border-primary/60"
              />
              <input
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="Tag"
                className="rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:outline-none focus:border-primary/60"
              />
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              rows={2}
              className="w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:outline-none focus:border-primary/60"
            />
            <input
              value={tools}
              onChange={(e) => setTools(e.target.value)}
              placeholder="Tools used (comma separated) — e.g. DaVinci Resolve, Photoshop"
              className="w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:outline-none focus:border-primary/60"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={save}
                disabled={!dirty || saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary-glow transition disabled:opacity-40"
              >
                {saving ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Save className="h-3 w-3" />
                )}
                Save
              </button>

              <button
                onClick={() => videoRef.current?.click()}
                disabled={busy === "video"}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs hover:border-primary/60 transition disabled:opacity-40"
              >
                {busy === "video" ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Upload className="h-3 w-3" />
                )}
                {project.video_url ? "Replace video" : "Upload video"}
              </button>
              <input
                ref={videoRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) uploadFile("video", f);
                }}
              />

              <button
                onClick={() => thumbRef.current?.click()}
                disabled={busy === "thumbnail"}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs hover:border-primary/60 transition disabled:opacity-40"
              >
                {busy === "thumbnail" ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <ImageIcon className="h-3 w-3" />
                )}
                {project.thumbnail_path ? "Replace thumbnail" : "Upload thumbnail"}
              </button>
              <input
                ref={thumbRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) uploadFile("thumbnail", f);
                }}
              />

              <button
                onClick={toggleFeatured}
                disabled={busy === "featured"}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs hover:border-primary/60 transition disabled:opacity-40"
              >
                {project.featured ? (
                  <>
                    <StarOff className="h-3 w-3" /> Unfeature
                  </>
                ) : (
                  <>
                    <Star className="h-3 w-3" /> Feature
                  </>
                )}
              </button>

              <div className="ml-auto">
                <button
                  onClick={remove}
                  disabled={busy === "delete"}
                  aria-label="Delete"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border text-destructive hover:border-destructive/60 transition disabled:opacity-40"
                >
                  {busy === "delete" ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
