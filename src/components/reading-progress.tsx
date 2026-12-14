"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { isPrivateWorkspacePath } from "@/lib/portal/shared";

export function ReadingProgress() {
  const pathname = usePathname();
  if (isPrivateWorkspacePath(pathname)) return null;
  return <PageProgress key={pathname} />;
}

function PageProgress() {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const root = document.documentElement;
      const available = root.scrollHeight - root.clientHeight;
      const progress = available > 1 ? window.scrollY / available : 0;
      setPercent(Math.floor(Math.min(1, Math.max(0, progress + 0.001)) * 100));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="site-progress-track" aria-hidden="true">
        <div style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
      <div className="site-progress-dock" data-start={percent === 0}>
        <span
          role="progressbar"
          aria-label="Page reading progress"
          aria-valuenow={percent}
        >
          {percent}% <span className="site-progress-caption">read</span>
        </span>
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => {
            document.getElementById("site-home-link")?.focus({ preventScroll: true });
            window.scrollTo({ top: 0 });
          }}
        >
          <ArrowUp size={15} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
