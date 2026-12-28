"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

type Props = ComponentPropsWithoutRef<"section"> & { effect: "magnet" | "spotlight" };

export function HomePointer({ effect, ...props }: Props) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const host = section.current!;
    const surface = effect === "magnet" ? host.querySelector<HTMLElement>('[data-placement="hero"]') : host;
    if (!surface) return;
    const target = surface;

    const query = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;

    function reset() {
      cancelAnimationFrame(frame);
      if (effect === "magnet") {
        target.style.removeProperty("--pointer-x");
        target.style.removeProperty("--pointer-y");
      }
      target.removeAttribute("data-tracking");
    }

    function track(event: PointerEvent) {
      if (event.pointerType !== "mouse" || !query.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = target.getBoundingClientRect();
        let x = event.clientX - rect.left;
        let y = event.clientY - rect.top;
        if (effect === "magnet") {
          x -= rect.width / 2;
          y -= rect.height / 2;
          const pull = Math.min(.08, 6 / Math.max(1, Math.hypot(x, y)));
          x *= pull;
          y *= pull;
        }
        target.style.setProperty("--pointer-x", x + "px");
        target.style.setProperty("--pointer-y", y + "px");
        target.setAttribute("data-tracking", "");
      });
    }

    target.addEventListener("pointermove", track);
    target.addEventListener("pointerleave", reset);
    target.addEventListener("pointercancel", reset);
    target.addEventListener("focus", reset);
    query.addEventListener("change", reset);
    return () => {
      reset();
      target.removeEventListener("pointermove", track);
      target.removeEventListener("pointerleave", reset);
      target.removeEventListener("pointercancel", reset);
      target.removeEventListener("focus", reset);
      query.removeEventListener("change", reset);
    };
  }, [effect]);

  return <section ref={section} data-effect={effect} {...props} />;
}
