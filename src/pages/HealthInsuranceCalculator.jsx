import React, { useState } from 'react';
import { CalculatorPage, CheckField, NumberField, SelectField, Tabs } from '../components/calculators/CalculatorKit';
import { COVER_OPTIONS, estimatePremium } from '../data/healthRates';
import { inr, num } from '../lib/format';

const coverName = (lakh) => (lakh === 100 ? '₹1 crore' : `₹${lakh} lakh`);

const HealthInsuranceCalculator = () => {
  const [plan, setPlan] = useState('individual');
  const [age, setAge] = useState('');
  const [spouseAge, setSpouseAge] = useState('');
  const [children, setChildren] = useState('0');
  const [cover, setCover] = useState('10');
  const [city, setCity] = useState('other');
  const [tobacco, setTobacco] = useState(false);
  const [existingCondition, setExistingCondition] = useState(false);
  const isFamily = plan === 'family';

  const calculate = () => {
    const ages = [num(age), ...(isFamily && spouseAge ? [num(spouseAge)] : [])];
    if (ages.some((a) => a < 18 || a > 80)) return { error: 'Enter adult ages between 18 and 80.' };
    const kids = isFamily ? Number(children) : 0;
    if (isFamily && ages.length + kids < 2) return { error: 'Add a spouse or a child, or choose "Only me".' };

    const { low, high } = estimatePremium({
      age: ages[0], spouseAge: ages[1], children: kids, coverLakh: Number(cover),
      metro: city === 'metro', tobacco, existingCondition,
    });
    const range = `${inr(low)} to ${inr(high)}`;
    const people = [`${ages.length} adult${ages.length > 1 ? 's' : ''}`, kids && `${kids} ${kids > 1 ? 'children' : 'child'}`]
      .filter(Boolean).join(', ');
    const rows = [
      ['Cover', coverName(Number(cover))], ['People covered', people],
      ['Roughly per month', `${inr(low / 12)} to ${inr(high / 12)}`],
    ];
    return {
      headlineLabel: 'Approximate yearly premium', headline: range, rows,
      sections: [{ heading: 'Your plan', rows: [...rows, ['Ages', ages.join(', ')], ['City', city === 'metro' ? 'Metro' : 'Bareilly or another city'], ['Approximate yearly premium', range, true]] }],
      note: 'Approximate only. The insurer sets the final premium.',
      // Health answers are deliberately not saved with the lead.
      details: { plan: isFamily ? 'Family' : 'Individual', people, ages: ages.join(', '), cover: coverName(Number(cover)), estimate: range },
    };
  };

  return (
    <CalculatorPage
      name="Health Insurance Calculator"
      title="Health insurance calculator"
      intro="Get a rough idea of the yearly premium for you or your family."
      disclaimer="This is an approximate range, not a quote. The real premium depends on the insurer, the plan, your city and your medical history. Individual health insurance carries no GST since 22 September 2025."
      calculate={calculate}
      tabs={<Tabs label="Who to cover" value={plan} onChange={setPlan} options={[['individual', 'Only me'], ['family', 'My family']]} />}
    >
      <NumberField label="Your age" value={age} onChange={setAge} step="1" />
      {isFamily && (
        <>
          <NumberField label="Spouse's age" hint="Leave empty if not covered" value={spouseAge} onChange={setSpouseAge} step="1" />
          <SelectField label="Children" value={children} onChange={setChildren}
            options={[['0', 'None'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']]} />
        </>
      )}
      <SelectField label="Cover amount" value={cover} onChange={setCover}
        options={COVER_OPTIONS.map(({ lakh }) => [String(lakh), coverName(lakh)])} />
      <SelectField label="City" value={city} onChange={setCity}
        options={[['other', 'Bareilly or another city'], ['metro', 'Metro (Delhi NCR, Mumbai...)']]} />
      <div className="sm:col-span-2 space-y-3">
        <CheckField label="Someone covered uses tobacco" checked={tobacco} onChange={setTobacco} />
        <CheckField label="Someone covered has diabetes, BP or another long-term condition" checked={existingCondition} onChange={setExistingCondition} />
        <p className="text-xs text-slate-500">These two answers are used for the estimate only and are not saved.</p>
      </div>
    </CalculatorPage>
  );
};

export default HealthInsuranceCalculator;
