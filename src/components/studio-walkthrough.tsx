"use client";

import { useState } from "react";
import Link from "next/link";
import { PanelsTopLeft, Megaphone, MessageSquare, ArrowUpRight } from "lucide-react";
import styles from "./studio-home.module.css";

const steps = [
  {
    label: "Website",
    icon: PanelsTopLeft,
    title: "Give people a reason to stay.",
    text: "Show your best work, explain what you do and make it easy to ask for a quote.",
    href: "/services/website-development",
    link: "Explore websites",
  },
  {
    label: "Advertising",
    icon: Megaphone,
    title: "Reach people ready to enquire.",
    text: "Put a clear offer in front of the right people on Facebook or Google.",
    href: "/services/advertisement-creation",
    link: "Explore advertising",
  },
  {
    label: "Follow-up",
    icon: MessageSquare,
    title: "Get the details to your team.",
    text: "Send enquiries to the inbox or app you already check, with the details you need to respond.",
    href: "/portfolio/roofing-lead-generation",
    link: "See a lead handoff",
  },
] as const;

export function StudioWalkthrough() {
  const [selected, setSelected] = useState(0);
  const step = steps[selected];

  return (
    <section className={styles.walkthrough} aria-labelledby="walkthrough-heading">
      <h2 id="walkthrough-heading">From first visit to first enquiry</h2>
      <div className={styles.steps} role="group" aria-label="Explore each step">
        {steps.map(({ label, icon: Icon }, index) => (
          <button
            key={label}
            type="button"
            aria-controls="studio-step-details"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            <Icon size={19} strokeWidth={1.65} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <div className={styles.stepDetails} id="studio-step-details">
        <div aria-live="polite">
          <div key={step.label} className={styles.stepText}>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </div>
        </div>
        <Link href={step.href} data-placement="hero" className={styles.textLink}>
          {step.link}
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
