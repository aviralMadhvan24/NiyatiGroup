import React, { useState } from 'react';
import { CalculatorPage, NumberField, SelectField, Tabs } from '../components/calculators/CalculatorKit';
import { GST_RATES, gst } from '../lib/gst';
import { inr2, num } from '../lib/format';

const GstCalculator = () => {
  const [mode, setMode] = useState('add');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('18');
  const [place, setPlace] = useState('same');
  const inclusive = mode === 'remove';

  const calculate = () => {
    if (!num(amount)) return { error: 'Enter the amount.' };
    const r = gst({ amount: num(amount), rate: Number(rate), inclusive, interstate: place === 'other' });
    const half = Number(rate) / 2;
    return {
      headlineLabel: inclusive ? 'Price before GST' : 'Total with GST',
      headline: inr2(inclusive ? r.base : r.total),
      rows: [
        ['Price before GST', inr2(r.base)],
        ...(place === 'other'
          ? [[`IGST (${rate}%)`, inr2(r.igst)]]
          : [[`CGST (${half}%)`, inr2(r.cgst)], [`SGST (${half}%)`, inr2(r.sgst)]]),
        ['Total GST', inr2(r.tax)],
        ['Total with GST', inr2(r.total), true],
      ],
      inputs: [
        ['Calculation', inclusive ? 'Remove GST from a bill' : 'Add GST to a price'],
        ['Amount entered', inr2(num(amount))], ['GST rate', `${rate}%`],
        ['Buyer', place === 'other' ? 'Another state' : 'Same state'],
      ],
      details: { mode: inclusive ? 'Remove GST' : 'Add GST', amount: num(amount), rate: Number(rate), gst: r.tax, total: r.total },
    };
  };

  return (
    <CalculatorPage
      name="GST Calculator"
      title="GST calculator"
      intro="Add GST to a price, or take it out of a bill that already includes it."
      disclaimer="Uses the GST rates in force since 22 September 2025. Check the right rate for your product or service, or ask our team."
      calculate={calculate}
      tabs={<Tabs label="What to do" value={mode} onChange={setMode} options={[['add', 'Add GST'], ['remove', 'Remove GST']]} />}
    >
      <NumberField label={inclusive ? 'Bill amount, GST included (₹)' : 'Price before GST (₹)'} value={amount} onChange={setAmount} placeholder="1000" />
      <SelectField label="GST rate" hint="Most goods and services are 18%" value={rate} onChange={setRate}
        options={GST_RATES.map(([value, label]) => [String(value), label])} />
      <div className="sm:col-span-2">
        <SelectField label="Where is the buyer?" value={place} onChange={setPlace} options={[
          ['same', 'Same state as the seller (CGST + SGST)'], ['other', 'Another state (IGST)'],
        ]} />
      </div>
    </CalculatorPage>
  );
};

export default GstCalculator;
