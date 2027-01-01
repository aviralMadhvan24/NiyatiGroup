// Main slabs since 22 September 2025, plus the special rates for gold and rough diamonds.
export const GST_RATES = [[5, '5%'], [18, '18%'], [40, '40%'], [3, '3% (gold, silver)'], [1.5, '1.5%'], [0.25, '0.25%'], [0, '0% (nil)']];

const paise = (n) => Math.round(n * 100) / 100;

export const gst = ({ amount, rate, inclusive, interstate }) => {
  const total = inclusive ? amount : paise(amount * (1 + rate / 100));
  const base = inclusive ? paise(amount / (1 + rate / 100)) : amount;
  const tax = paise(total - base);
  const cgst = interstate ? 0 : paise(tax / 2);
  return { base, tax, total, igst: interstate ? tax : 0, cgst, sgst: interstate ? 0 : paise(tax - cgst) };
};
