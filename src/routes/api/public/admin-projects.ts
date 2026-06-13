import { createFileRoute } from "@tanstack/react-router";
import { isValidPasscode } from "@/lib/admin.server";

const BUCKET = "portfolio-videos";
const URL_TTL = 60 * 60 * 24 * 7;

type Orientation = "vertical" | "horizontal";
type ProjectPatch = Partial<{
  title: string;
  description: string;
  tag: string;
  featured: boolean;
  orientation: Orientation;
  tools_used: string[];
}>;
type Action =
  | { action: "list" }
  | { action: "create"; orientation: Orientation; title?: string; description?: string; tag?: string }
  | { action: "update"; id: string; patch: ProjectPatch }
  | { action: "delete"; id: string }
  | { action: "duplicate"; id: string }
  | { action: "reorder"; orderedIds: string[] }
  | { action: "toggle_featured"; id: string }
  | { action: "publish" }
  | { action: "reset" };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

function ordered<T extends { featured: boolean; position: number }>(projects: T[]) {
  return [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) || a.position - b.position);
}

export const Route = createFileRoute("/api/public/admin-projects")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isValidPasscode(request.headers.get("x-admin-passcode"))) {
          return json({ error: "Unauthorized" }, 401);
        }
        let body: Action;
        try {
          body = (await request.json()) as Action;
        } catch {
          return json({ error: "Invalid JSON" }, 400);
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const listDraft = async () => {
          const { data, error } = await supabaseAdmin.from("portfolio_slots").select("*").order("featured", { ascending: false }).order("position", { ascending: true });
          if (error) throw error;
          return Promise.all(ordered(data ?? []).map(async (project) => {
            const [video, thumbnail] = await Promise.all([
              project.storage_path ? supabaseAdmin.storage.from(BUCKET).createSignedUrl(project.storage_path, URL_TTL) : null,
              project.thumbnail_path ? supabaseAdmin.storage.from(BUCKET).createSignedUrl(project.thumbnail_path, URL_TTL) : null,
            ]);
            return { ...project, video_url: video?.data?.signedUrl ?? project.video_url, thumbnail_url: thumbnail?.data?.signedUrl ?? null };
          }));
        };

        try {
          if (body.action === "list") {
            const [projects, publication] = await Promise.all([
              listDraft(),
              supabaseAdmin.from("portfolio_publications").select("projects, published_at").eq("id", true).maybeSingle(),
            ]);
            const published = Array.isArray(publication.data?.projects) ? publication.data.projects : [];
            const draftSafe = projects.map(({ thumbnail_url: _thumbnail, ...project }) => ({
              ...project,
              video_url: project.storage_path ? null : project.video_url,
            }));
            return json({ projects, publishedAt: publication.data?.published_at ?? null, hasDraftChanges: JSON.stringify(draftSafe) !== JSON.stringify(published) });
          }

          if (body.action === "create") {
            if (!(["vertical", "horizontal"] as string[]).includes(body.orientation)) return json({ error: "Invalid orientation" }, 400);
            const { data: last } = await supabaseAdmin.from("portfolio_slots").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
            const { data, error } = await supabaseAdmin.from("portfolio_slots").insert({ orientation: body.orientation, position: (last?.position ?? 0) + 1, title: body.title?.slice(0, 200) ?? "Untitled project", description: body.description?.slice(0, 1000) ?? "", tag: body.tag?.slice(0, 80) ?? "" }).select().single();
            if (error) throw error;
            return json({ project: data });
          }

          if (body.action === "update") {
            const patch = body.patch ?? {};
            const safe: ProjectPatch & { updated_at: string } = { updated_at: new Date().toISOString() };
            if (typeof patch.title === "string") safe.title = patch.title.slice(0, 200);
            if (typeof patch.description === "string") safe.description = patch.description.slice(0, 1000);
            if (typeof patch.tag === "string") safe.tag = patch.tag.slice(0, 80);
            if (typeof patch.featured === "boolean") safe.featured = patch.featured;
            if (patch.orientation && (["vertical", "horizontal"] as string[]).includes(patch.orientation)) safe.orientation = patch.orientation;
            if (Array.isArray(patch.tools_used)) safe.tools_used = patch.tools_used.map((tool) => String(tool).trim().slice(0, 60)).filter(Boolean).slice(0, 12);
            const { data, error } = await supabaseAdmin.from("portfolio_slots").update(safe).eq("id", body.id).select().single();
            if (error) throw error;
            return json({ project: data });
          }

          if (body.action === "toggle_featured") {
            const { data: current } = await supabaseAdmin.from("portfolio_slots").select("featured").eq("id", body.id).maybeSingle();
            if (!current) return json({ error: "Project not found" }, 404);
            const { error } = await supabaseAdmin.from("portfolio_slots").update({ featured: !current.featured, updated_at: new Date().toISOString() }).eq("id", body.id);
            if (error) throw error;
            return json({ ok: true });
          }

          if (body.action === "duplicate") {
            const { data: source, error: sourceError } = await supabaseAdmin.from("portfolio_slots").select("*").eq("id", body.id).single();
            if (sourceError) throw sourceError;
            const all = await listDraft();
            const sourceIndex = all.findIndex((project) => project.id === body.id);
            const { id: _id, updated_at: _updated, ...copy } = source;
            const { data: duplicate, error } = await supabaseAdmin.from("portfolio_slots").insert({ ...copy, title: `${source.title} Copy`, position: source.position + 1 }).select().single();
            if (error) throw error;
            const ids = all.map((project) => project.id);
            ids.splice(sourceIndex + 1, 0, duplicate.id);
            await Promise.all(ids.map((id, index) => supabaseAdmin.from("portfolio_slots").update({ position: index + 1 }).eq("id", id)));
            return json({ project: duplicate });
          }

          if (body.action === "delete") {
            const { error } = await supabaseAdmin.from("portfolio_slots").delete().eq("id", body.id);
            if (error) throw error;
            const remaining = await listDraft();
            await Promise.all(remaining.map((project, index) => supabaseAdmin.from("portfolio_slots").update({ position: index + 1 }).eq("id", project.id)));
            return json({ ok: true });
          }

          if (body.action === "reorder") {
            if (!Array.isArray(body.orderedIds) || body.orderedIds.some((id) => typeof id !== "string")) return json({ error: "Invalid project order" }, 400);
            const { data: existing, error } = await supabaseAdmin.from("portfolio_slots").select("id");
            if (error) throw error;
            const ids = new Set((existing ?? []).map((project) => project.id));
            if (body.orderedIds.length !== ids.size || body.orderedIds.some((id) => !ids.has(id))) return json({ error: "Project order is incomplete" }, 400);
            await Promise.all(body.orderedIds.map((id, index) => supabaseAdmin.from("portfolio_slots").update({ position: index + 1, updated_at: new Date().toISOString() }).eq("id", id)));
            return json({ ok: true });
          }

          if (body.action === "publish") {
            const { data, error } = await supabaseAdmin.from("portfolio_slots").select("*").order("featured", { ascending: false }).order("position", { ascending: true });
            if (error) throw error;
            const publishedAt = new Date().toISOString();
            const { error: publishError } = await supabaseAdmin.from("portfolio_publications").upsert({ id: true, projects: ordered(data ?? []), published_at: publishedAt });
            if (publishError) throw publishError;
            return json({ ok: true, publishedAt });
          }

          if (body.action === "reset") {
            const { data, error } = await supabaseAdmin.from("portfolio_publications").select("projects").eq("id", true).single();
            if (error) throw error;
            const projects = Array.isArray(data.projects) ? data.projects : [];
            const { error: deleteError } = await supabaseAdmin.from("portfolio_slots").delete().not("id", "is", null);
            if (deleteError) throw deleteError;
            if (projects.length > 0) {
              const { error: restoreError } = await supabaseAdmin.from("portfolio_slots").insert(projects as never[]);
              if (restoreError) throw restoreError;
            }
            return json({ ok: true });
          }

          return json({ error: "Unknown action" }, 400);
        } catch (error) {
          console.error("Admin portfolio request failed", error);
          return json({ error: "Portfolio operation failed" }, 500);
        }
      },
    },
  },
});