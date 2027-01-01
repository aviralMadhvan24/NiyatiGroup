import React, { useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiDownload, FiMessageCircle, FiShare2 } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { customerRecord, saveLead } from '../../lib/leads';
import { downloadReport } from '../../lib/pdf';
import { isPhone } from '../../lib/format';

const inputClass =
  'w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 font-medium';

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="block text-slate-700 font-bold mb-2 text-sm">{label}</span>
    {children}
    {hint && <span className="block text-xs text-slate-500 mt-1">{hint}</span>}
  </label>
);

export const NumberField = ({ label, hint, value, onChange, ...rest }) => (
  <Field label={label} hint={hint}>
    <input type="number" inputMode="decimal" min="0" step="any" value={value}
      onChange={(e) => onChange(e.target.value)} className={inputClass} {...rest} />
  </Field>
);

export const SelectField = ({ label, hint, value, onChange, options }) => (
  <Field label={label} hint={hint}>
    <select value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} cursor-pointer`}>
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  </Field>
);

export const Tabs = ({ label, value, onChange, options }) => (
  <div role="group" aria-label={label} className="grid grid-cols-2 sm:flex gap-2 mb-8">
    {options.map(([v, text]) => (
      <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}
        className={`flex-1 px-3 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
          value === v ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-teal-50'
        }`}>
        {text}
      </button>
    ))}
  </div>
);

export const CheckField = ({ label, checked, onChange }) => (
  <label className="flex items-start gap-3 text-sm text-slate-700 font-medium cursor-pointer">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 w-5 h-5 shrink-0 accent-teal-600" />
    {label}
  </label>
);

const SITE = 'https://www.niyatigroup.co.in/calculators';
const OFFICE_WHATSAPP = '919997070599';
const whatsappLink = (text, number = '') => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

// PDF and WhatsApp buttons for a dark result card.
// `report` is { calculator, customer: { name, phone, email, reference, when }, inputs?, headlineLabel, headline, rows, sections?, notes }.
export const ResultActions = ({ report }) => {
  const [state, setState] = useState('idle');
  const { calculator, customer, headlineLabel, headline, inputs, rows, sections, notes } = report;

  const handleDownload = async () => {
    setState('making');
    try {
      await downloadReport({
        title: `${calculator} summary`,
        fileName: `Niyati-Group-${calculator.replace(/\s+/g, '-')}.pdf`,
        customer,
        sections: sections || [...(inputs ? [{ heading: 'Details entered', rows: inputs }] : []), { heading: 'Result', rows: [...rows.filter(([label]) => label !== headlineLabel), [headlineLabel, headline, true]] }],
        notes,
      });
      setState('idle');
    } catch (error) {
      console.error('PDF failed:', error);
      setState('failed');
    }
  };

  const summary = [
    `*Niyati Group: ${calculator}*`, `${headlineLabel}: ${headline}`,
    ...rows.filter(([label]) => label !== headlineLabel).map(([label, value]) => `${label}: ${value}`), '', `Try it: ${SITE}`,
  ].join('\n');
  const outline = 'w-full py-3 border border-white/40 text-white rounded-xl font-bold flex items-center justify-center gap-2';

  return (
    <div className="mt-6 space-y-3">
      <button type="button" onClick={handleDownload} disabled={state === 'making'}
        className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60">
        <FiDownload /> {state === 'making' ? 'Preparing PDF...' : 'Download PDF'}
      </button>
      {state === 'failed' && <p role="alert" className="text-sm">The PDF could not be created. Please try again.</p>}
      <a href={whatsappLink(summary)} target="_blank" rel="noopener noreferrer" className={outline}>
        <FiShare2 /> Send result on WhatsApp
      </a>
      <a href={whatsappLink(`Hi Niyati Group, I used your ${calculator} (Ref ${customer.reference}) and would like to talk to an expert.`, OFFICE_WHATSAPP)}
        target="_blank" rel="noopener noreferrer" className={outline}>
        <FiMessageCircle /> Talk to an expert
      </a>
    </div>
  );
};

// Page frame shared by every calculator. `calculate` returns
// { headline, headlineLabel, rows, sections?, details, note?, error? }.
export const CalculatorPage = ({
  name: calculator, title, intro, disclaimer, calculate, tabs, children, renderExtra,
}) => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const resultRef = useRef(null);

  // On phones the result sits below the form, so bring it into view.
  useEffect(() => {
    if (result && window.innerWidth < 1024) resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [result]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isPhone(phone)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    const next = calculate();
    if (next.error) {
      setError(next.error);
      setResult(null);
      return;
    }
    setError('');
    const reference = saveLead({ calculator, name, phone, email, details: next.details });
    setResult({ ...next, customer: customerRecord({ name, phone, email, reference }) });
  };

  return (
    <div className="min-h-screen bg-[var(--niyati-bg)] py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        <header className="mb-8 md:mb-10 max-w-3xl">
          <h1 className="text-3xl md:text-5xl font-bold text-slate-800 mb-3">{title}</h1>
          <p className="text-slate-500 md:text-lg">{intro}</p>
        </header>

        {/* Old results describe old inputs, so any edit clears them. */}
        <form onSubmit={handleSubmit} onInput={() => result && setResult(null)}
          className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-3 bg-white p-5 md:p-8 rounded-3xl shadow-xl shadow-teal-900/5 border border-teal-50">
            <div onClick={(e) => e.target.closest('button') && setResult(null)}>{tabs}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">{children}</div>

            <fieldset className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <legend className="sr-only">Your contact details</legend>
              <Field label="Your name">
                <input value={name} onChange={(e) => setName(e.target.value)} required maxLength="100" autoComplete="name" className={inputClass} />
              </Field>
              <Field label="Mobile number">
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel"
                  placeholder="98765 43210" className={inputClass} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Email" hint="Optional. Printed on your PDF.">
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength="200" className={inputClass} />
                </Field>
              </div>
            </fieldset>

            {error && <p role="alert" className="mt-5 text-sm font-bold text-red-600">{error}</p>}
            <button type="submit"
              className="mt-6 w-full py-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer">
              Calculate <FiArrowRight />
            </button>
            <p className="mt-3 text-xs text-slate-500">
              Your name, number, email and the figures you enter are saved so our team can contact you about this.
            </p>
          </div>

          <div ref={resultRef} className="lg:col-span-2 scroll-mt-24 xl:scroll-mt-32" aria-live="polite">
            {result ? (
              <div className="niyati-card p-6 md:p-8 text-white">
                <p className="text-sm font-bold text-teal-100">{result.headlineLabel}</p>
                <p className="text-3xl md:text-4xl font-bold text-white mt-1 mb-6 break-words">{result.headline}</p>
                <dl className="divide-y divide-white/15">
                  {result.rows.map(([label, value, strong]) => (
                    <div key={label} className={`flex justify-between gap-4 py-3 text-sm ${strong ? 'font-bold' : ''}`}>
                      <dt className="text-teal-50">{label}</dt>
                      <dd className="text-right tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
                {result.note && <p className="mt-4 text-sm text-teal-50">{result.note}</p>}
                <ResultActions report={{
                  ...result, calculator,
                  notes: [result.note, disclaimer].filter(Boolean).join(' '),
                }} />
              </div>
            ) : (
              <div className="bg-teal-50 border border-dashed border-teal-200 rounded-3xl p-8 text-center text-slate-600">
                Fill in the details and press Calculate. Your result appears here, with a PDF you can download.
              </div>
            )}
          </div>
        </form>

        {result && renderExtra?.(result)}
        <p className="mt-10 text-sm text-slate-500 max-w-3xl">{disclaimer}</p>
      </div>
    </div>
  );
};
