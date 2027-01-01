import React, { useState } from 'react';
import { CalculatorPage, NumberField, Tabs } from '../components/calculators/CalculatorKit';
import { lumpsum, sip } from '../lib/investment';
import { inr, num } from '../lib/format';

const TYPES = [['sip', 'Monthly SIP'], ['lumpsum', 'One-time'], ['fd', 'Fixed deposit']];

const InvestmentCalculator = () => {
  const [type, setType] = useState('sip');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('12');
  const [years, setYears] = useState('10');
  const [stepUp, setStepUp] = useState('');

  const changeType = (next) => {
    setType(next);
    if (next === 'fd') setRate('7');
    else if (type === 'fd') setRate('12');
  };

  const calculate = () => {
    const input = { rate: num(rate), years: Math.round(num(years)) };
    if (!num(amount)) return { error: 'Enter the amount you want to invest.' };
    if (input.years < 1 || input.years > 40) return { error: 'Enter between 1 and 40 years.' };
    if (input.rate > 30) return { error: 'Enter a yearly return of 30% or less.' };
    const r = type === 'sip'
      ? sip({ monthly: num(amount), stepUp: Math.min(num(stepUp), 50), ...input })
      : lumpsum({ amount: num(amount), compoundsPerYear: type === 'fd' ? 4 : 1, ...input });
    const typeName = TYPES.find(([k]) => k === type)[1];
    const rows = [
      ['You invest', inr(r.invested)],
      [type === 'fd' ? 'Interest earned' : 'Estimated growth', inr(r.gain)],
      ['Value at the end', inr(r.value), true],
    ];
    return {
      headlineLabel: `Estimated value after ${input.years} ${input.years === 1 ? 'year' : 'years'}`,
      headline: inr(r.value), rows, yearly: r.yearly,
      sections: [
        { heading: typeName, rows: [
          [type === 'sip' ? 'Every month' : 'Amount', inr(num(amount))], ['Yearly return assumed', `${input.rate}%`],
          ['Period', `${input.years} years`], ...(type === 'sip' && num(stepUp) ? [['Yearly increase', `${Math.min(num(stepUp), 50)}%`]] : []),
        ] },
        { heading: 'Result', rows },
        { heading: 'Year by year', rows: r.yearly.map((y) => [`Year ${y.year}`, inr(y.value)]) },
      ],
      details: { type: typeName, amount: num(amount), rate: input.rate, years: input.years, value: Math.round(r.value) },
    };
  };

  return (
    <CalculatorPage
      name="Investment Calculator"
      title="Investment calculator"
      intro="See what a monthly SIP, a one-time investment or a fixed deposit could grow to."
      disclaimer="Returns are assumed, not promised. Mutual fund investments are subject to market risks. Tax on gains and interest is not included."
      calculate={calculate}
      tabs={<Tabs label="Investment type" value={type} onChange={changeType} options={TYPES} />}
      renderExtra={({ yearly }) => (
        <div className="mt-8 bg-white rounded-3xl border border-teal-50 p-5 md:p-8 overflow-x-auto">
          <h2 className="text-xl text-slate-800 mb-4">Year by year</h2>
          <table className="w-full text-sm tabular-nums text-slate-700">
            <thead>
              <tr className="border-b border-slate-200 text-right">
                <th className="py-2 text-left">Year</th><th className="py-2">Invested</th><th className="py-2">Value</th>
              </tr>
            </thead>
            <tbody>
              {yearly.map((y) => (
                <tr key={y.year} className="border-b border-slate-100 text-right">
                  <td className="py-2 text-left">{y.year}</td><td className="py-2">{inr(y.invested)}</td><td className="py-2 font-bold">{inr(y.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    >
      <NumberField label={type === 'sip' ? 'Amount every month (₹)' : 'Amount (₹)'} value={amount} onChange={setAmount}
        placeholder={type === 'sip' ? '5000' : '100000'} />
      <NumberField label={type === 'fd' ? 'Interest rate (% a year)' : 'Expected return (% a year)'} value={rate} onChange={setRate}
        hint={type === 'fd' ? 'Compounded every quarter, as most banks do' : 'An assumption. Try a lower one too.'} />
      <NumberField label="Number of years" value={years} onChange={setYears} step="1" />
      {type === 'sip' && (
        <NumberField label="Increase SIP each year by (%)" hint="Optional" value={stepUp} onChange={setStepUp} placeholder="0" />
      )}
    </CalculatorPage>
  );
};

export default InvestmentCalculator;
