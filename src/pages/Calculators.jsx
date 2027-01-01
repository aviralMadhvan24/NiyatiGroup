import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiFileText, FiHeart, FiHome, FiTrendingUp } from 'react-icons/fi';

const CALCULATORS = [
  { path: '/calculator', icon: <FiFileText />, title: 'Income tax', text: 'Salaried, business, firm or company. Compares old and new regimes, with a PDF.' },
  { path: '/investment-calculator', icon: <FiTrendingUp />, title: 'Investment', text: 'Monthly SIP, one-time investment or fixed deposit.' },
  { path: '/health-insurance-calculator', icon: <FiHeart />, title: 'Health insurance', text: 'Approximate yearly premium for you or your family.' },
  { path: '/loans/calculate', icon: <FiHome />, title: 'Loan EMI', text: 'Monthly EMI for personal, business, home and property loans.' },
];

const Calculators = () => (
  <div className="min-h-screen niyati-bg-pattern bg-[var(--niyati-bg)] py-12 md:py-16">
    <div className="max-w-5xl mx-auto px-4 md:px-6">
      <h1 className="text-3xl md:text-5xl font-bold text-slate-800 mb-3">Calculators</h1>
      <p className="text-slate-500 md:text-lg mb-10">Free tools to plan your tax, savings, insurance and loans.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {CALCULATORS.map(({ path, icon, title, text }) => (
          <Link key={path} to={path}
            className="bg-white p-6 rounded-3xl border border-teal-100 hover:border-teal-500 shadow-lg shadow-teal-900/5 transition-colors flex flex-col">
            <span className="text-3xl text-teal-600 mb-4" aria-hidden="true">{icon}</span>
            <h2 className="text-xl text-slate-800 mb-2">{title}</h2>
            <p className="text-slate-500 text-sm flex-grow">{text}</p>
            <span className="mt-5 text-teal-700 font-bold text-sm flex items-center gap-2">Open <FiArrowRight /></span>
          </Link>
        ))}
      </div>
    </div>
  </div>
);

export default Calculators;
