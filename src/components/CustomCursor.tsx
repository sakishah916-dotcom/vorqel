import { useEffect, useRef, useState } from "react";

/**
 * Premium custom cursor: small white dot + soft purple ring.
 * Hover state: ring expands. Video hover: shows "VIEW" label.
 * Targets are tagged with data-cursor="hover" | "video".
 * Disabled on touch devices.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const stateRef = useRef<"default" | "hover" | "video">("default");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);

    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
    };

    const loop = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      label.style.transform = `translate3d(${ringX}px, ${ringY + 36}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const apply = (state: "default" | "hover" | "video", text?: string) => {
      if (stateRef.current === state) return;
      stateRef.current = state;
      ring.dataset.state = state;
      label.dataset.state = state;
      if (text) label.textContent = text;
    };

    const onOver = (e: MouseEvent) => {
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor], a, button, input, textarea, select, label",
      );
      if (!t) {
        apply("default");
        return;
      }
      const kind = t.getAttribute("data-cursor");
      if (kind === "video") apply("video", "VIEW");
      else apply("hover");
    };

    const onLeave = () => apply("default");

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    document.documentElement.classList.add("cursor-none-root");
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("cursor-none-root");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[200]">
      <div
        ref={ringRef}
        data-state="default"
        className="vorqel-cursor-ring fixed left-0 top-0 rounded-full border will-change-transform"
      />
      <div
        ref={dotRef}
        className="vorqel-cursor-dot fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-foreground will-change-transform"
      />
      <div
        ref={labelRef}
        data-state="default"
        className="vorqel-cursor-label fixed left-0 top-0 font-display text-[10px] font-medium tracking-[0.25em] text-foreground will-change-transform"
      />
    </div>
  );
}
