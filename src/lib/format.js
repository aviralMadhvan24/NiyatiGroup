export const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
// With paise, for invoices
export const inr2 = (n) =>
  `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const num = (v) => Math.max(0, parseFloat(v) || 0);
export const PHONE_PATTERN = '(\\+?91[ \\-]?|0)?[6-9][0-9]{4}[ \\-]?[0-9]{5}';
export const isPhone = (v) => new RegExp(`^${PHONE_PATTERN}$`).test(v.trim());
