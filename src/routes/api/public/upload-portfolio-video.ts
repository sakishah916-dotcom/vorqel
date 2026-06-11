import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { isValidPasscode } from "@/lib/admin.server";

const BUCKET = "portfolio-videos";
const MAX_VIDEO_BYTES = 200 * 1024 * 1024; // 200 MB
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_VIDEO = new Set(["video/mp4", "video/quicktime", "video/webm"]);
const ALLOWED_IMAGE = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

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
        if (!isValidPasscode(passcode)) return json({ error: "Unauthorized" }, 401);

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return json({ error: "Invalid form data" }, 400);
        }

        const slotId = String(form.get("slotId") ?? "");
        const kind = String(form.get("kind") ?? "video"); // "video" | "thumbnail"
        const file = form.get("file");

        if (!slotId || slotId.length > 64 || !/^[a-zA-Z0-9_-]+$/.test(slotId)) {
          return json({ error: "Invalid slot" }, 400);
        }
        if (!(file instanceof File)) return json({ error: "Missing file" }, 400);

        const isVideo = kind === "video";
        const allowed = isVideo ? ALLOWED_VIDEO : ALLOWED_IMAGE;
        const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;

        if (file.size === 0 || file.size > maxBytes) {
          return json({ error: `File too large (max ${maxBytes / 1024 / 1024} MB)` }, 400);
        }
        if (!allowed.has(file.type)) {
          return json(
            { error: isVideo ? "Only MP4, MOV, or WebM accepted" : "Only JPG, PNG, WebP, AVIF accepted" },
            400,
          );
        }

        const { data: existing, error: fetchErr } = await supabaseAdmin
          .from("portfolio_slots")
          .select("storage_path, thumbnail_path")
          .eq("id", slotId)
          .maybeSingle();

        if (fetchErr || !existing) return json({ error: "Slot not found" }, 404);

        const prevPath = isVideo ? existing.storage_path : existing.thumbnail_path;
        if (prevPath) {
          await supabaseAdmin.storage.from(BUCKET).remove([prevPath]);
        }

        const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || (isVideo ? "mp4" : "jpg");
        const safeExt = ext.length <= 5 ? ext : isVideo ? "mp4" : "jpg";
        const folder = isVideo ? slotId : `thumbs/${slotId}`;
        const path = `${folder}/${Date.now()}.${safeExt}`;

        const arrayBuffer = await file.arrayBuffer();
        const { error: uploadErr } = await supabaseAdmin.storage
          .from(BUCKET)
          .upload(path, arrayBuffer, { contentType: file.type, upsert: true });

        if (uploadErr) {
          console.error("Storage upload failed:", uploadErr);
          return json({ error: "Upload failed" }, 500);
        }

        const update: {
          updated_at: string;
          storage_path?: string;
          video_url?: string | null;
          thumbnail_path?: string;
        } = { updated_at: new Date().toISOString() };
        if (isVideo) {
          update.storage_path = path;
          update.video_url = null;
        } else {
          update.thumbnail_path = path;
        }

        const { error: updateErr } = await supabaseAdmin
          .from("portfolio_slots")
          .update(update)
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
