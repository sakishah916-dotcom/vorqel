import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const PROJECT_TYPES = new Set([
  "Short-form Content",
  "Motion Graphics",
  "YouTube Editing",
  "Other",
]);
const BUDGETS = new Set([
  "Under $100",
  "$100–300",
  "$300–500",
  "$500–1000",
  "$1000+",
]);
const CONTACT_METHODS = new Set(["Email", "Instagram"]);
const PROJECT_GOALS = new Set([
  "Grow Audience",
  "Increase Engagement",
  "Improve Retention",
  "Promote Product or Service",
  "Build Personal Brand",
  "Other",
]);

export const Route = createFileRoute("/api/public/submit-contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: Record<string, unknown>;
        try {
          body = await request.json();
        } catch {
          return json({ error: "Invalid JSON" }, 400);
        }

        const name = String(body.name ?? "").trim();
        const projectType = String(body.projectType ?? "").trim();
        const projectGoal = String(body.projectGoal ?? "").trim();
        const description = String(body.description ?? "").trim();
        const budget = String(body.budget ?? "").trim();
        const contactMethod = String(body.contactMethod ?? "").trim();
        const contactInfo = String(body.contactInfo ?? "").trim();

        if (
          !name ||
          !projectType ||
          !projectGoal ||
          !description ||
          !budget ||
          !contactMethod ||
          !contactInfo
        ) {
          return json({ error: "Missing fields" }, 400);
        }
        if (
          name.length > 100 ||
          description.length > 1500 ||
          contactInfo.length > 200
        ) {
          return json({ error: "Inputs too long" }, 400);
        }
        if (!PROJECT_TYPES.has(projectType)) return json({ error: "Invalid project type" }, 400);
        if (!PROJECT_GOALS.has(projectGoal)) return json({ error: "Invalid project goal" }, 400);
        if (!BUDGETS.has(budget)) return json({ error: "Invalid budget" }, 400);
        if (!CONTACT_METHODS.has(contactMethod)) return json({ error: "Invalid contact method" }, 400);

        const instagramUsername =
          contactMethod === "Instagram"
            ? contactInfo.replace(/^@+/, "").slice(0, 100)
            : null;

        const { data: inserted, error: insertErr } = await supabaseAdmin
          .from("contact_submissions")
          .insert({
            name,
            project_type: projectType,
            project_goal: projectGoal,
            description,
            budget,
            contact_method: contactMethod,
            contact_info: contactInfo,
            instagram_username: instagramUsername,
          })
          .select("id")
          .single();

        if (insertErr) {
          console.error("Insert failed:", insertErr);
          return json({ error: "Could not save submission" }, 500);
        }

        // Best-effort email notification via Resend (if configured).
        const resendKey = process.env.RESEND_API_KEY;
        const notifyTo = "theeditrommofficial@gmail.com";
        if (resendKey) {
          try {
            const subject = `New Project Inquiry — ${name}`;
            const lines = [
              `Name: ${name}`,
              `Project Type: ${projectType}`,
              `Project Goal: ${projectGoal}`,
              `Budget: ${budget}`,
              `Preferred Contact: ${contactMethod}`,
              `Contact Info: ${contactInfo}`,
              ...(instagramUsername ? [`Instagram: @${instagramUsername}`] : []),
              ``,
              `Project Description:`,
              description,
            ];
            const text = lines.join("\n");
            const html = `<div style="font-family:Inter,Arial,sans-serif;color:#111;line-height:1.6">
              <h2 style="margin:0 0 12px">New Project Inquiry</h2>
              <p><strong>Name:</strong> ${escapeHtml(name)}</p>
              <p><strong>Project Type:</strong> ${escapeHtml(projectType)}</p>
              <p><strong>Project Goal:</strong> ${escapeHtml(projectGoal)}</p>
              <p><strong>Budget:</strong> ${escapeHtml(budget)}</p>
              <p><strong>Preferred Contact:</strong> ${escapeHtml(contactMethod)}</p>
              <p><strong>Contact Info:</strong> ${escapeHtml(contactInfo)}</p>
              ${instagramUsername ? `<p><strong>Instagram:</strong> @${escapeHtml(instagramUsername)}</p>` : ""}
              <p style="margin-top:16px"><strong>Description:</strong></p>
              <p style="white-space:pre-wrap">${escapeHtml(description)}</p>
            </div>`;

            const resp = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${resendKey}`,
              },
              body: JSON.stringify({
                from: "VORQEL Inquiries <onboarding@resend.dev>",
                to: [notifyTo],
                reply_to: contactMethod === "Email" ? contactInfo : undefined,
                subject,
                text,
                html,
              }),
            });

            if (resp.ok) {
              await supabaseAdmin
                .from("contact_submissions")
                .update({ email_sent: true })
                .eq("id", inserted.id);
            } else {
              console.error("Resend send failed:", resp.status, await resp.text());
            }
          } catch (e) {
            console.error("Email send error:", e);
          }
        }

        return json({ success: true });
      },
    },
  },
});

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
