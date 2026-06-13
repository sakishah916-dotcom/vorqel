import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { DndContext, PointerSensor, KeyboardSensor, useSensor, useSensors, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, Eye, GripVertical, Image as ImageIcon, Loader2, Lock, LogOut, MessageSquare, Plus, RotateCcw, Save, Send, Star, Trash2, Upload, X } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin — VORQEL" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminPanel,
});

const KEY = "vorqel_admin_passcode";
type Orientation = "vertical" | "horizontal";
type Project = {
  id: string;
  orientation: Orientation;
  position: number;
  title: string;
  description: string;
  tag: string;
  tools_used: string[];
  video_url: string | null;
  storage_path: string | null;
  thumbnail_path: string | null;
  thumbnail_url: string | null;
  featured: boolean;
  updated_at: string;
};

function AdminPanel() {
  const [passcode, setPasscode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasDraftChanges, setHasDraftChanges] = useState(false);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [creating, setCreating] = useState<Orientation | null>(null);

  useEffect(() => {
    const saved = typeof window === "undefined" ? null : sessionStorage.getItem(KEY);
    if (saved) setPasscode(saved);
  }, []);

  const api = useCallback(async (body: unknown) => {
    if (!passcode) throw new Error("No passcode");
    const response = await fetch("/api/public/admin-projects", { method: "POST", headers: { "content-type": "application/json", "x-admin-passcode": passcode }, body: JSON.stringify(body) });
    if (response.status === 401) {
      sessionStorage.removeItem(KEY);
      setPasscode(null);
      throw new Error("Unauthorized");
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Request failed");
    return data;
  }, [passcode]);

  const refresh = useCallback(async () => {
    if (!passcode) return;
    setLoading(true);
    try {
      const data = await api({ action: "list" });
      setProjects(data.projects ?? []);
      setHasDraftChanges(Boolean(data.hasDraftChanges));
      setPublishedAt(data.publishedAt ?? null);
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load projects");
    } finally {
      setLoading(false);
    }
  }, [api, passcode]);

  useEffect(() => { if (passcode) refresh(); }, [passcode, refresh]);

  const unlock = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/public/admin-projects", { method: "POST", headers: { "content-type": "application/json", "x-admin-passcode": input }, body: JSON.stringify({ action: "list" }) });
      if (!response.ok) return setError(response.status === 401 ? "Invalid passcode" : "Could not connect");
      sessionStorage.setItem(KEY, input);
      setPasscode(input);
    } finally { setLoading(false); }
  };

  const mutate = async (body: unknown) => {
    setLoading(true);
    try { await api(body); await refresh(); } catch (reason) { setError(reason instanceof Error ? reason.message : "Operation failed"); } finally { setLoading(false); }
  };

  const createProject = async (orientation: Orientation) => {
    setCreating(orientation);
    await mutate({ action: "create", orientation, title: "New project", description: "", tag: orientation === "vertical" ? "Short Form" : "Long Form" });
    setCreating(null);
  };

  const reorder = async (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return;
    const oldIndex = projects.findIndex((project) => project.id === event.active.id);
    const newIndex = projects.findIndex((project) => project.id === event.over?.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const moved = arrayMove(projects, oldIndex, newIndex).map((project, index) => ({ ...project, position: index + 1 }));
    setProjects(moved);
    try { await api({ action: "reorder", orderedIds: moved.map((project) => project.id) }); setHasDraftChanges(true); } catch { await refresh(); }
  };

  if (!passcode) return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <form onSubmit={unlock} className="w-full max-w-sm rounded-2xl border border-border bg-card/70 p-8">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Lock className="h-4 w-4" /></div>
        <h1 className="mt-4 font-display text-2xl font-bold">Admin access</h1>
        <p className="mt-1 text-sm text-muted-foreground">Enter your passcode to continue.</p>
        <input type="password" autoFocus value={input} onChange={(event) => setInput(event.target.value)} placeholder="Passcode" className="mt-6 w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm focus:outline-none focus:border-primary/60" />
        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
        <button type="submit" disabled={loading || !input} className="mt-5 w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground disabled:opacity-50">{loading ? "Checking…" : "Unlock"}</button>
      </form>
    </div>
  );

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div><div className="text-[10px] uppercase tracking-[0.3em] text-primary">Portfolio admin</div><h1 className="font-display text-xl font-bold">Project workspace</h1></div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin/inquiries" className="admin-control"><MessageSquare className="h-3.5 w-3.5" /> Inquiries</Link>
            <button onClick={() => setPreviewing(true)} className="admin-control"><Eye className="h-3.5 w-3.5" /> Preview</button>
            <button onClick={() => confirm("Are you sure you want to discard your unsaved changes?") && mutate({ action: "reset" })} disabled={!hasDraftChanges || loading} className="admin-control"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
            <button onClick={() => mutate({ action: "publish" })} disabled={!hasDraftChanges || loading} className="admin-primary"><Send className="h-3.5 w-3.5" /> Publish changes</button>
            <button onClick={() => { sessionStorage.removeItem(KEY); setPasscode(null); }} className="admin-control" aria-label="Sign out"><LogOut className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card/40 px-5 py-4">
          <div><p className="text-sm font-medium">{hasDraftChanges ? "Unpublished draft changes" : "Published portfolio is up to date"}</p><p className="mt-1 text-xs text-muted-foreground">{publishedAt ? `Last published ${new Date(publishedAt).toLocaleString()}` : "Not published yet"}</p></div>
          <div className="flex gap-2"><button onClick={() => createProject("vertical")} disabled={creating !== null} className="admin-control"><Plus className="h-3.5 w-3.5" /> Vertical</button><button onClick={() => createProject("horizontal")} disabled={creating !== null} className="admin-control"><Plus className="h-3.5 w-3.5" /> Horizontal</button></div>
        </div>
        {error && <div className="mb-5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}
        <p className="mb-4 text-xs text-muted-foreground">Drag any project to set the exact portfolio order. Featured projects stay above non-featured projects while preserving your manual order.</p>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={reorder}>
          <SortableContext items={projects.map((project) => project.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">{projects.map((project) => <SortableProject key={project.id} project={project} passcode={passcode} api={api} refresh={refresh} setPreviewing={setPreviewing} />)}</div>
          </SortableContext>
        </DndContext>
      </main>
      {previewing && <PreviewModal passcode={passcode} onClose={() => setPreviewing(false)} />}
    </div>
  );
}

function SortableProject({ project, passcode, api, refresh, setPreviewing }: { project: Project; passcode: string; api: (body: unknown) => Promise<unknown>; refresh: () => Promise<void>; setPreviewing: (open: boolean) => void }) {
  const sortable = useSortable({ id: project.id });
  const style = { transform: CSS.Transform.toString(sortable.transform), transition: sortable.transition, opacity: sortable.isDragging ? 0.55 : 1 };
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [tag, setTag] = useState(project.tag);
  const [tools, setTools] = useState(project.tools_used.join(", "));
  const [orientation, setOrientation] = useState<Orientation>(project.orientation);
  const [busy, setBusy] = useState(false);
  const videoRef = useRef<HTMLInputElement>(null);
  const thumbRef = useRef<HTMLInputElement>(null);

  const run = async (body: unknown) => { setBusy(true); try { await api(body); await refresh(); } finally { setBusy(false); } };
  const upload = async (kind: "video" | "thumbnail", file: File) => {
    setBusy(true);
    try {
      const form = new FormData(); form.append("slotId", project.id); form.append("kind", kind); form.append("file", file);
      const response = await fetch("/api/public/upload-portfolio-video", { method: "POST", headers: { "x-admin-passcode": passcode }, body: form });
      if (!response.ok) throw new Error("Upload failed");
      await refresh();
    } finally { setBusy(false); }
  };

  return (
    <article ref={sortable.setNodeRef} style={style} className="rounded-2xl border border-border bg-card/60 p-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <button type="button" {...sortable.attributes} {...sortable.listeners} className="admin-icon cursor-grab touch-none active:cursor-grabbing" aria-label="Move project"><GripVertical className="h-4 w-4" /></button>
        <div className={`${project.orientation === "vertical" ? "aspect-[9/16] w-20" : "aspect-video w-36"} relative shrink-0 overflow-hidden rounded-xl border border-border bg-background/50`}>
          {project.thumbnail_url ? <img src={project.thumbnail_url} alt="" className="absolute inset-0 h-full w-full object-cover" /> : project.video_url ? <video src={project.video_url} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0 flex items-center justify-center text-[10px] text-muted-foreground">No media</div>}
        </div>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-display font-semibold">{project.title}</h2><span className="admin-badge">{project.orientation}</span>{project.featured && <span className="admin-badge text-primary"><Star className="h-3 w-3 fill-current" /> Featured</span>}</div><p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{project.description || "No description"}</p></div>
        <div className="flex flex-wrap gap-2"><button onClick={() => setEditing((value) => !value)} className="admin-control">Edit</button><button onClick={() => run({ action: "duplicate", id: project.id })} className="admin-control"><Copy className="h-3.5 w-3.5" /> Duplicate</button><button onClick={() => run({ action: "toggle_featured", id: project.id })} className="admin-control"><Star className="h-3.5 w-3.5" /> {project.featured ? "Unfeature" : "Feature"}</button><button onClick={() => setPreviewing(true)} className="admin-control"><Eye className="h-3.5 w-3.5" /> Preview</button><button onClick={() => confirm(`Delete “${project.title}”?`) && run({ action: "delete", id: project.id })} className="admin-icon text-destructive" aria-label="Delete project"><Trash2 className="h-4 w-4" /></button></div>
      </div>
      {editing && <div className="mt-4 grid gap-3 border-t border-border pt-4 md:grid-cols-2"><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title" className="admin-input" /><select value={orientation} onChange={(event) => setOrientation(event.target.value as Orientation)} className="admin-input"><option value="vertical">Vertical</option><option value="horizontal">Horizontal</option></select><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Description" rows={3} className="admin-input md:col-span-2" /><input value={tag} onChange={(event) => setTag(event.target.value)} placeholder="Tag" className="admin-input" /><input value={tools} onChange={(event) => setTools(event.target.value)} placeholder="Tools used, comma separated" className="admin-input" /><div className="flex flex-wrap gap-2 md:col-span-2"><button onClick={() => run({ action: "update", id: project.id, patch: { title, description, tag, orientation, tools_used: tools.split(",").map((value) => value.trim()).filter(Boolean) } }).then(() => setEditing(false))} disabled={busy} className="admin-primary"><Save className="h-3.5 w-3.5" /> Save draft</button><button onClick={() => videoRef.current?.click()} className="admin-control"><Upload className="h-3.5 w-3.5" /> Replace video</button><button onClick={() => thumbRef.current?.click()} className="admin-control"><ImageIcon className="h-3.5 w-3.5" /> Replace thumbnail</button><input ref={videoRef} type="file" accept="video/mp4,video/quicktime,video/webm" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload("video", file); }} /><input ref={thumbRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload("thumbnail", file); }} /></div></div>}
    </article>
  );
}

