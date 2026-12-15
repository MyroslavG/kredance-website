"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Inbox, Mail, Megaphone, PanelsTopLeft, Plus, RotateCcw } from "lucide-react";
import styles from "./studio-home.module.css";

const sources = {
  website: {
    label: "Website",
    icon: PanelsTopLeft,
    channel: "Website form",
    headline: "Have a project in mind?",
    subject: "Website enquiry",
    message: "I’d like a quote for a website redesign.",
    href: "/services/website-development",
    link: "Explore websites",
  },
  advertising: {
    label: "Advertising",
    icon: Megaphone,
    channel: "Lead ad",
    headline: "Ready for more enquiries?",
    subject: "Advertising enquiry",
    message: "Could you help us get more leads?",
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
type Delivery = "idle" | "sending" | "delivered";
const toolOrder: Tool[] = ["website", "advertising", "followup"];

export function StudioWalkthrough() {
  const [source, setSource] = useState<Source>("website");
  const [followup, setFollowup] = useState(true);
  const [dragging, setDragging] = useState<Tool | null>(null);
  const [delivery, setDelivery] = useState<Delivery>("idle");
  const sourceSlot = useRef<HTMLDivElement>(null);
  const deliverySlot = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const selected = sources[source];
  const SourceIcon = selected.icon;
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (delivery !== "sending") return;
    const timer = window.setTimeout(() => setDelivery("delivered"), reduceMotion ? 0 : 620);
    return () => window.clearTimeout(timer);
  }, [delivery, reduceMotion]);

  function connect(tool: Tool) {
    if (tool === "followup") {
      if (followup) return;
      setFollowup(true);
    } else {
      if (source === tool) return;
      setSource(tool);
    }
    setDelivery("idle");
  }

  function select(tool: Tool) {
    if (tool === "followup" && followup) {
      setFollowup(false);
      setDelivery("idle");
      return;
    }
    connect(tool);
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
    setSource("website");
    setFollowup(true);
    setDelivery("idle");
  }

  return (
    <section className={styles.walkthrough} aria-labelledby="walkthrough-heading">
      <header className={styles.flowHeader}>
        <h2 id="walkthrough-heading">From first visit to first enquiry</h2>
        <p>Drag or tap a card, then send a sample enquiry.</p>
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
                if (event.detail === 0 || !dragged.current) select(tool);
              }}
            >
              <span className={styles.toolIcon}><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>
              <span>{label}</span>
              {connected && <Check size={13} className={styles.toolCheck} aria-hidden="true" />}
            </motion.button>
          );
        })}
      </div>

      <div className={styles.flowBoard} data-ready={followup || undefined} role="group" aria-label="Enquiry route">
        <div ref={sourceSlot} className={styles.flowSlot} data-connected
          data-target={(dragging === "website" || dragging === "advertising") || undefined}>
          <div className={styles.sourcePreview} key={source} data-source={source}>
            <div className={styles.panelBar}>
              <SourceIcon size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>{selected.channel}</span>
            </div>
            <div className={styles.sourceContent}>
              <strong>{selected.headline}</strong>
              <button
                type="button"
                className={styles.runFlow}
                disabled={!followup || delivery === "sending"}
                onClick={() => setDelivery("sending")}
              >
                {delivery === "sending" ? "Sending…" : delivery === "delivered" ? "Send again" : "Send sample"}
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div className={styles.flowWire} aria-hidden="true">
          <ArrowRight size={15} />
          {delivery === "sending" && <span className={styles.flowPacket}><Mail size={14} /></span>}
        </div>
        <div ref={deliverySlot} className={styles.flowSlot} data-connected={followup || undefined}
          data-target={dragging === "followup" || undefined}>
          <div className={styles.panelBar}>
            <Inbox size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>Team inbox</span>
            {delivery === "delivered" && <Check size={14} className={styles.inboxCheck} aria-hidden="true" />}
          </div>
          <div className={styles.inboxContent} role="status">
            {delivery === "delivered" ? (
              <div className={styles.sampleEnquiry}>
                <strong>{selected.subject}</strong>
                <p>{selected.message}</p>
              </div>
            ) : (
              <div className={styles.inboxEmpty}>
                {followup ? <Mail size={21} aria-hidden="true" /> : <Plus size={21} aria-hidden="true" />}
                <span>{!followup ? "Connect Follow-up" : delivery === "sending" ? "On its way…" : "Waiting for an enquiry"}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className={styles.flowFooter}>
        <Link href={selected.href} data-placement="hero" className={styles.flowLink}>
          {selected.link}<ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <button type="button" className={styles.resetFlow} aria-label="Reset demo" onClick={reset}
          disabled={source === "website" && followup && delivery === "idle"}>
          <RotateCcw size={17} aria-hidden="true" />
        </button>
      </footer>
    </section>
  );
}
