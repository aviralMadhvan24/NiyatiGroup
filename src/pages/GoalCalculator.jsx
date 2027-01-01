import React, { useState } from 'react';
import { CalculatorPage, NumberField } from '../components/calculators/CalculatorKit';
import { goalPlan } from '../lib/investment';
import { inr, num } from '../lib/format';

const GoalCalculator = () => {
  const [target, setTarget] = useState('');
  const [years, setYears] = useState('10');
  const [rate, setRate] = useState('12');
  const [saved, setSaved] = useState('');
  const [inflation, setInflation] = useState('6');

  const calculate = () => {
    const input = {
      target: num(target), years: Math.round(num(years)), rate: num(rate), saved: num(saved), inflation: num(inflation),
    };
    if (!input.target) return { error: 'Enter the amount you need.' };
    if (input.years < 1 || input.years > 40) return { error: 'Enter between 1 and 40 years.' };
    if (input.rate > 30) return { error: 'Enter a yearly return of 30% or less.' };
    if (input.inflation > 20) return { error: 'Enter a price rise of 20% or less.' };
    const r = goalPlan(input);
    return {
      headlineLabel: 'Save every month', headline: inr(r.monthly),
      rows: [
        ["Goal in today's money", inr(input.target)],
        [`Cost after ${input.years} ${input.years === 1 ? 'year' : 'years'}`, inr(r.futureCost)],
        ...(input.saved ? [['Your savings could grow to', inr(r.savedGrows)]] : []),
        ['Still needed', inr(r.gap), true],
        ['Or invest once, today', inr(r.oneTime)],
      ],
      note: r.gap ? undefined : 'Your current savings could already be enough for this goal.',
      inputs: [
        ['Years', String(input.years)], ['Expected return', `${input.rate}% a year`],
        ['Yearly price rise', `${input.inflation}%`], ['Already saved', inr(input.saved)],
      ],
      details: { target: input.target, years: input.years, rate: input.rate, monthlySip: Math.round(r.monthly) },
    };
  };

  return (
    <CalculatorPage
      name="Goal Planner"
      title="Goal planner"
      intro="For a house, a wedding, education or retirement: see how much to invest each month."
      disclaimer="Returns and price rises are assumed, not promised. Mutual fund investments are subject to market risks. Tax is not included."
      calculate={calculate}
    >
      <NumberField label="Amount you need, at today's prices (₹)" value={target} onChange={setTarget} placeholder="2000000" />
      <NumberField label="In how many years?" value={years} onChange={setYears} step="1" />
      <NumberField label="Expected return (% a year)" hint="An assumption. Try a lower one too." value={rate} onChange={setRate} />
      <NumberField label="Yearly price rise (%)" hint="Use 0 to ignore inflation" value={inflation} onChange={setInflation} />
      <NumberField label="Already saved for this (₹)" hint="Optional" value={saved} onChange={setSaved} placeholder="0" />
    </CalculatorPage>
  );
};

export default GoalCalculator;
