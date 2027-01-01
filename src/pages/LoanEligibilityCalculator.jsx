import React, { useState } from 'react';
import { CalculatorPage, NumberField, SelectField } from '../components/calculators/CalculatorKit';
import { eligibility } from '../lib/loan';
import { inr, num } from '../lib/format';

// Starting values only; visitors can change the rate and period.
const LOANS = {
  home: { name: 'Home', rate: '8.5', years: '20' },
  personal: { name: 'Personal', rate: '13', years: '5' },
  business: { name: 'Business', rate: '15', years: '5' },
  lap: { name: 'Against property', rate: '10', years: '15' },
};

const LoanEligibilityCalculator = () => {
  const [type, setType] = useState('home');
  const [income, setIncome] = useState('');
  const [existingEmi, setExistingEmi] = useState('');
  const [rate, setRate] = useState(LOANS.home.rate);
  const [years, setYears] = useState(LOANS.home.years);
  const [propertyValue, setPropertyValue] = useState('');

  const changeType = (next) => {
    setType(next);
    setRate(LOANS[next].rate);
    setYears(LOANS[next].years);
  };

  const calculate = () => {
    if (!num(income)) return { error: 'Enter your monthly income.' };
    if (num(rate) < 1 || num(rate) > 40) return { error: 'Enter an interest rate between 1% and 40%.' };
    if (num(years) < 0.5 || num(years) > 30) return { error: 'Enter a period between 6 months and 30 years.' };
    const { low, high, cappedByProperty } = eligibility({
      income: num(income), existingEmi: num(existingEmi), rate: num(rate), years: num(years),
      propertyValue: type === 'home' ? num(propertyValue) : 0,
    });
    if (!high.loan) {
      return { error: 'Your current EMIs already take up half your income, so a new loan is unlikely. Talk to our team about combining your loans.' };
    }
    return {
      headlineLabel: 'You could get a loan of up to', headline: inr(high.loan),
      rows: [
        ['Loan type', LOANS[type].name],
        ['EMI for this loan', inr(high.emi)],
        ['Rate and period', `${num(rate)}% for ${num(years)} years`],
        ['If the bank is stricter', low.loan ? inr(low.loan) : 'Not eligible'],
      ],
      note: cappedByProperty
        ? 'Limited by the property price: banks can lend only 75% to 90% of it.'
        : 'This lets all your EMIs together take half of your income. Stricter banks allow about 40%.',
      inputs: [
        ['Monthly income', inr(num(income))], ['Current EMIs, a month', inr(num(existingEmi))],
        ...(type === 'home' && num(propertyValue) ? [['Property price', inr(num(propertyValue))]] : []),
      ],
      details: { loanType: LOANS[type].name, monthlyIncome: num(income), rate: num(rate), years: num(years), eligible: high.loan },
    };
  };

  return (
    <CalculatorPage
      name="Loan Eligibility Calculator"
      title="Loan eligibility calculator"
      intro="Get an idea of how much loan you could get from your income."
      disclaimer="This is an estimate, not a loan offer or approval. The bank decides after checking your credit score, age, job or business, and documents."
      calculate={calculate}
    >
      <SelectField label="Loan type" value={type} onChange={changeType}
        options={Object.entries(LOANS).map(([key, { name }]) => [key, name])} />
      <NumberField label="Monthly income (₹)" hint="Take-home pay, or average monthly profit" value={income} onChange={setIncome} placeholder="50000" />
      <NumberField label="EMIs you already pay, every month (₹)" value={existingEmi} onChange={setExistingEmi} placeholder="0" />
      {type === 'home' && (
        <NumberField label="Property price (₹)" hint="Optional" value={propertyValue} onChange={setPropertyValue} />
      )}
      <NumberField label="Interest rate (% a year)" hint="An assumption. Your bank's rate may differ." value={rate} onChange={setRate} />
      <NumberField label="Period (years)" value={years} onChange={setYears} />
    </CalculatorPage>
  );
};

export default LoanEligibilityCalculator;
