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

const finish = ({ taxableIncome, baseTax, rebate = 0, surcharge, ...rest }) => {
  const afterRebate = baseTax - rebate;
  const cess = (afterRebate + surcharge) * CESS;
  const total = round10(afterRebate + surcharge + cess);
  return { taxableIncome, baseTax, rebate, surcharge, cess, total, ...rest };
};

const INDIVIDUAL_BANDS = {
  new: [[50 * LAKH, 0.1], [CRORE, 0.15], [2 * CRORE, 0.25]],
  old: [[50 * LAKH, 0.1], [CRORE, 0.15], [2 * CRORE, 0.25], [5 * CRORE, 0.37]],
};

export const taxOnIndividual = (income, regime, ageGroup = 'below60') => {
  const taxableIncome = round10(Math.max(0, income));
  const slabs = regime === 'new' ? NEW_SLABS : oldSlabs(ageGroup);
  const taxOn = (x) => slabTax(x, slabs);
  const baseTax = taxOn(taxableIncome);

  let rebate = 0;
  if (regime === 'new') {
    if (taxableIncome <= 12 * LAKH) rebate = Math.min(baseTax, 60000);
    // marginal relief just above 12 lakh
    else rebate = Math.max(0, baseTax - (taxableIncome - 12 * LAKH));
  } else if (taxableIncome <= 5 * LAKH) {
    rebate = Math.min(baseTax, 12500);
  }
  const surcharge = surchargeFor(taxableIncome, INDIVIDUAL_BANDS[regime], taxOn);
  return finish({ taxableIncome, baseTax, rebate, surcharge });
};

// Old regime only. Limits are the statutory caps.
export const DEDUCTION_LIMITS = { c80: 1.5 * LAKH, d80: LAKH, homeLoan: 2 * LAKH, nps: 50000 };

export const compareRegimes = ({ salary = 0, business = 0, other = 0, ageGroup, deductions = {} }) => {
  const gross = salary + business + other;
  const capped = Object.entries(DEDUCTION_LIMITS)
    .reduce((sum, [key, limit]) => sum + Math.min(Math.max(0, deductions[key] || 0), limit), 0);
  const hra = Math.min(Math.max(0, deductions.hra || 0), salary);
  const stdNew = Math.min(salary, 75000);
  const stdOld = Math.min(salary, 50000);
  const oldDeductions = stdOld + hra + capped;
  const result = {
    gross,
    new: { deductions: stdNew, ...taxOnIndividual(gross - stdNew, 'new', ageGroup) },
    old: { deductions: oldDeductions, ...taxOnIndividual(gross - oldDeductions, 'old', ageGroup) },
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
