import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { isValidPasscode } from "@/lib/admin.server";

const BUCKET = "portfolio-videos";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

type Action =
  | { action: "list" }
  | {
      action: "create";
      orientation: "vertical" | "horizontal";
      title?: string;
      description?: string;
      tag?: string;
    }
  | {
      action: "update";
      id: string;
      patch: Partial<{
        title: string;
        description: string;
        tag: string;
        featured: boolean;
        orientation: "vertical" | "horizontal";
        tools_used: string[];
      }>;
    }
  | { action: "delete"; id: string }
  | { action: "reorder"; orientation: "vertical" | "horizontal"; orderedIds: string[] }
  | { action: "toggle_featured"; id: string };

export const Route = createFileRoute("/api/public/admin-projects")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const passcode = request.headers.get("x-admin-passcode");
        if (!isValidPasscode(passcode)) return json({ error: "Unauthorized" }, 401);

        let body: Action;
        try {
          body = (await request.json()) as Action;
        } catch {
          return json({ error: "Invalid JSON" }, 400);
        }

        switch (body.action) {
          case "list": {
            const { data, error } = await supabaseAdmin
              .from("portfolio_slots")
              .select("*")
              .order("featured", { ascending: false })
              .order("orientation", { ascending: false })
              .order("position", { ascending: true });
            if (error) return json({ error: error.message }, 500);
            return json({ projects: data ?? [] });
          }

          case "create": {
            if (!["vertical", "horizontal"].includes(body.orientation)) {
              return json({ error: "Invalid orientation" }, 400);
            }
            const { data: maxRow } = await supabaseAdmin
              .from("portfolio_slots")
              .select("position")
              .eq("orientation", body.orientation)
              .order("position", { ascending: false })
              .limit(1)
              .maybeSingle();
            const nextPosition = (maxRow?.position ?? 0) + 1;
            const { data, error } = await supabaseAdmin
              .from("portfolio_slots")
              .insert({
                orientation: body.orientation,
                position: nextPosition,
                title: body.title?.slice(0, 200) ?? "Untitled project",
                description: body.description?.slice(0, 1000) ?? "",
                tag: body.tag?.slice(0, 80) ?? "",
              })
              .select()
              .single();
            if (error) return json({ error: error.message }, 500);
            return json({ project: data });
          }

          case "update": {
            const patch = body.patch ?? {};
            const safe: {
              updated_at: string;
              title?: string;
              description?: string;
              tag?: string;
              featured?: boolean;
              orientation?: "vertical" | "horizontal";
              tools_used?: string[];
            } = { updated_at: new Date().toISOString() };
            if (typeof patch.title === "string") safe.title = patch.title.slice(0, 200);
            if (typeof patch.description === "string")
              safe.description = patch.description.slice(0, 1000);
            if (typeof patch.tag === "string") safe.tag = patch.tag.slice(0, 80);
            if (typeof patch.featured === "boolean") safe.featured = patch.featured;
            if (patch.orientation && ["vertical", "horizontal"].includes(patch.orientation))
              safe.orientation = patch.orientation;
            if (Array.isArray(patch.tools_used))
              safe.tools_used = patch.tools_used
                .map((t) => String(t).trim().slice(0, 60))
                .filter(Boolean)
                .slice(0, 12);
            const { data, error } = await supabaseAdmin
              .from("portfolio_slots")
              .update(safe)
              .eq("id", body.id)
              .select()
              .single();
            if (error) return json({ error: error.message }, 500);
            return json({ project: data });
          }


          case "toggle_featured": {
            const { data: cur } = await supabaseAdmin
              .from("portfolio_slots")
              .select("featured")
              .eq("id", body.id)
              .maybeSingle();
            if (!cur) return json({ error: "Not found" }, 404);
            const { data, error } = await supabaseAdmin
              .from("portfolio_slots")
              .update({ featured: !cur.featured, updated_at: new Date().toISOString() })
              .eq("id", body.id)
              .select()
              .single();
            if (error) return json({ error: error.message }, 500);
            return json({ project: data });
          }

          case "delete": {
            const { data: existing } = await supabaseAdmin
              .from("portfolio_slots")
              .select("storage_path, thumbnail_path")
              .eq("id", body.id)
              .maybeSingle();
            const paths = [existing?.storage_path, existing?.thumbnail_path].filter(
              (p): p is string => Boolean(p),
            );
            if (paths.length) {
              await supabaseAdmin.storage.from(BUCKET).remove(paths);
            }
            const { error } = await supabaseAdmin
              .from("portfolio_slots")
              .delete()
              .eq("id", body.id);
            if (error) return json({ error: error.message }, 500);
            return json({ ok: true });
          }

          case "reorder": {
            if (!Array.isArray(body.orderedIds) || body.orderedIds.length === 0) {
              return json({ error: "orderedIds required" }, 400);
            }
            for (let i = 0; i < body.orderedIds.length; i++) {
              const id = body.orderedIds[i];
              if (typeof id !== "string") continue;
              await supabaseAdmin
                .from("portfolio_slots")
                .update({ position: i + 1, updated_at: new Date().toISOString() })
                .eq("id", id)
                .eq("orientation", body.orientation);
            }
            return json({ ok: true });
          }

          default:
            return json({ error: "Unknown action" }, 400);
        }
      },
    },
  },
});
