"use client";

import { useEffect, useRef, useState } from "react";
import { CopyFeedback } from "./copy-feedback";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { siteConfig } from "@/lib/site";
import {
  websiteAuditChecks,
  summarizeWebsiteAudit,
  type AuditAnswer,
  type WebsiteAuditAnswers,
} from "@/lib/website-audit";
import styles from "./website-audit.module.css";

const answerOptions: { value: AuditAnswer; label: string }[] = [
  { value: "yes", label: "Yes, I checked this" },
  { value: "needs-work", label: "Needs work" },
  { value: "unsure", label: "Not sure yet" },
];

export function WebsiteAudit() {
  const [answers, setAnswers] = useState<WebsiteAuditAnswers>({});
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const summary = summarizeWebsiteAudit(answers);
  const check = websiteAuditChecks[step];

  useEffect(() => {
    if (focusHeading.current) {
      heading.current?.focus();
      focusHeading.current = false;
    }
  }, [step]);

  function goToStep(nextStep: number) {
    focusHeading.current = true;
    setCopyStatus("");
    setDirection(Math.sign(nextStep - step));
    setStep(nextStep);
  }

  function restart() {
    setAnswers({});
    goToStep(0);
  }

  async function copyPlan() {
    const plan = [
      "My website audit action plan",
      `${summary.confirmed} of ${summary.total} checks confirmed, ${summary.needsWork.length} need work, ${summary.unsure.length} to verify.`,
      "",
      ...summary.needsWork.map((item) => `Fix — ${item.label}\n${item.fix}\n`),
      ...summary.unsure.map((item) => `Verify — ${item.label}\n${item.verify}\n`),
      ...(summary.confirmed === summary.total ? ["Retest after website updates and keep a regular record of enquiries and customer feedback."] : []),
      `Source: ${siteConfig.url}/guides/website-audit-tool`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(plan);
      setCopyStatus("Action plan copied.");
    } catch {
      setCopyStatus("Could not copy the plan. You can select and copy the recommendations in your action plan.");
    }
  }

  return (
    <div className={styles.audit} data-clarity-mask="true">
      {check ? (
        <div className={styles.questionLayout}>
          <div className={styles.questionCard}>
            <div className={styles.progressHeader}>
              <span>Question {step + 1} of {summary.total}</span>
              <span>{summary.answered} answered</span>
            </div>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-label="Audit progress"
              aria-valuemin={0}
              aria-valuemax={summary.total}
              aria-valuenow={summary.answered}
            >
              <span style={{ width: `${summary.answered * 100 / summary.total}%` }} />
            </div>
            <div key={check.id} className={styles.stepContent} data-direction={direction}>
              <h2 ref={heading} tabIndex={-1} className={styles.question}>{check.question}</h2>
              <p id="audit-question-help" className={styles.help}>{check.help}</p>
              <fieldset className={styles.options} aria-describedby="audit-question-help">
                <legend className="sr-only">{check.question}</legend>
                {answerOptions.map((option) => (
                  <label key={option.value} className={styles.option}>
                    <input
                      type="radio"
                      name={`audit-${check.id}`}
                      value={option.value}
                      checked={answers[check.id] === option.value}
                      onChange={() => setAnswers((current) => ({ ...current, [check.id]: option.value }))}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </fieldset>
            </div>
            <div className={styles.controls}>
              <button type="button" className={styles.secondary} disabled={step === 0} onClick={() => goToStep(step - 1)}>
                <ArrowLeft size={17} aria-hidden="true" /> Back
              </button>
              <button type="button" className={`studio-button ${styles.next}`} disabled={!answers[check.id]} onClick={() => goToStep(step + 1)}>
                {step === summary.total - 1 ? "See my results" : "Next question"}
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
          <aside className={styles.overview} aria-label="Audit checks">
            <h3>Your website checklist</h3>
            <ol>
              {websiteAuditChecks.map((item, index) => (
                <li key={item.id} aria-current={index === step ? "step" : undefined}>
                  <span className={styles.checkMarker} aria-hidden="true">{answers[item.id] ? <Check size={14} /> : index + 1}</span>
                  <span>{item.label}</span>
                  {answers[item.id] && <span className="sr-only">Answered</span>}
                </li>
              ))}
            </ol>
          </aside>
        </div>
      ) : (
        <div className={styles.resultsLayout} data-direction={direction}>
          <div className={styles.scoreCard}>
            <h2 ref={heading} tabIndex={-1}>Your website audit</h2>
            <p className={styles.score}>{summary.confirmed}<span> / {summary.total}</span></p>
            <p className={styles.scoreLabel}>Checks you confirmed</p>
            <dl className={styles.breakdown}>
              <div><dt>Confirmed</dt><dd>{summary.confirmed}</dd></div>
              <div><dt>Needs work</dt><dd>{summary.needsWork.length}</dd></div>
              <div><dt>Still to verify</dt><dd>{summary.unsure.length}</dd></div>
            </dl>
            <p className={styles.resultNote}>Your answers determine this checklist. A score is simply the number of checks you confirmed.</p>
            <div className={styles.resultButtons}>
              <button type="button" className={`studio-button ${styles.copyButton}`} onClick={copyPlan}><CopyFeedback copied={copyStatus === "Action plan copied."} size={17} clipboard /> Copy action plan</button>
              <button type="button" className={styles.lightTextButton} onClick={() => goToStep(summary.total - 1)}>Change answers</button>
              <button type="button" className={styles.lightTextButton} onClick={restart}><RotateCcw size={15} aria-hidden="true" /> Start again</button>
            </div>
            <p role="status" className={styles.copyStatus}>{copyStatus}</p>
          </div>
          <div className={styles.actionPlan}>
            <h3>Your action plan</h3>
            {summary.needsWork.length > 0 && (
              <section aria-label="Fix first">
                <h4>Fix first</h4>
                <ol>
                  {summary.needsWork.map((item) => (
                    <li key={item.id}><strong>{item.label}</strong><p>{item.fix}</p></li>
                  ))}
                </ol>
              </section>
            )}
            {summary.unsure.length > 0 && (
              <section aria-label="Verify next">
                <h4>Verify next</h4>
                <ol>
                  {summary.unsure.map((item) => (
                    <li key={item.id}><strong>{item.label}</strong><p>{item.verify}</p></li>
                  ))}
                </ol>
              </section>
            )}
            {summary.confirmed === summary.total && (
              <p className={styles.completeMessage}>You confirmed all eight checks. Retest after website updates and keep a regular record of enquiries and customer feedback.</p>
            )}
            <div className={styles.reviewCallout}>
              <strong>Want a second set of eyes?</strong>
              <p>Share your site with Kredance and we’ll send three practical improvements within one business day.</p>
              <Link href="/contact?service=website-development&intent=review#inquiry-form" className="studio-button" data-placement="cta">Get a free website review <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
