import React from 'react';
import { FIRST_SALARY_PERCENT, REGISTRATION_FEE, balanceAfterJoining } from '../../config/placementFee';
import { inr } from '../../lib/format';

const EXAMPLE_SALARY = 20000;

// Shows the full cost before the candidate pays anything, and records their consent.
const PlacementTerms = ({ accepted, onChange, disabled }) => (
  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-left text-slate-800">
    <h3 className="font-bold text-slate-800 mb-3">What you will pay</h3>
    <ol className="space-y-2 text-sm list-decimal pl-5">
      <li><strong>{inr(REGISTRATION_FEE)} now</strong>, as the registration fee. It is not
        refundable, even if you do not get a job.</li>
      <li><strong>{FIRST_SALARY_PERCENT}% of your first salary</strong>, only if you get a job through Niyati Group.
        The {inr(REGISTRATION_FEE)} you already paid is taken off this amount.</li>
    </ol>
    <p className="mt-3 text-sm">
      Example: if your first salary is {inr(EXAMPLE_SALARY)}, {FIRST_SALARY_PERCENT}% is{' '}
      {inr((EXAMPLE_SALARY * FIRST_SALARY_PERCENT) / 100)}. Less {inr(REGISTRATION_FEE)}, you
      pay <strong>{inr(balanceAfterJoining(EXAMPLE_SALARY))}</strong> after joining.
    </p>
    <label className="mt-4 flex items-start gap-3 text-sm font-bold cursor-pointer">
      <input type="checkbox" required checked={accepted} disabled={disabled} onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-5 h-5 shrink-0 accent-teal-600" />
      I have read and agree to these payment terms.
    </label>
  </div>
);

export default PlacementTerms;
