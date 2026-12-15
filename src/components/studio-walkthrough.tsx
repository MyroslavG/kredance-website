"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, type PanInfo } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Inbox, Megaphone, PanelsTopLeft, Plus, RotateCcw, Send } from "lucide-react";
import styles from "./studio-home.module.css";

const sources = {
  website: {
    label: "Website",
    icon: PanelsTopLeft,
    example: "Website form",
    href: "/services/website-development",
    link: "Explore websites",
  },
  advertising: {
    label: "Advertising",
    icon: Megaphone,
    example: "Lead ad",
    href: "/services/advertisement-creation",
    link: "Explore advertising",
  },
};
const tools = {
  ...sources,
  followup: { label: "Follow-up", icon: Inbox },
};

type Source = keyof typeof sources;
type Tool = keyof typeof tools;
const toolOrder: Tool[] = ["website", "advertising", "followup"];

export function StudioWalkthrough() {
  const [source, setSource] = useState<Source | null>(null);
  const [followup, setFollowup] = useState(false);
  const [dragging, setDragging] = useState<Tool | null>(null);
  const [runs, setRuns] = useState(0);
  const sourceSlot = useRef<HTMLDivElement>(null);
  const deliverySlot = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const selected = source ? sources[source] : null;
  const SourceIcon = selected?.icon ?? Plus;
  const DestinationIcon = followup ? Inbox : Plus;
  const ready = Boolean(selected && followup);

  function connect(tool: Tool) {
    if (tool === "followup") {
      if (followup) return;
      setFollowup(true);
    } else {
      if (source === tool) return;
      setSource(tool);
    }
    setRuns(0);
  }

  function drop(tool: Tool, event: Event, { point }: PanInfo) {
    setDragging(null);
    if (event.type === "pointercancel") return;
    const target = tool === "followup" ? deliverySlot.current : sourceSlot.current;
    const rect = target?.getBoundingClientRect();
    const x = point.x - window.scrollX;
    const y = point.y - window.scrollY;
    if (rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      connect(tool);
    }
  }

  function reset() {
    setSource(null);
    setFollowup(false);
    setRuns(0);
  }

  return (
    <section className={styles.walkthrough} aria-labelledby="walkthrough-heading">
      <header className={styles.flowHeader}>
        <div>
          <h2 id="walkthrough-heading">From first visit to first enquiry</h2>
          <p>Drag or tap the cards to connect them.</p>
        </div>
        <button type="button" className={styles.resetFlow} aria-label="Reset demo" onClick={reset} disabled={!source && !followup}>
          <RotateCcw size={17} aria-hidden="true" />
        </button>
      </header>

      <div className={styles.flowTools} role="group" aria-label="Cards to connect">
        {toolOrder.map((tool) => {
          const { label, icon: Icon } = tools[tool];
          const connected = tool === "followup" ? followup : source === tool;
          return (
            <motion.button
              key={tool}
              type="button"
              className={styles.flowTool}
              data-tool={tool}
              data-dragging={dragging === tool || undefined}
              aria-pressed={connected}
              drag
              dragMomentum={false}
              dragSnapToOrigin
              onPointerDown={() => { dragged.current = false; }}
              onDragStart={() => {
                dragged.current = true;
                setDragging(tool);
              }}
              onDragEnd={(event, info) => drop(tool, event, info)}
              onClick={(event) => {
                if (event.detail === 0 || !dragged.current) connect(tool);
              }}
            >
              <span className={styles.toolIcon}><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>
              <span>{label}</span>
              {connected && <Check size={13} className={styles.toolCheck} aria-hidden="true" />}
            </motion.button>
          );
        })}
      </div>

      <div className={styles.flowBoard} data-ready={ready || undefined} role="group" aria-label="Enquiry route">
        <div ref={sourceSlot} className={styles.flowSlot} data-connected={Boolean(selected) || undefined}
          data-target={(dragging === "website" || dragging === "advertising") || undefined}>
          <SourceIcon size={19} strokeWidth={1.65} aria-hidden="true" />
          <span>Source</span>
          <strong>{selected?.example ?? "Website or ad"}</strong>
        </div>
        <div className={styles.flowWire} aria-hidden="true">
          <ArrowRight size={17} />
          {runs > 0 && <span key={runs} className={styles.flowPulse} />}
        </div>
        <div ref={deliverySlot} className={styles.flowSlot} data-connected={followup || undefined}
          data-target={dragging === "followup" || undefined}>
          <DestinationIcon size={19} strokeWidth={1.65} aria-hidden="true" />
          <span>Delivery</span>
          <strong>{followup ? "Team inbox" : "Follow-up"}</strong>
        </div>
      </div>

      <footer className={styles.flowFooter}>
        {selected && (
          <Link href={selected.href} data-placement="hero" className={styles.flowLink}>
            {selected.link}<ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        )}
        <button className={styles.runFlow} type="button" disabled={!ready} onClick={() => setRuns((value) => value + 1)}>
          <Send size={16} aria-hidden="true" />
          {runs > 0 ? "Run again" : "Run demo"}
        </button>
      </footer>
      <div role="status">
        {runs > 0 && (
          <div className={styles.sampleEnquiry} key={runs}>
            <span className={styles.sampleIcon}><Check size={16} aria-hidden="true" /></span>
            <span><strong>Sample enquiry delivered</strong><small>{selected?.example} → Team inbox</small></span>
          </div>
        )}
      </div>
    </section>
  );
}
