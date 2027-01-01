// INDICATIVE health insurance rates - edit these when the insurer's rate card is available.
//
// Yearly premium in rupees for one healthy adult, Rs 10 lakh cover, metro city.
// The 30, 45 and 60 rows follow published Mumbai quotes (Oct 2026); the other rows
// and every factor below are estimates filled in around them.
export const BASE_RATES = [
  { maxAge: 25, low: 6500, high: 11000 },
  { maxAge: 35, low: 7500, high: 12900 },
  { maxAge: 40, low: 8300, high: 14800 },
  { maxAge: 45, low: 9300, high: 16800 },
  { maxAge: 50, low: 13000, high: 23000 },
  { maxAge: 55, low: 18500, high: 32000 },
  { maxAge: 60, low: 25900, high: 43200 },
  { maxAge: 65, low: 34000, high: 56000 },
  { maxAge: 70, low: 45000, high: 72000 },
  { maxAge: 80, low: 62000, high: 100000 },
];

export const COVER_OPTIONS = [
  { lakh: 5, factor: 0.8 },
  { lakh: 10, factor: 1 },
  { lakh: 15, factor: 1.12 },
  { lakh: 25, factor: 1.28 },
  { lakh: 50, factor: 1.5 },
  { lakh: 100, factor: 1.7 },
];

export const FACTORS = {
  secondAdult: 0.55, // share of the spouse's own rate, in a family floater
  child: 0.2,        // per child, as a share of the eldest adult's rate
  nonMetro: 0.85,
  tobacco: 1.2,
  existingCondition: 1.25,
};

const rowFor = (age) => BASE_RATES.find((r) => age <= r.maxAge) || BASE_RATES[BASE_RATES.length - 1];

export const estimatePremium = ({ age, spouseAge, children = 0, coverLakh, metro, tobacco, existingCondition }) => {
  const ages = [age, spouseAge].filter(Boolean).sort((a, b) => b - a);
  const cover = COVER_OPTIONS.find((c) => c.lakh === coverLakh).factor;
  const loading = cover * (metro ? 1 : FACTORS.nonMetro)
    * (tobacco ? FACTORS.tobacco : 1) * (existingCondition ? FACTORS.existingCondition : 1);
  const total = (key) => {
    const eldest = rowFor(ages[0])[key];
    const second = ages[1] ? rowFor(ages[1])[key] * FACTORS.secondAdult : 0;
    return Math.round(((eldest * (1 + children * FACTORS.child) + second) * loading) / 100) * 100;
  };
  return { low: total('low'), high: total('high') };
};
