import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight, FiCheckCircle, FiFileText, FiHeart, FiHome, FiKey, FiPercent, FiTarget, FiTrendingUp,
} from 'react-icons/fi';

const GROUPS = [
  { heading: 'Tax', items: [
    { path: '/calculator', icon: <FiFileText />, title: 'Income tax', text: 'Salaried, business, firm or company. Compares old and new regimes, with capital gains.' },
    { path: '/gst-calculator', icon: <FiPercent />, title: 'GST', text: 'Add or remove GST, with the CGST, SGST and IGST split.' },
    { path: '/hra-calculator', icon: <FiKey />, title: 'HRA', text: 'How much of your house rent allowance is tax-free.' },
  ] },
  { heading: 'Loans', items: [
    { path: '/loans/eligibility', icon: <FiCheckCircle />, title: 'Loan eligibility', text: 'How much loan you could get from your income.' },
    { path: '/loans/calculate', icon: <FiHome />, title: 'Loan EMI', text: 'Monthly EMI for personal, business, home and property loans.' },
  ] },
  { heading: 'Savings and insurance', items: [
    { path: '/investment-calculator', icon: <FiTrendingUp />, title: 'Investment', text: 'Monthly SIP, one-time investment or fixed deposit.' },
    { path: '/goal-calculator', icon: <FiTarget />, title: 'Goal planner', text: 'How much to save each month to reach an amount.' },
    { path: '/health-insurance-calculator', icon: <FiHeart />, title: 'Health insurance', text: 'Approximate yearly premium for you or your family.' },
  ] },
];

const Calculators = () => (
  <div className="min-h-screen bg-[var(--niyati-bg)] py-12 md:py-16">
    <div className="max-w-5xl mx-auto px-4 md:px-6">
      <h1 className="text-3xl md:text-5xl font-bold text-slate-800 mb-3">Calculators</h1>
      <p className="text-slate-500 md:text-lg mb-10">Free tools to plan your tax, loans, savings and insurance. No login needed.</p>
      {GROUPS.map(({ heading, items }) => (
        <section key={heading} className="mb-10">
          <h2 className="text-xl text-slate-800 mb-4">{heading}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map(({ path, icon, title, text }) => (
              <Link key={path} to={path}
                className="bg-white p-5 rounded-2xl border border-teal-100 hover:border-teal-500 shadow-lg shadow-teal-900/5 transition-colors flex items-start gap-4">
                <span className="text-2xl text-teal-600 mt-0.5" aria-hidden="true">{icon}</span>
                <span className="flex-grow">
                  <span className="block font-bold text-slate-800 mb-1">{title}</span>
                  <span className="block text-slate-500 text-sm">{text}</span>
                </span>
                <FiArrowRight className="text-teal-600 mt-1 shrink-0" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  </div>
);

export default Calculators;
