import React, { useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiDownload, FiMessageCircle } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { saveLead } from '../../lib/leads';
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

// Page frame shared by every calculator. `calculate` returns
// { headline, headlineLabel, rows, sections?, details, note?, error? }.
export const CalculatorPage = ({
  name: calculator, title, intro, disclaimer, calculate, tabs, children, renderExtra,
}) => {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [making, setMaking] = useState(false);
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
    setResult(next);
    saveLead({ calculator, name, phone, email: user?.email, details: next.details });
  };

  const handleDownload = async () => {
    setMaking(true);
    try {
      await downloadReport({
        title: `${calculator} summary`,
        fileName: `Niyati-Group-${calculator.replace(/\s+/g, '-')}.pdf`,
        person: name.trim(),
        sections: result.sections || [{ heading: 'Result', rows: result.rows }],
        notes: [result.note, disclaimer].filter(Boolean).join(' '),
      });
    } catch (err) {
      console.error('PDF failed:', err);
      setError('The PDF could not be created. Please try again.');
    } finally {
      setMaking(false);
    }
  };

  const whatsapp = `https://wa.me/919997070599?text=${encodeURIComponent(
    `Hi Niyati Group, I used your ${calculator} and would like to talk to an expert.`)}`;

  return (
    <div className="min-h-screen niyati-bg-pattern bg-[var(--niyati-bg)] py-12 md:py-16">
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
                <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" className={inputClass} />
              </Field>
              <Field label="Mobile number">
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required autoComplete="tel"
                  placeholder="98765 43210" className={inputClass} />
              </Field>
            </fieldset>

            {error && <p role="alert" className="mt-5 text-sm font-bold text-red-600">{error}</p>}
            <button type="submit"
              className="mt-6 w-full py-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer">
              Calculate <FiArrowRight />
            </button>
            <p className="mt-3 text-xs text-slate-500">
              Your name, number and the figures you enter are saved so our team can contact you about this.
            </p>
          </div>

          <div ref={resultRef} className="lg:col-span-2 scroll-mt-20" aria-live="polite">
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
                <div className="mt-6 space-y-3">
                  <button type="button" onClick={handleDownload} disabled={making}
                    className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60">
                    <FiDownload /> {making ? 'Preparing PDF...' : 'Download PDF'}
                  </button>
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer"
                    className="w-full py-3 border border-white/40 text-white rounded-xl font-bold flex items-center justify-center gap-2">
                    <FiMessageCircle /> Talk to an expert
                  </a>
                </div>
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
