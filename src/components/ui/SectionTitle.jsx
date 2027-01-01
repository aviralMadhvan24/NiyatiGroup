import React from 'react';

const SectionTitle = ({ children, text }) => (
  <div className="text-center mb-10 md:mb-12 max-w-2xl mx-auto">
    <h2 className="text-3xl md:text-4xl font-bold text-slate-800">{children}</h2>
    <div className="w-16 h-1 bg-gold-500 mx-auto mt-4 rounded-full"></div>
    {text && <p className="text-slate-600 mt-5">{text}</p>}
  </div>
);

export default SectionTitle;
