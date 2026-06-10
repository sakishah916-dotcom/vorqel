import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { isValidPasscode } from "@/lib/admin.server";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/public/list-inquiries")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { passcode?: string };
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON" }, 400);
        }
        if (!isValidPasscode(body.passcode)) {
          return json({ error: "Unauthorized" }, 401);
        }

        const { data, error } = await supabaseAdmin
          .from("contact_submissions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(500);

        if (error) {
          console.error("List inquiries failed:", error);
          return json({ error: "Could not load" }, 500);
        }

        return json({ inquiries: data ?? [] });
      },
    },
  },
});
