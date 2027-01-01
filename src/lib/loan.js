export const emiFor = (principal, yearlyRate, months) => {
  const r = yearlyRate / 1200;
  if (!r) return principal / months;
  const growth = Math.pow(1 + r, months);
  return (principal * r * growth) / (growth - 1);
};

export const loanForEmi = (emi, yearlyRate, months) => emi / emiFor(1, yearlyRate, months);

// RBI loan-to-value caps for home loans: 90% up to 30 lakh, 80% up to 75 lakh, 75% above.
export const homeLoanCap = (value) =>
  Math.max(Math.min(value * 0.9, 30e5), Math.min(value * 0.8, 75e5), value * 0.75);

// Lenders usually let all EMIs together take 40% to 50% of monthly take-home pay.
export const eligibility = ({ income, existingEmi = 0, rate, years, propertyValue = 0 }) => {
  const months = Math.round(years * 12);
  const cap = propertyValue ? homeLoanCap(propertyValue) : Infinity;
  const at = (share) => {
    const emiRoom = Math.max(0, income * share - existingEmi);
    const loan = Math.floor(Math.min(loanForEmi(emiRoom, rate, months), cap) / 1000) * 1000;
    return { loan, emi: emiFor(loan, rate, months) };
  };
  const high = at(0.5);
  return { low: at(0.4), high, cappedByProperty: high.loan > 0 && loanForEmi(Math.max(0, income * 0.5 - existingEmi), rate, months) > cap };
};
