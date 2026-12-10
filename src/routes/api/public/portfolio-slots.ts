import { createFileRoute } from "@tanstack/react-router";
import { isValidPasscode } from "@/lib/admin.server";

const BUCKET = "portfolio-videos";
const SIGNED_URL_TTL = 60 * 60 * 24 * 7; // 7 days

export const Route = createFileRoute("/api/public/portfolio-slots")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const preview = url.searchParams.get("preview") === "true";

        // Local development fallback: when SUPABASE_SERVICE_ROLE_KEY is absent locally,
        // proxy published public slots from the live deployment so real videos render in preview.
        if (!preview && (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)) {
          try {
            const upstream = await fetch("https://vorqel.lovable.app/api/public/portfolio-slots", {
              headers: { accept: "application/json" },
            });
            if (upstream.ok) {
              const data = await upstream.text();
              return new Response(data, {
                status: 200,
                headers: { "content-type": "application/json", "cache-control": "no-store" },
              });
            }
          } catch {
            // Fall through to normal error handling if offline
          }
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        if (preview && !isValidPasscode(request.headers.get("x-admin-passcode"))) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
        }

        let slots: Array<Record<string, unknown>> = [];
        let error: { message: string } | null = null;
        if (preview) {
          const result = await supabaseAdmin
            .from("portfolio_slots")
            .select("id, orientation, position, title, description, tag, tools_used, video_url, storage_path, thumbnail_path, featured, updated_at")
            .order("featured", { ascending: false })
            .order("position", { ascending: true });
          slots = result.data ?? [];
          error = result.error;
        } else {
          const result = await supabaseAdmin
            .from("portfolio_publications")
            .select("projects")
            .eq("id", true)
            .maybeSingle();
          slots = Array.isArray(result.data?.projects) ? result.data.projects as Array<Record<string, unknown>> : [];
          error = result.error;
        }

        if (error) {
          return new Response(JSON.stringify({ error: "Failed to load slots" }), {
            status: 500,
            headers: { "content-type": "application/json" },
          });
        }

        const withUrls = await Promise.all(
          slots.map(async (slot) => {
            let url: string | null = typeof slot.video_url === "string" ? slot.video_url : null;
            if (typeof slot.storage_path === "string") {
              const { data: signed } = await supabaseAdmin.storage
                .from(BUCKET)
                .createSignedUrl(slot.storage_path, SIGNED_URL_TTL);
              url = signed?.signedUrl ?? null;
            }
            let thumb: string | null = null;
            if (typeof slot.thumbnail_path === "string") {
              const { data: signed } = await supabaseAdmin.storage
                .from(BUCKET)
                .createSignedUrl(slot.thumbnail_path, SIGNED_URL_TTL);
              thumb = signed?.signedUrl ?? null;
            }
            const { storage_path: _o, thumbnail_path: _t, ...safe } = slot;
            return {
              ...safe,
              tools_used: Array.isArray(slot.tools_used) ? slot.tools_used : [],
              video_url: url,
              thumbnail_url: thumb,
            };
          }),
        );

        return new Response(JSON.stringify({ slots: withUrls }), {
          status: 200,
          headers: { "content-type": "application/json", "cache-control": "no-store" },
        });
      },
    },
  },
});
