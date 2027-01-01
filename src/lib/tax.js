// Indian income tax for Tax Year 2026-27 (1 Apr 2026 - 31 Mar 2027), Income-tax Act, 2025.
// Update this file when a Budget changes the rates.
export const TAX_YEAR = '2026-27';

const LAKH = 1e5;
const CRORE = 1e7;
const CESS = 0.04;

// [upper limit, rate]
const NEW_SLABS = [
  [4 * LAKH, 0], [8 * LAKH, 0.05], [12 * LAKH, 0.1], [16 * LAKH, 0.15],
  [20 * LAKH, 0.2], [24 * LAKH, 0.25], [Infinity, 0.3],
];

const oldSlabs = (ageGroup) => {
  const exempt = { below60: 2.5, senior: 3, superSenior: 5 }[ageGroup] * LAKH;
  return [[exempt, 0], [5 * LAKH, 0.05], [10 * LAKH, 0.2], [Infinity, 0.3]];
};

const slabTax = (income, slabs) => {
  let tax = 0;
  let lower = 0;
  for (const [upper, rate] of slabs) {
    if (income <= lower) break;
    tax += (Math.min(income, upper) - lower) * rate;
    lower = Math.max(lower, upper);
  }
  return tax;
};

// bands: [[income above, surcharge rate], ...] in rising order
const rateAt = (income, bands) =>
  bands.reduce((rate, [above, r]) => (income > above ? r : rate), 0);

// Surcharge with marginal relief: crossing a threshold can never cost more than
// the income earned above it.
const surchargeFor = (income, bands, taxOn) => {
  const tax = taxOn(income);
  const full = tax * rateAt(income, bands);
  const crossed = bands.filter(([above]) => income > above && above > 0).pop();
  if (!crossed) return full;
  const [limit] = crossed;
  const atLimit = taxOn(limit) * (1 + rateAt(limit, bands));
  return Math.max(0, Math.min(full, atLimit + (income - limit) - tax));
};

const round10 = (n) => Math.round(n / 10) * 10;

const finish = ({ taxableIncome, baseTax, capitalGainsTax = 0, rebate = 0, surcharge, ...rest }) => {
  const afterRebate = baseTax - rebate + capitalGainsTax;
  const cess = (afterRebate + surcharge) * CESS;
  const total = round10(afterRebate + surcharge + cess);
  return { taxableIncome, baseTax, capitalGainsTax, rebate, surcharge, cess, total, ...rest };
};

const INDIVIDUAL_BANDS = {
  new: [[50 * LAKH, 0.1], [CRORE, 0.15], [2 * CRORE, 0.25]],
  old: [[50 * LAKH, 0.1], [CRORE, 0.15], [2 * CRORE, 0.25], [5 * CRORE, 0.37]],
};

const EQUITY_LTCG_EXEMPT = 1.25 * LAKH;
const NO_GAINS = { equityShort: 0, equityLong: 0, otherLong: 0 };
const sumGains = (g) => g.equityShort + g.equityLong + g.otherLong;

// Takes `amount` off the gains, highest-taxed first.
const reduceGains = (gains, amount) => {
  const left = { ...gains };
  for (const key of ['equityShort', 'otherLong', 'equityLong']) {
    const cut = Math.min(left[key], amount);
    left[key] -= cut;
    amount -= cut;
  }
  return left;
};

// Special rates: 20% (s.196), 12.5% above 1.25 lakh (s.198), 12.5% (s.197).
// A resident's unused basic exemption is set against the gains first.
const gainsTax = (normal, gains, basicExemption) => {
  const g = reduceGains(gains, Math.max(0, basicExemption - normal));
  return g.equityShort * 0.2
    + Math.max(0, g.equityLong - EQUITY_LTCG_EXEMPT) * 0.125
    + g.otherLong * 0.125;
};

// 10% and 15% go by total income; the higher rates go by income without gains.
// Surcharge on gains never exceeds 15%.
const mixedSurcharge = (normal, gains, slabs, bands) => {
  const total = normal + sumGains(gains);
  const exempt = slabs[0][0];
  const parts = (n, g) => {
    const t = n + sumGains(g);
    const rate = Math.max(0, ...bands.filter(([above]) => (above >= 2 * CRORE ? n : t) > above).map(([, r]) => r));
    const slab = slabTax(n, slabs);
    const special = gainsTax(n, g, exempt);
    return { tax: slab + special, surcharge: slab * rate + special * Math.min(rate, 0.15) };
  };
  const now = parts(normal, gains);
  const crossed = bands.filter(([above]) => (above >= 2 * CRORE ? normal : total) > above).pop();
  if (!crossed) return 0;
  const excess = (crossed[0] >= 2 * CRORE ? normal : total) - crossed[0];
  const fromNormal = Math.min(excess, normal);
  const limit = parts(normal - fromNormal, reduceGains(gains, excess - fromNormal));
  return Math.max(0, Math.min(now.surcharge, limit.tax + limit.surcharge + excess - now.tax));
};

