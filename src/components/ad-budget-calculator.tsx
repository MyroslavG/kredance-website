"use client";

import { useSelectionTrack } from "./use-selection-track";
import { useLayoutEffect, useRef, useState } from "react";
import { estimateAdBudget } from "@/lib/ad-budget";
import styles from "./ad-budget-calculator.module.css";

const example = {
  monthlySpend: "600",
  targetCustomers: "2",
  costPerLead: "30",
  closeRate: "10",
  monthlyFees: "200",
};
type CalculatorField = {
  key: keyof typeof example;
  label: string;
  min: number;
  max?: number;
  step: number | "any";
  help: string;
};

const currencyFormat = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const countFormat = new Intl.NumberFormat("en-CA", { maximumFractionDigits: 2 });

function parseAmount(value: string) {
  return value.trim() === "" ? NaN : Number(value);
}

function displayCount(value: number) {
  return value > 0 && value < 0.01 ? "< 0.01" : countFormat.format(value);
}

function displayCurrency(value: number) {
  return value > 0 && value < 0.01 ? "< $0.01" : currencyFormat.format(value);
}

export function AdBudgetCalculator() {
  const [mode, setMode] = useState<"spend" | "goal">("spend");
  const selectionRef = useSelectionTrack<HTMLDivElement>(mode);
  const [values, setValues] = useState(example);

  const fields: CalculatorField[] = [
    mode === "spend"
      ? { key: "monthlySpend", label: "Monthly ad spend (CAD)", min: 0, step: "any", help: "Your planned media spend over 30 days." }
      : { key: "targetCustomers", label: "Target paying customers", min: 1, step: 1, help: "The number of new customers you want in 30 days." },
    { key: "costPerLead", label: "Estimated cost per lead (CAD)", min: 0.01, step: "any", help: "How much media spend one enquiry costs." },
    { key: "closeRate", label: "Enquiry-to-customer rate (%)", min: mode === "goal" ? 0.01 : 0, max: 100, step: "any", help: "The percentage of all enquiries that become paying customers." },
    { key: "monthlyFees", label: "Other campaign costs (CAD)", min: 0, step: "any", help: "Include setup, management and tools for this period. Enter 0 if none." },
  ];

  const assumptions = {
    costPerLead: parseAmount(values.costPerLead),
    closeRate: parseAmount(values.closeRate),
    monthlyFees: parseAmount(values.monthlyFees),
  };
  const invalidFields = fields.filter((field) => {
    const value = parseAmount(values[field.key]);
    return !Number.isFinite(value) || value < field.min ||
      (field.max !== undefined && value > field.max) ||
      (field.key === "targetCustomers" && !Number.isSafeInteger(value));
  });
  const estimate = invalidFields.length === 0
    ? estimateAdBudget(mode === "spend"
      ? { ...assumptions, mode, monthlySpend: parseAmount(values.monthlySpend) }
      : { ...assumptions, mode, targetCustomers: parseAmount(values.targetCustomers) })
    : null;

  return (
    <div className={styles.calculator} data-clarity-mask="true">
      <div className={styles.controls}>
        <div ref={selectionRef} data-track-selection="mode" className={styles.modeSwitch} role="group" aria-label="Budget calculation method">
          <button type="button" aria-pressed={mode === "spend"} onClick={() => setMode("spend")}>Start with a budget</button>
          <button type="button" aria-pressed={mode === "goal"} onClick={() => setMode("goal")}>Start with a goal</button>
        </div>
        <p className={styles.controlNote}>Edit the example amounts with your own campaign assumptions. All amounts are in Canadian dollars.</p>
        <fieldset className={styles.fields}>
          <legend className="sr-only">Campaign assumptions</legend>
          {fields.map((field) => {
            const invalid = invalidFields.includes(field);
            const id = `ad-budget-${field.key}`;
            return (
              <div key={field.key} className={styles.field}>
                <label htmlFor={id}>{field.label}</label>
                <input
                  id={id}
                  type="number"
                  inputMode={field.key === "targetCustomers" ? "numeric" : "decimal"}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={values[field.key]}
                  aria-invalid={invalid || undefined}
                  aria-describedby={`${id}-help`}
                  onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
                />
                <p id={`${id}-help`} className={styles.fieldHelp}>{invalid
                  ? field.key === "targetCustomers"
                    ? "Enter a positive whole number."
                    : field.max !== undefined
                      ? `Enter a number between ${field.min} and ${field.max}.`
                      : `Enter a number of at least ${field.min}.`
                  : field.help}</p>
              </div>
            );
          })}
        </fieldset>
        <button className={styles.reset} type="button" onClick={() => setValues(example)}>Reset example numbers</button>
      </div>

      <div className={styles.results} aria-live="polite" aria-atomic="true">
        <h3 className={styles.resultTitle}>Your 30-day estimate</h3>
        {estimate ? (
          <>
            <dl className={styles.primaryResult}>
              <dt>Total campaign budget</dt>
              <dd><BudgetTotal value={estimate.totalBudget} /></dd>
            </dl>
            <dl className={styles.resultList}>
              <div><dt>{mode === "goal" ? "Required ad spend" : "Ad spend"}</dt><dd>{displayCurrency(estimate.monthlySpend)}</dd></div>
              <div><dt>Average daily ad spend</dt><dd>{displayCurrency(estimate.dailySpend)}</dd></div>
              <div><dt>{mode === "goal" ? "Enquiries to aim for" : "Estimated enquiries"}</dt><dd>{displayCount(estimate.leads)}</dd></div>
              <div><dt>Estimated paying customers</dt><dd>{displayCount(estimate.customers)}</dd></div>
              <div className={styles.costResult}><dt>Cost per acquired customer</dt><dd>{estimate.acquisitionCost === null ? "—" : displayCurrency(estimate.acquisitionCost)}</dd></div>
            </dl>
            <p className={styles.resultNote}>{estimate.acquisitionCost === null
              ? "Use a positive ad budget and conversion rate to estimate customer acquisition cost."
              : "Includes your entered campaign costs. Estimated customers can be fractional because this is a planning model."}</p>
          </>
        ) : (
          <p className={styles.resultNote}>Enter valid assumptions to see your estimate. A customer goal also needs a positive conversion rate.</p>
        )}
        <p className={styles.disclaimer}>Illustrative estimates before taxes. Actual enquiries, sales and campaign costs vary.</p>
      </div>
    </div>
  );
}