function PreviewModal({ passcode, onClose }: { passcode: string; onClose: () => void }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/public/portfolio-slots?preview=true", { headers: { "x-admin-passcode": passcode } })
      .then((response) => response.json())
      .then((data) => setProjects(data.slots ?? []))
      .finally(() => setLoading(false));
  }, [passcode]);
  return <div className="fixed inset-0 z-50 overflow-y-auto bg-background"><div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-background/90 px-5 backdrop-blur"><div><span className="text-xs font-medium">Draft preview</span><span className="ml-2 text-[10px] text-muted-foreground">Private · unpublished</span></div><button onClick={onClose} className="admin-icon" aria-label="Close preview"><X className="h-4 w-4" /></button></div><div className="mx-auto max-w-6xl px-6 py-10"><h2 className="font-display text-3xl font-bold">Selected work</h2>{loading ? <div className="flex justify-center py-20"><Loader2 className="h-5 w-5 animate-spin" /></div> : <div className="mt-8 grid grid-cols-1 items-start gap-5 sm:grid-cols-6">{projects.map((project) => <div key={project.id} className={project.orientation === "vertical" ? "sm:col-span-2" : "sm:col-span-3"}><div className={`${project.orientation === "vertical" ? "aspect-[9/16]" : "aspect-video"} relative overflow-hidden rounded-2xl border border-border bg-card/40`}>{project.thumbnail_url ? <img src={project.thumbnail_url} alt={project.title} className="h-full w-full object-cover" /> : project.video_url ? <video src={project.video_url} muted playsInline controls className="h-full w-full object-cover" /> : null}</div><h3 className="mt-4 font-display text-lg font-semibold">{project.title}</h3><p className="mt-1 text-sm text-muted-foreground">{project.description}</p></div>)}</div>}</div></div>;
}