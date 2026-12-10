import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="w-full max-w-md border border-border bg-card p-8 studio-shadow">
        <p className="font-mono-spec text-xs text-muted-foreground">404</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
          This frame isn&apos;t in the cut.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or moved to another route.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow"
          >
            Back to VORQEL
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="w-full max-w-md border border-border bg-card p-8 studio-shadow">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          This page didn&apos;t load cleanly
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Something failed while rendering this view. Retry the request or return to the main
          portfolio.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-glow cursor-pointer"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-border-strong bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#F4F3EE" },
      { title: "VORQEL — AbdulRahman | High-Retention Video Editing & Motion Graphics" },
      {
        name: "description",
        content:
          "VORQEL (AbdulRahman) edits high-retention Reels, Shorts, and custom motion graphics for creators, founders, and brands. Delivered in 48–72 hours. Claim a free 3-second hook test.",
      },
      { name: "author", content: "AbdulRahman" },
      {
        property: "og:title",
        content: "VORQEL — High-Retention Video Editing & Motion Graphics",
      },
      {
        property: "og:description",
        content:
          "Reels, Shorts, and custom motion graphics engineered for watch time and delivered in 48–72 hours. Claim a free 3-second hook test.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "VORQEL — High-Retention Video Editing & Motion Graphics",
      },
      {
        name: "twitter:description",
        content:
          "Reels, Shorts, and custom motion graphics engineered for watch time and delivered in 48–72 hours.",
      },
      {
        property: "og:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/351c892d-efd1-4858-8757-1ee0e593a3d5/id-preview-cb184b69--572f95f4-6c8e-4254-81f9-67a91a13b639.lovable.app-1781077449658.png",
      },
      {
        name: "twitter:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/351c892d-efd1-4858-8757-1ee0e593a3d5/id-preview-cb184b69--572f95f4-6c8e-4254-81f9-67a91a13b639.lovable.app-1781077449658.png",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Chivo+Mono:wght@400;500;600&family=Hanken+Grotesk:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Ctrl + Alt + V -> open admin
      if (e.ctrlKey && e.altKey && (e.key === "v" || e.key === "V")) {
        e.preventDefault();
        router.navigate({ to: "/admin" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </QueryClientProvider>
    </MotionConfig>
  );
}
