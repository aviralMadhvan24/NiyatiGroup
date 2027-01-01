import React, { useState } from 'react';
import { CalculatorPage, CheckField, NumberField, SelectField, Tabs } from '../components/calculators/CalculatorKit';
import { TAX_YEAR, compareRegimes, presumptiveIncome, taxOnCompany, taxOnFirm } from '../lib/tax';
import { inr, num } from '../lib/format';

const TYPES = [['salaried', 'Salaried'], ['business', 'Business'], ['firm', 'Firm / LLP'], ['company', 'Company']];
const BLANK = {
  salary: '', other: '', digital: '', cash: '', receipts: '', expenses: '',
  hra: '', c80: '', d80: '', homeLoan: '', nps: '',
  equityShort: '', equityLong: '', otherLong: '',
};

const taxRows = (t) => [
  ['Taxable income', inr(t.taxableIncome)],
  [t.capitalGainsTax ? 'Tax at slab rates' : 'Tax before rebate', inr(t.baseTax)],
  ...(t.rebate ? [['Rebate', `- ${inr(t.rebate)}`]] : []),
  ...(t.capitalGainsTax ? [['Tax on capital gains', inr(t.capitalGainsTax)]] : []),
  ...(t.surcharge ? [['Surcharge', inr(t.surcharge)]] : []),
  ['Health and education cess (4%)', inr(t.cess)],
  ['Total tax', inr(t.total), true],
];

