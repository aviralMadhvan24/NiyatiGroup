import React, { useState } from 'react';
import { CalculatorPage, NumberField, SelectField } from '../components/calculators/CalculatorKit';
import { HRA_50_CITIES, hraExemption } from '../lib/tax';
import { inr, num } from '../lib/format';

const HraCalculator = () => {
  const [salary, setSalary] = useState('');
  const [hra, setHra] = useState('');
  const [rent, setRent] = useState('');
  const [city, setCity] = useState('Other');

  const calculate = () => {
    if (!num(salary) || !num(hra)) return { error: 'Enter your basic salary and the HRA you get.' };
    const bigCity = city !== 'Other';
    const r = hraExemption({ salary: num(salary) * 12, hra: num(hra) * 12, rent: num(rent) * 12, bigCity });
    return {
      headlineLabel: 'Tax-free HRA for the year', headline: inr(r.exempt),
      rows: [
        ['HRA you receive', inr(r.received)],
        ['Rent less 10% of salary', inr(r.rentBased)],
        [`${bigCity ? 50 : 40}% of salary`, inr(r.cityBased)],
        ['HRA that is taxed', inr(r.taxable), true],
      ],
      note: r.exempt
        ? 'The lowest of the first three figures is tax-free. Enter it as "HRA exemption" in our income tax calculator.'
        : 'Nothing is tax-free, because your rent is not more than 10% of your salary.',
      inputs: [
        ['Basic salary + DA, a month', inr(num(salary))], ['HRA received, a month', inr(num(hra))],
        ['Rent paid, a month', inr(num(rent))], ['City', bigCity ? city : 'Bareilly or another city'],
      ],
      details: { hra: r.received, rent: num(rent) * 12, city, exempt: Math.round(r.exempt) },
    };
  };

  return (
    <CalculatorPage
      name="HRA Calculator"
      title="HRA calculator"
      intro="Find out how much of your house rent allowance is tax-free."
      disclaimer="HRA relief is available only in the old tax regime, and only if you actually pay rent. This assumes the same salary and rent all year. Keep your rent receipts."
      calculate={calculate}
    >
      <NumberField label="Basic salary + DA, every month (₹)" value={salary} onChange={setSalary} placeholder="40000" />
      <NumberField label="HRA received, every month (₹)" value={hra} onChange={setHra} placeholder="16000" />
      <NumberField label="Rent paid, every month (₹)" value={rent} onChange={setRent} placeholder="12000" />
      <SelectField label="City where you rent" value={city} onChange={setCity}
        options={[['Other', 'Bareilly or another city'], ...HRA_50_CITIES.map((c) => [c, c])]} />
    </CalculatorPage>
  );
};

export default HraCalculator;
