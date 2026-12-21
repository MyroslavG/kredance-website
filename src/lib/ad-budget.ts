type AdBudgetAssumptions = {
  costPerLead: number;
  closeRate: number;
  monthlyFees: number;
};

type AdBudgetInput = AdBudgetAssumptions & (
  | { mode: "spend"; monthlySpend: number }
  | { mode: "goal"; targetCustomers: number }
);

export function estimateAdBudget(input: AdBudgetInput) {
  const { costPerLead, closeRate, monthlyFees } = input;
  if (
    !Number.isFinite(costPerLead) || costPerLead <= 0 ||
    !Number.isFinite(closeRate) || closeRate < 0 || closeRate > 100 ||
    !Number.isFinite(monthlyFees) || monthlyFees < 0
  ) return null;

  let monthlySpend: number;
  let leads: number;
  if (input.mode === "goal") {
    if (!Number.isSafeInteger(input.targetCustomers) || input.targetCustomers < 1 || closeRate === 0) return null;
    leads = Math.ceil((input.targetCustomers * 100) / closeRate);
    if (!Number.isSafeInteger(leads)) return null;
    monthlySpend = leads * costPerLead;
  } else {
    if (!Number.isFinite(input.monthlySpend) || input.monthlySpend < 0) return null;
    monthlySpend = input.monthlySpend;
    leads = monthlySpend / costPerLead;
  }

  const customers = leads * (closeRate / 100);
  const totalBudget = monthlySpend + monthlyFees;
  const acquisitionCost = customers > 0 ? totalBudget / customers : null;
  if (![monthlySpend, leads, customers, totalBudget, acquisitionCost ?? 0].every(Number.isFinite)) return null;

  return {
    monthlySpend,
    dailySpend: monthlySpend / 30,
    leads,
    customers,
    totalBudget,
    acquisitionCost,
  };
}
