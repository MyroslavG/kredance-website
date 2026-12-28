"use client";

import { useLayoutEffect, useRef } from "react";

// The highlight is decorative. Selection, keyboard focus and links stay native.
export function useSelectionTrack<T extends HTMLElement>(selection: string) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const group = ref.current;
    if (!group) return;
    const active = group.querySelector<HTMLElement>(
      ':scope > [aria-pressed="true"], :scope > [aria-current="page"]',
    );
    if (!active) {
      group.removeAttribute("data-tracking-selection");
      return;
    }

    const place = () => {
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = active;
      if (!offsetWidth) return;
      group.style.setProperty("--selection-x", offsetLeft + "px");
      group.style.setProperty("--selection-y", offsetTop + "px");
      group.style.setProperty("--selection-width", offsetWidth + "px");
      group.style.setProperty("--selection-height", offsetHeight + "px");
      group.style.setProperty("--selection-radius", getComputedStyle(active).borderRadius);
      group.setAttribute("data-tracking-selection", "");
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(group);
    // Earlier pills can change width when fonts load or badge counts change.
    for (const child of group.children) observer.observe(child);
    return () => observer.disconnect();
  }, [selection]);

  return ref;
}
