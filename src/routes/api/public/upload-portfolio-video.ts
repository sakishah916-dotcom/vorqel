import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { isValidPasscode } from "@/lib/admin.server";

const BUCKET = "portfolio-videos";
const MAX_BYTES = 200 * 1024 * 1024; // 200 MB
const ALLOWED_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm"]);
const ALLOWED_SLOTS = new Set(["v1", "v2", "v3", "h1", "h2"]);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/public/upload-portfolio-video")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const passcode = request.headers.get("x-admin-passcode");
        if (!isValidPasscode(passcode)) {
          return json({ error: "Unauthorized" }, 401);
        }

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return json({ error: "Invalid form data" }, 400);
        }

        const slotId = String(form.get("slotId") ?? "");
        const file = form.get("file");

        if (!ALLOWED_SLOTS.has(slotId)) {
          return json({ error: "Invalid slot" }, 400);
        }
        if (!(file instanceof File)) {
          return json({ error: "Missing file" }, 400);
        }
        if (file.size === 0 || file.size > MAX_BYTES) {
          return json({ error: "File too large (max 200 MB)" }, 400);
        }
        if (!ALLOWED_TYPES.has(file.type)) {
          return json({ error: "Only MP4, MOV, or WebM accepted" }, 400);
        }

        // Look up existing slot for replacement
        const { data: existing, error: fetchErr } = await supabaseAdmin
          .from("portfolio_slots")
          .select("storage_path")
          .eq("id", slotId)
          .maybeSingle();

        if (fetchErr || !existing) {
          return json({ error: "Slot not found" }, 404);
        }

        // Delete previous file (best effort)
        if (existing.storage_path) {
          await supabaseAdmin.storage.from(BUCKET).remove([existing.storage_path]);
        }

        const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
        const safeExt = ext.length <= 5 ? ext : "mp4";
        const path = `${slotId}/${Date.now()}.${safeExt}`;

        const arrayBuffer = await file.arrayBuffer();
        const { error: uploadErr } = await supabaseAdmin.storage
          .from(BUCKET)
          .upload(path, arrayBuffer, {
            contentType: file.type,
            upsert: true,
          });

        if (uploadErr) {
          console.error("Storage upload failed:", uploadErr);
          return json({ error: "Upload failed" }, 500);
        }

        const { error: updateErr } = await supabaseAdmin
          .from("portfolio_slots")
          .update({
            storage_path: path,
            video_url: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", slotId);

        if (updateErr) {
          console.error("Slot update failed:", updateErr);
          return json({ error: "Update failed" }, 500);
        }

        const { data: signed } = await supabaseAdmin.storage
          .from(BUCKET)
          .createSignedUrl(path, 60 * 60 * 24 * 7);

        return json({ success: true, url: signed?.signedUrl ?? null });
      },
    },
  },
});