// Only the final amount is exposed to the live region, even during rapid edits.
function BudgetTotal({ value }: { value: number }) {
  const amount = displayCurrency(value);
  const current = useRef<HTMLSpanElement>(null);
  const outgoing = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);

  useLayoutEffect(() => {
    const old = previous.current;
    previous.current = value;
    const before = displayCurrency(old);
    const prior = outgoing.current;
    const next = current.current;
    if (!prior || !next || before === amount || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The previous amount is decorative and never enters the live region.
    const direction = value < old ? -1 : 1;
    const timing = { duration: 170, easing: "cubic-bezier(.2,.8,.25,1)" };
    prior.dataset.amount = before;
    const leave = prior.animate([
      { translate: "0 0", opacity: 1 },
      { translate: `0 ${-direction * 100}%`, opacity: 0 },
    ], timing);
    const enter = next.animate([
      { translate: `0 ${direction * 100}%`, opacity: .4 },
      { translate: "0 0", opacity: 1 },
    ], timing);
    return () => {
      leave.cancel();
      enter.cancel();
      delete prior.dataset.amount;
    };
  }, [amount, value]);

  return (
    <span className={styles.totalWindow}>
      <span aria-hidden="true" ref={outgoing} />
      <span ref={current}>{amount}</span>
    </span>
  );
}
