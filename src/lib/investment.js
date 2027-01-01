// Monthly SIP. Returns are treated as an effective annual rate; instalments are
// invested at the start of each month. stepUp raises the instalment once a year.
export const sip = ({ monthly, rate, years, stepUp = 0 }) => {
  const r = Math.pow(1 + rate / 100, 1 / 12) - 1;
  let value = 0;
  let invested = 0;
  let instalment = monthly;
  const yearly = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      value = (value + instalment) * (1 + r);
      invested += instalment;
    }
    yearly.push({ year: y, invested, value });
    instalment *= 1 + stepUp / 100;
  }
  return { invested, value, gain: value - invested, yearly };
};

// compoundsPerYear: 1 for mutual funds, 4 for bank fixed deposits
export const lumpsum = ({ amount, rate, years, compoundsPerYear = 1 }) => {
  const at = (y) => amount * Math.pow(1 + rate / 100 / compoundsPerYear, compoundsPerYear * y);
  const yearly = Array.from({ length: years }, (_, i) => ({ year: i + 1, invested: amount, value: at(i + 1) }));
  return { invested: amount, value: at(years), gain: at(years) - amount, yearly };
};

// Monthly SIP needed to reach a target. `inflation` raises the target to its future cost.
export const goalPlan = ({ target, years, rate, saved = 0, inflation = 0 }) => {
  const futureCost = target * Math.pow(1 + inflation / 100, years);
  const savedGrows = lumpsum({ amount: saved, rate, years }).value;
  const gap = Math.max(0, futureCost - savedGrows);
  const monthly = gap / sip({ monthly: 1, rate, years }).value;
  return { futureCost, savedGrows, gap, monthly, oneTime: gap / Math.pow(1 + rate / 100, years) };
};
