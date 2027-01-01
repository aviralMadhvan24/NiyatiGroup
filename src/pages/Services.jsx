import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiPhone } from 'react-icons/fi';
import { PHONES, SERVICES } from '../config/site';
import SectionTitle from '../components/ui/SectionTitle';
import ServiceIcon from '../components/ui/ServiceIcon';

const VALUES = [
  { title: 'Integrity', text: 'Highest ethical standards in all dealings.' },
  { title: 'Expertise', text: 'Professionals who know their subject in depth.' },
  { title: 'Client focus', text: 'Solutions shaped around what you need.' },
];

const Services = () => (
  <div className="min-h-screen bg-[var(--niyati-bg)]">
    <section className="container mx-auto px-4 md:px-6 py-12 md:py-16">
      <header className="text-center max-w-3xl mx-auto mb-10 md:mb-14">
        <h1 className="text-3xl md:text-5xl font-bold text-slate-800 mb-4">Our <span className="text-gold-600">Services</span></h1>
        <p className="text-slate-600 md:text-lg">Taxation, loans, investment and recruitment, from one team you can trust since 2019.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 max-w-5xl mx-auto">
        {SERVICES.map(({ key, path, name, text, items }) => (
          <article key={key} className="bg-white rounded-2xl border border-teal-100 border-t-4 border-t-gold-500 shadow-lg shadow-teal-900/5 p-6 md:p-8 flex flex-col">
            <div className="flex items-center gap-4 mb-4">
              <ServiceIcon name={key} className="w-16 h-16 shrink-0" />
              <h2 className="text-xl md:text-2xl text-slate-800">{name}</h2>
            </div>
            <p className="text-slate-600 mb-5">{text}</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-7 flex-grow content-start">
              {items.map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm font-medium text-slate-800">
                  <FiCheck className="text-gold-600 shrink-0" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
            <Link to={path} className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-colors">
              Know more <FiArrowRight aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
    </section>

    <section className="bg-white border-y border-teal-100 py-14 md:py-20">
      <div className="container mx-auto px-4 md:px-6">
        <SectionTitle>Why <span className="text-gold-600">Niyati Group</span></SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {VALUES.map(({ title, text }) => (
            <div key={title} className="bg-teal-50 border-l-4 border-gold-500 rounded-xl p-6">
              <h3 className="text-lg text-slate-800 mb-1">{title}</h3>
              <p className="text-slate-600 text-sm">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="container mx-auto px-4 md:px-6 py-14 md:py-20">
      <div className="niyati-card px-6 py-12 text-center">
        <h2 className="text-2xl md:text-4xl mb-4">Ready to get started?</h2>
        <p className="text-teal-100 max-w-xl mx-auto mb-8">Tell us what you need and our team will take it from there.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/contact" className="px-8 py-4 bg-gold-500 hover:bg-gold-400 text-teal-950 rounded-xl font-bold transition-colors">Contact us</Link>
          <a href={PHONES[0].href} className="px-8 py-4 border border-white/50 hover:bg-white/10 text-white rounded-xl font-bold inline-flex items-center gap-2 transition-colors">
            <FiPhone aria-hidden="true" /> {PHONES[0].label}
          </a>
        </div>
      </div>
    </section>
  </div>
);

export default Services;
