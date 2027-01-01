import React from 'react';
import { FaHandHolding, FaRupeeSign, FaUser } from 'react-icons/fa';

// The four service icons, drawn to match the ones on the Niyati Group logo.
// `onDark` swaps navy for white so they stay visible on navy backgrounds.
const ServiceIcon = ({ name, onDark = false, className = 'w-14 h-14' }) => {
  const main = onDark ? '#ffffff' : '#0a2f5c';
  const gold = onDark ? '#f0bc3c' : '#d39a13';
  const hole = onDark ? '#0a2f5c' : '#ffffff';

  const art = {
    tax: (
      <>
        <rect x="9" y="5" width="38" height="50" rx="5" fill="none" stroke={main} strokeWidth="3.5" />
        <text x="28" y="21" textAnchor="middle" fontSize="12" fontWeight="800" fontFamily="Poppins, Arial, sans-serif" fill={main}>TAX</text>
        <path d="M16 29h24M16 37h17M16 45h13" stroke={main} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="47" cy="47" r="12" fill={gold} stroke={hole} strokeWidth="2.5" />
        <path d="M41.5 47.5l4 4 7-8" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    loan: (
      <>
        <path d="M29 4h14l-3 7h-8z" fill={gold} />
        <path d="M31.5 13h9C48 18 54 25 54 32.5 54 39 48 42 36 42S18 39 18 32.500C18 25 24 18 31.5 13z" fill={gold} />
        <FaRupeeSign x="27" y="19" size={18} color="#ffffff" />
        <FaHandHolding x="6" y="11" size={52} color={main} />
      </>
    ),
    investment: (
      <>
        <path d="M7 44h10v14H7zM21 37h10v21H21zM35 29h10v29H35zM49 21h10v37H49z" fill={main} />
        <path d="M6 33C22 31 36 24 48 11" fill="none" stroke={gold} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M42 7l14-4-3 14.500z" fill={gold} />
      </>
    ),
    recruitment: (
      <>
        <FaUser x="1" y="13" size={20} color={main} />
        <FaUser x="43" y="13" size={20} color={main} />
        <FaUser x="21" y="0" size={22} color={main} />
        <path d="M43 45l10 11" stroke={gold} strokeWidth="6.5" strokeLinecap="round" />
        <circle cx="32" cy="36" r="14" fill={hole} stroke={gold} strokeWidth="4.5" />
        <FaUser x="24.5" y="28" size={15} color={gold} />
      </>
    ),
  }[name];

  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true">{art}</svg>;
};

export default ServiceIcon;
