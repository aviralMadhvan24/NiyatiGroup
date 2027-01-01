import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

const CalculatorCard = ({ path, icon, title, text }) => (
  <Link to={path}
    className="bg-white p-5 rounded-2xl border border-teal-100 hover:border-teal-500 shadow-lg shadow-teal-900/5 transition-colors flex items-start gap-4">
    <span className="text-2xl text-teal-600 mt-0.5" aria-hidden="true">{icon}</span>
    <span className="flex-grow">
      <span className="block font-bold text-slate-800 mb-1">{title}</span>
      <span className="block text-slate-500 text-sm">{text}</span>
    </span>
    <FiArrowRight className="text-teal-600 mt-1 shrink-0" aria-hidden="true" />
  </Link>
);

export default CalculatorCard;
