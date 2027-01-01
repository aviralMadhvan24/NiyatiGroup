import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiFileText, FiShield, FiTarget, FiTrendingUp } from 'react-icons/fi';
import { WHATSAPP } from '../config/site';
import SectionTitle from '../components/ui/SectionTitle';
import ServiceIcon from '../components/ui/ServiceIcon';

const OPTIONS = [
  { title: 'SIP & Mutual Funds', icon: <FiTrendingUp />, text: 'Start with a small amount every month and build the habit of investing.' },
  { title: 'Fixed Deposits', icon: <FiShield />, text: 'Steady, known returns for money you want to keep safe.' },
  { title: 'Tax-saving Investments', icon: <FiFileText />, text: 'Options such as PPF, ELSS and NPS, planned together with your tax return.' },
  { title: 'Goal Planning', icon: <FiTarget />, text: 'A monthly plan for a house, a wedding, education or retirement.' },
];

const InvestmentServices = () => (
  <div className="min-h-screen bg-[var(--niyati-bg)]">
    <section className="container mx-auto px-4 md:px-6 py-14 md:py-20 text-center">
      <ServiceIcon name="investment" className="w-24 h-24 mx-auto mb-6" />
      <h1 className="text-4xl md:text-6xl font-bold text-slate-800 mb-5">Investment <span className="text-gold-600">Services</span></h1>
      <p className="text-slate-600 md:text-lg max-w-2xl mx-auto mb-8">
        Make your savings work for your goals, with help to understand your options.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link to="/investment-calculator" className="px-8 py-4 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-colors">Investment calculator</Link>
        <Link to="/goal-calculator" className="px-8 py-4 bg-white border-2 border-gold-500 text-teal-800 hover:bg-gold-100 font-bold rounded-xl transition-colors">Plan a goal</Link>
      </div>
    </section>

    <section className="bg-white border-y border-teal-100 py-14 md:py-20">
      <div className="container mx-auto px-4 md:px-6">
        <SectionTitle>What we can <span className="text-gold-600">help with</span></SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {OPTIONS.map(({ title, icon, text }) => (
            <article key={title} className="niyati-card p-7 flex flex-col">
              <span className="text-3xl text-gold-400 mb-5" aria-hidden="true">{icon}</span>
              <h3 className="text-xl mb-3">{title}</h3>
              <p className="text-teal-100 text-sm mb-6 flex-grow">{text}</p>
              <a href={`${WHATSAPP}?text=${encodeURIComponent(`Hi Niyati Group, I want to know about ${title}.`)}`}
                target="_blank" rel="noopener noreferrer" className="text-gold-400 hover:text-white font-bold text-sm inline-flex items-center gap-2 transition-colors">
                Ask on WhatsApp <FiArrowRight aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-10 text-sm text-slate-600 text-center max-w-3xl mx-auto">
          Mutual fund investments are subject to market risks. Read all scheme related documents carefully. Returns are not guaranteed.
        </p>
      </div>
    </section>
  </div>
);

export default InvestmentServices;
