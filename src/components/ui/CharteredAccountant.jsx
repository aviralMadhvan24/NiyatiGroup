import React from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { CA_FIRM } from '../../config/site';
import SectionTitle from './SectionTitle';
import logo from '../../assets/shweta-saxena-associates.webp';

const CharteredAccountant = () => (
  <section className="container mx-auto px-4 md:px-6 py-14 md:py-20">
    <SectionTitle>Our <span className="text-gold-600">Chartered Accountant</span></SectionTitle>
    <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-teal-100 border-t-4 border-t-gold-500 shadow-lg shadow-teal-900/5 p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
      <div className="flex items-center gap-5">
        <img src={logo} alt="" width="134" height="189" loading="lazy" className="h-24 md:h-28 w-auto shrink-0" />
        <div className="border-l border-gold-500 pl-5">
          <h3 className="text-xl md:text-2xl text-slate-800">{CA_FIRM.name}</h3>
          <p className="text-gold-600 font-bold mt-1">{CA_FIRM.role}</p>
        </div>
      </div>
      <ul className="space-y-3 text-slate-700">
        {CA_FIRM.services.map((service) => (
          <li key={service} className="flex gap-3"><FiCheckCircle className="text-gold-600 mt-1 shrink-0" aria-hidden="true" /> {service}</li>
        ))}
      </ul>
    </div>
  </section>
);

export default CharteredAccountant;