export const taxOnIndividual = (income, regime, ageGroup = 'below60', capitalGains = NO_GAINS) => {
  const normal = round10(Math.max(0, income));
  const gains = { ...NO_GAINS, ...capitalGains };
  const taxableIncome = normal + round10(sumGains(gains));
  const slabs = regime === 'new' ? NEW_SLABS : oldSlabs(ageGroup);
  const baseTax = slabTax(normal, slabs);
  const capitalGainsTax = gainsTax(normal, gains, slabs[0][0]);

  // The rebate covers slab tax only, never tax at the special rates.
  let rebate = 0;
  if (regime === 'new') {
    if (taxableIncome <= 12 * LAKH) rebate = Math.min(baseTax, 60000);
    // marginal relief just above 12 lakh
    else rebate = Math.max(0, baseTax - (taxableIncome - 12 * LAKH));
  } else if (taxableIncome <= 5 * LAKH) {
    rebate = Math.min(baseTax, 12500);
  }
  const surcharge = mixedSurcharge(normal, gains, slabs, INDIVIDUAL_BANDS[regime]);
  return finish({ taxableIncome, baseTax, capitalGainsTax, rebate, surcharge });
};

// Old regime only. Limits are the statutory caps.
export const DEDUCTION_LIMITS = { c80: 1.5 * LAKH, d80: LAKH, homeLoan: 2 * LAKH, nps: 50000 };

export const compareRegimes = ({ salary = 0, business = 0, other = 0, ageGroup, deductions = {}, gains = NO_GAINS }) => {
  const normal = salary + business + other;
  const capped = Object.entries(DEDUCTION_LIMITS)
    .reduce((sum, [key, limit]) => sum + Math.min(Math.max(0, deductions[key] || 0), limit), 0);
  const hra = Math.min(Math.max(0, deductions.hra || 0), salary);
  const stdNew = Math.min(salary, 75000);
  const stdOld = Math.min(salary, 50000);
  const oldDeductions = stdOld + hra + capped;
  const result = {
    gross: normal + sumGains({ ...NO_GAINS, ...gains }),
    new: { deductions: stdNew, ...taxOnIndividual(normal - stdNew, 'new', ageGroup, gains) },
    old: { deductions: oldDeductions, ...taxOnIndividual(normal - oldDeductions, 'old', ageGroup, gains) },
  };
  result.better = result.old.total < result.new.total ? 'old' : 'new';
  result.saving = Math.abs(result.old.total - result.new.total);
  return result;
};

// Section 58 (earlier 44AD / 44ADA). Higher limit applies when cash is at most 5% of receipts.
export const presumptiveIncome = ({ kind, digital = 0, cash = 0 }) => {
  const receipts = digital + cash;
  const mostlyDigital = receipts > 0 && cash / receipts <= 0.05;
  const limit = kind === 'profession'
    ? (mostlyDigital ? 75 * LAKH : 50 * LAKH)
    : (mostlyDigital ? 3 * CRORE : 2 * CRORE);
  const income = kind === 'profession' ? receipts * 0.5 : digital * 0.06 + cash * 0.08;
  return { receipts, limit, income, eligible: receipts <= limit };
};

export const taxOnFirm = (profit) => {
  const taxableIncome = round10(Math.max(0, profit));
  const taxOn = (x) => x * 0.3;
  return finish({
    taxableIncome,
    baseTax: taxOn(taxableIncome),
    surcharge: surchargeFor(taxableIncome, [[CRORE, 0.12]], taxOn),
  });
};

export const taxOnCompany = (profit, { smallTurnover = true } = {}) => {
  const taxableIncome = round10(Math.max(0, profit));
  const normalRate = smallTurnover ? 0.25 : 0.3;
  const normalTax = (x) => x * normalRate;
  const concessionalTax = taxableIncome * 0.22;
  return {
    concessional: finish({ taxableIncome, baseTax: concessionalTax, surcharge: concessionalTax * 0.1 }),
    normal: finish({
      taxableIncome,
      baseTax: normalTax(taxableIncome),
      surcharge: surchargeFor(taxableIncome, [[CRORE, 0.07], [10 * CRORE, 0.12]], normalTax),
      rate: normalRate,
    }),
  };
};

// Rule 279, Income-tax Rules 2026: these eight cities get 50% of salary, the rest 40%.
export const HRA_50_CITIES = ['Mumbai', 'Delhi', 'Kolkata', 'Chennai', 'Bengaluru', 'Hyderabad', 'Pune', 'Ahmedabad'];

// Yearly figures. `salary` is basic pay plus dearness allowance.
export const hraExemption = ({ salary, hra, rent, bigCity }) => {
  const limits = {
    received: hra,
    rentBased: Math.max(0, rent - salary * 0.1),
    cityBased: salary * (bigCity ? 0.5 : 0.4),
  };
  const exempt = Math.min(...Object.values(limits));
  return { ...limits, exempt, taxable: hra - exempt };
};
