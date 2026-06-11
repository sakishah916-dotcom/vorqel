import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BUCKET = "portfolio-videos";
const SIGNED_URL_TTL = 60 * 60 * 24 * 7; // 7 days

export const Route = createFileRoute("/api/public/portfolio-slots")({
  server: {
    handlers: {
      GET: async () => {
        const { data: slots, error } = await supabaseAdmin
          .from("portfolio_slots")
          .select("id, orientation, position, title, description, tag, video_url, storage_path, updated_at")
          .order("orientation", { ascending: false })
          .order("position", { ascending: true });

        if (error) {
          return new Response(
            JSON.stringify({ error: "Failed to load slots" }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }

        const withUrls = await Promise.all(
          (slots ?? []).map(async (slot) => {
            let url: string | null = null;
            if (slot.storage_path) {
              const { data: signed } = await supabaseAdmin.storage
                .from(BUCKET)
                .createSignedUrl(slot.storage_path, SIGNED_URL_TTL);
              url = signed?.signedUrl ?? null;
            }
            // Strip storage_path from public response to avoid leaking
            // private bucket object paths.
            const { storage_path: _omit, ...safe } = slot;
            return { ...safe, video_url: url };
          }),
        );

        return new Response(JSON.stringify({ slots: withUrls }), {
          status: 200,
          headers: {
            "content-type": "application/json",
            "cache-control": "no-store",
          },
        });
      },
    },
  },
});