const TaxCalculator = () => {
  const [type, setType] = useState('salaried');
  const [method, setMethod] = useState('business');
  const [ageGroup, setAgeGroup] = useState('below60');
  const [smallTurnover, setSmallTurnover] = useState(true);
  const [v, setV] = useState(BLANK);
  const field = (key) => ({ value: v[key], onChange: (value) => setV((prev) => ({ ...prev, [key]: value })) });
  const isIndividual = type === 'salaried' || type === 'business';
  const usesBooks = type === 'firm' || type === 'company' || (type === 'business' && method === 'actual');

  const calculate = () => {
    const typeName = TYPES.find(([key]) => key === type)[1];
    const profit = num(v.receipts) - num(v.expenses);

    if (usesBooks && !num(v.receipts)) return { error: 'Enter your yearly turnover.' };

    if (type === 'firm') {
      const tax = taxOnFirm(profit);
      return {
        headlineLabel: `Income tax for ${TAX_YEAR}`, headline: inr(tax.total), rows: taxRows(tax),
        sections: [
          { heading: 'Firm / LLP income', rows: [['Turnover', inr(num(v.receipts))], ['Expenses', inr(num(v.expenses))], ['Profit', inr(profit)]] },
          { heading: 'Tax at 30%', rows: taxRows(tax) },
        ],
        details: { type: typeName, turnover: num(v.receipts), profit, tax: tax.total },
      };
    }

    if (type === 'company') {
      const { concessional, normal } = taxOnCompany(profit, { smallTurnover });
      const best = Math.min(concessional.total, normal.total);
      const normalLabel = `Normal rate (${normal.rate * 100}%)`;
      return {
        headlineLabel: `Lowest income tax for ${TAX_YEAR}`, headline: inr(best),
        rows: [['Profit', inr(profit)], ['22% option (section 200)', inr(concessional.total)], [normalLabel, inr(normal.total)]],
        sections: [
          { heading: 'Company income', rows: [['Turnover', inr(num(v.receipts))], ['Expenses', inr(num(v.expenses))], ['Profit', inr(profit)]] },
          { heading: '22% option (section 200)', rows: taxRows(concessional) },
          { heading: normalLabel, rows: taxRows(normal) },
        ],
        note: 'The 22% option gives up most deductions and cannot be reversed later. Minimum Alternate Tax may raise the normal-rate figure.',
        details: { type: typeName, turnover: num(v.receipts), profit, tax: best },
      };
    }

    let business = 0;
    const incomeRows = [];
    if (type === 'salaried') {
      if (!num(v.salary)) return { error: 'Enter your yearly salary.' };
      incomeRows.push(['Salary', inr(num(v.salary))]);
    } else if (method === 'actual') {
      if (profit < 0) return { error: 'Your expenses are higher than your turnover. Talk to our team about carrying the loss forward.' };
      business = profit;
      incomeRows.push(['Turnover', inr(num(v.receipts))], ['Expenses', inr(num(v.expenses))], ['Business profit', inr(profit)]);
    } else {
      const p = presumptiveIncome({ kind: method, digital: num(v.digital), cash: num(v.cash) });
      if (!p.receipts) return { error: 'Enter your yearly receipts.' };
      if (!p.eligible) {
        return { error: `Receipts of ${inr(p.receipts)} are above the ${inr(p.limit)} limit for this scheme. Choose "Actual profit from books" instead.` };
      }
      business = p.income;
      incomeRows.push(['Total receipts', inr(p.receipts)], ['Presumed profit', inr(p.income)]);
    }
    incomeRows.push(['Other income', inr(num(v.other))]);

    const deductions = Object.fromEntries(['hra', 'c80', 'd80', 'homeLoan', 'nps'].map((k) => [k, num(v[k])]));
    const gains = Object.fromEntries(['equityShort', 'equityLong', 'otherLong'].map((k) => [k, num(v[k])]));
    const totalGains = gains.equityShort + gains.equityLong + gains.otherLong;
    if (totalGains) incomeRows.push(['Capital gains', inr(totalGains)]);
    const r = compareRegimes({
      salary: type === 'salaried' ? num(v.salary) : 0, business, other: num(v.other), ageGroup, deductions, gains,
    });
    const best = r[r.better];
    const names = { new: 'New regime', old: 'Old regime' };
    return {
      headlineLabel: r.saving ? `Lowest tax for ${TAX_YEAR}: ${names[r.better].toLowerCase()}` : `Income tax for ${TAX_YEAR}`,
      headline: inr(best.total),
      rows: [
        ['Total income', inr(r.gross)],
        ['New regime tax', inr(r.new.total), r.better === 'new'],
        ['Old regime tax', inr(r.old.total), r.better === 'old'],
        ['You save', inr(r.saving)],
        ['Average per month', inr(best.total / 12)],
      ],
      sections: [
        { heading: 'Income', rows: [...incomeRows, ['Total income', inr(r.gross), true]] },
        ...['new', 'old'].map((k) => ({ heading: names[k], rows: [['Deductions', inr(r[k].deductions)], ...taxRows(r[k])] })),
      ],
      note: r.saving ? `The ${names[r.better].toLowerCase()} is cheaper by ${inr(r.saving)}.` : 'Both regimes give the same tax.',
      details: { type: typeName, income: r.gross, ...(totalGains && { gains: totalGains }), betterRegime: names[r.better], tax: best.total },
    };
  };

  return (
    <CalculatorPage
      name="Income Tax Calculator"
      title="Income tax calculator"
      intro={`For salaried people, business owners, firms and companies. Tax year ${TAX_YEAR} (April 2026 to March 2027).`}
      disclaimer="This is an estimate for resident taxpayers, and assumes shares were sold with STT paid. It does not cover lottery or crypto income, losses brought forward, or interest and late fees. Ask our team before you file."
      calculate={calculate}
      tabs={<Tabs label="Taxpayer type" value={type} onChange={setType} options={TYPES} />}
    >
      {type === 'salaried' && <NumberField label="Yearly salary (₹)" hint="Before any deduction" {...field('salary')} />}

      {type === 'business' && (
        <div className="sm:col-span-2">
          <SelectField label="How is your profit worked out?" value={method} onChange={setMethod} options={[
            ['business', 'Small business (6% / 8%)'],
            ['profession', 'Doctor, lawyer, CA etc. (50%)'],
            ['actual', 'Actual profit from books'],
          ]} />
        </div>
      )}
      {type === 'business' && method !== 'actual' && (
        <>
          <NumberField label="Received by bank / UPI / card (₹)" hint="For the whole year" {...field('digital')} />
          <NumberField label="Received in cash (₹)" hint="For the whole year" {...field('cash')} />
        </>
      )}
      {usesBooks && (
        <>
          <NumberField label="Yearly turnover (₹)" {...field('receipts')} />
          <NumberField label="Yearly expenses (₹)" {...field('expenses')}
            hint={type === 'firm' ? "Include partners' salary and interest allowed by law" : 'Include depreciation'} />
        </>
      )}
      {type === 'company' && (
        <div className="sm:col-span-2">
          <CheckField label="Turnover in 2024-25 was ₹400 crore or less" checked={smallTurnover} onChange={setSmallTurnover} />
        </div>
      )}

      {isIndividual && (
        <>
          <NumberField label="Other income (₹)" hint="Interest, rent and so on" {...field('other')} />
          <SelectField label="Your age" value={ageGroup} onChange={setAgeGroup} options={[
            ['below60', 'Below 60'], ['senior', '60 to 79'], ['superSenior', '80 or above'],
          ]} />
          <details className="sm:col-span-2 bg-slate-50 border border-slate-100 rounded-2xl p-4">
            <summary className="font-bold text-slate-700 cursor-pointer">Capital gains (optional)</summary>
            <p className="text-xs text-slate-500 mt-3">Enter your profit for the year, not the sale price, after taking off any losses.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
              <NumberField label="Shares and equity funds, held up to 12 months (₹)" hint="Taxed at 20%" {...field('equityShort')} />
              <NumberField label="Shares and equity funds, held over 12 months (₹)" hint="12.5% above ₹1,25,000" {...field('equityLong')} />
              <NumberField label="Property, gold or unlisted shares, held over 24 months (₹)" {...field('otherLong')}
                hint="12.5%. Property bought before 23 July 2024 may cost less under the 20% indexation option: ask us." />
              <p className="text-xs text-slate-500 self-center">Sold property or gold within 24 months? Add that profit to Other income.</p>
            </div>
          </details>
          <details className="sm:col-span-2 bg-slate-50 border border-slate-100 rounded-2xl p-4">
            <summary className="font-bold text-slate-700 cursor-pointer">Old regime deductions (optional)</summary>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">
              <NumberField label="80C: PPF, LIC, ELSS, EPF (₹)" hint="Up to ₹1,50,000" {...field('c80')} />
              <NumberField label="80D: health insurance (₹)" hint="₹25,000, or ₹50,000 for a senior; up to ₹1,00,000 with parents" {...field('d80')} />
              <NumberField label="Home loan interest (₹)" hint="Own home, up to ₹2,00,000" {...field('homeLoan')} />
              <NumberField label="Extra NPS (₹)" hint="Up to ₹50,000" {...field('nps')} />
              {type === 'salaried' && <NumberField label="HRA exemption (₹)" hint="The exempt part only. Our HRA calculator works it out." {...field('hra')} />}
            </div>
          </details>
        </>
      )}
    </CalculatorPage>
  );
};

export default TaxCalculator;
