import React from 'react';
import { FiMapPin, FiNavigation } from 'react-icons/fi';
import { OFFICE } from '../../config/site';

const Office = () => (
  <div className="bg-white rounded-2xl shadow-lg shadow-teal-900/5 border border-teal-100 overflow-hidden grid grid-cols-1 md:grid-cols-3">
    <address className="not-italic p-6 md:p-8 flex flex-col justify-center">
      <FiMapPin className="text-gold-600 text-3xl mb-3" aria-hidden="true" />
      <p className="text-slate-700 leading-relaxed mb-5"><strong className="text-slate-800">Niyati Group</strong><br />{OFFICE.lines[0]}<br />{OFFICE.lines[1]}</p>
      <a href={OFFICE.directions} target="_blank" rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-colors">
        <FiNavigation aria-hidden="true" /> Get directions
      </a>
    </address>
    <iframe src={OFFICE.map} title="Map of the Niyati Group office" loading="lazy" allowFullScreen
      referrerPolicy="no-referrer-when-downgrade" className="w-full h-72 md:h-80 md:col-span-2" />
  </div>
);

export default Office;
