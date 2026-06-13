import { useEffect, useRef, useState } from "react";

/**
 * High-visibility cursor for fine pointers. The native cursor is only hidden
 * after both custom cursor elements are mounted and ready.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const pointer = window.matchMedia("(pointer: fine)");
    const syncPointer = () => setEnabled(pointer.matches);
    syncPointer();
    pointer.addEventListener("change", syncPointer);
    return () => pointer.removeEventListener("change", syncPointer);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      dot.dataset.visible = "true";
      ring.dataset.visible = "true";
      document.documentElement.classList.add("cursor-none-root");
    };

    const loop = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onOver = (e: MouseEvent) => {
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor], a, button, input, textarea, select, label",
      );
      const state = t ? "hover" : "default";
      dot.dataset.state = state;
      ring.dataset.state = state;
    };

    const onLeave = () => {
      dot.dataset.visible = "false";
      ring.dataset.visible = "false";
      document.documentElement.classList.remove("cursor-none-root");
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("cursor-none-root");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[200]">
      <div
        ref={ringRef}
        data-state="default"
        data-visible="false"
        className="vorqel-cursor-ring fixed left-0 top-0 rounded-full border will-change-transform"
      />
      <div
        ref={dotRef}
        data-state="default"
        data-visible="false"
        className="vorqel-cursor-dot fixed left-0 top-0 rounded-full bg-foreground will-change-transform"
      />
    </div>
  );
}
