import React from 'react';
import { FiMapPin } from 'react-icons/fi';
import { OFFICES } from '../../config/site';

const Offices = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
    {OFFICES.map(({ name, lines, map }) => (
      <div key={name} className="bg-white p-5 md:p-6 rounded-2xl shadow-lg shadow-teal-900/5 border border-teal-100">
        <h3 className="text-xl text-slate-800 mb-2 flex items-center gap-2">
          <FiMapPin className="text-gold-600 shrink-0" aria-hidden="true" /> {name}
        </h3>
        <p className="text-slate-600 mb-5 text-sm">{lines.join(' ')}</p>
        <iframe src={map} title={`Map of ${name}`} loading="lazy" allowFullScreen
          referrerPolicy="no-referrer-when-downgrade" className="w-full h-64 rounded-xl border border-teal-100" />
      </div>
    ))}
  </div>
);

export default Offices;
