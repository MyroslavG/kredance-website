import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { estimateAdBudget } from "../src/lib/ad-budget";

const assumptions = { costPerLead: 30, closeRate: 10, monthlyFees: 200 };

describe("advertising budget calculator", () => {
  it("uses the full campaign cost and preserves the guide's 30-day example", () => {
    const scenario = estimateAdBudget({ ...assumptions, mode: "spend", monthlySpend: 600 });
    assert.deepEqual(scenario, {
      monthlySpend: 600, dailySpend: 20, leads: 20, customers: 2, totalBudget: 800, acquisitionCost: 400,
    });
    assert.deepEqual(estimateAdBudget({ ...assumptions, mode: "goal", targetCustomers: 2 }), scenario);
  });

  it("rounds goal-mode enquiries up before calculating the required budget", () => {
    const estimate = estimateAdBudget({ ...assumptions, mode: "goal", targetCustomers: 2, closeRate: 15, costPerLead: 25, monthlyFees: 50 });
    assert.ok(estimate);
    assert.equal(estimate.leads, 14);
    assert.equal(estimate.monthlySpend, 350);
    assert.equal(estimate.totalBudget, 400);
    assert.equal(estimate.customers, 2.1);
    assert.equal(estimate.acquisitionCost, 400 / 2.1);
  });

  it("keeps fractional estimates and leaves CAC unavailable with zero customers", () => {
    const estimate = estimateAdBudget({ ...assumptions, mode: "spend", monthlySpend: 15 });
    assert.equal(estimate?.leads, 0.5);
    assert.equal(estimate?.customers, 0.05);
    assert.equal(estimate?.acquisitionCost, 4300);
    assert.equal(estimateAdBudget({ ...assumptions, mode: "spend", monthlySpend: 0 })?.acquisitionCost, null);
    assert.equal(estimateAdBudget({ ...assumptions, mode: "spend", monthlySpend: 100, closeRate: 0 })?.acquisitionCost, null);
  });

  it("rejects invalid, nonfinite and impossible inputs", () => {
    const valid = { ...assumptions, mode: "spend" as const, monthlySpend: 600 };
    for (const overrides of [
      { monthlySpend: -1 }, { costPerLead: 0 }, { costPerLead: NaN },
      { closeRate: -1 }, { closeRate: 101 }, { monthlyFees: -5 },
      { monthlySpend: Infinity }, { monthlySpend: Number.MAX_VALUE, costPerLead: Number.MIN_VALUE },
    ]) assert.equal(estimateAdBudget({ ...valid, ...overrides }), null);
    assert.equal(estimateAdBudget({ ...assumptions, mode: "goal", targetCustomers: 0 }), null);
    assert.equal(estimateAdBudget({ ...assumptions, mode: "goal", targetCustomers: 1.5 }), null);
    assert.equal(estimateAdBudget({ ...assumptions, mode: "goal", targetCustomers: 1, closeRate: 0 }), null);
  });
});
