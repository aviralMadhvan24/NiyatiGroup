import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaTwitter } from 'react-icons/fa';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { EMAIL, OFFICES, PHONES, SERVICES, SOCIALS, TAGLINE, WHATSAPP } from '../../config/site';
import logo from '../../assets/niyati-logo-horizontal.webp';

const SOCIAL_ICONS = [
  { name: 'Facebook', icon: <FaFacebookF />, url: SOCIALS.facebook },
  { name: 'Twitter', icon: <FaTwitter />, url: SOCIALS.twitter },
  { name: 'Instagram', icon: <FaInstagram />, url: SOCIALS.instagram },
];

const QUICK_LINKS = [
  ['Home', '/'], ['About Us', '/about'], ['Services', '/services'],
  ['Calculators', '/calculators'], ['FAQ', '/faq'], ['Contact', '/contact'],
];

const heading = 'text-base text-gold-400 mb-4';
const link = 'hover:text-gold-400 transition-colors';

const Footer = () => (
  <footer className="bg-teal-900 text-teal-100 text-sm">
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-28 md:pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-3">
          <Link to="/" className="inline-block bg-white rounded-xl px-4 py-3">
            <img src={logo} alt="Niyati Group" width="1038" height="300" className="h-14 w-auto" />
          </Link>
          <p className="mt-4 italic">{TAGLINE}</p>
          <div className="flex gap-3 mt-5">
            {SOCIAL_ICONS.map(({ name, icon, url }) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}
                className="w-11 h-11 rounded-full bg-gold-500 hover:bg-gold-400 text-teal-950 text-lg flex items-center justify-center transition-colors">
                {icon}
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4">
          <h3 className={heading}>Our Services</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-5">
            {SERVICES.map(({ key, path, name, items }) => (
              <li key={key}>
                <Link to={path} className={`font-bold text-white ${link}`}>{name}</Link>
                <ul className="mt-1.5 space-y-1 text-teal-200">
                  {items.slice(0, 3).map((item) => <li key={item}>{item}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>

        <nav className="lg:col-span-2" aria-label="Quick links">
          <h3 className={heading}>Quick Links</h3>
          <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
            {QUICK_LINKS.map(([name, path]) => <li key={path}><Link to={path} className={link}>{name}</Link></li>)}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h3 className={heading}>Contact Us</h3>
          <address className="not-italic space-y-4">
            {OFFICES.map(({ name, lines }) => (
              <p key={name} className="flex gap-3">
                <FiMapPin className="text-gold-400 text-lg shrink-0 mt-0.5" aria-hidden="true" />
                <span><strong className="text-white">{name}</strong><br />{lines[0]}<br />{lines[1]}</span>
              </p>
            ))}
            <p className="flex gap-3">
              <FiPhone className="text-gold-400 text-lg shrink-0 mt-0.5" aria-hidden="true" />
              <span className="flex flex-col gap-1">
                {PHONES.map(({ label, href }) => <a key={href} href={href} className={link}>{label}</a>)}
              </span>
            </p>
            <p className="flex gap-3">
              <FiMail className="text-gold-400 text-lg shrink-0 mt-0.5" aria-hidden="true" />
              <a href={`mailto:${EMAIL}`} className={`break-all ${link}`}>{EMAIL}</a>
            </p>
          </address>
          <a href={`${WHATSAPP}?text=${encodeURIComponent('Hi, I would like to request a consultation.')}`}
            target="_blank" rel="noopener noreferrer"
            className="mt-5 inline-block px-5 py-3 bg-gold-500 hover:bg-gold-400 text-teal-950 font-bold rounded-lg transition-colors">
            Request a consultation
          </a>
        </div>
      </div>

      <div className="mt-12 pt-6 border-t border-white/15 flex flex-col md:flex-row items-center justify-between gap-3 text-teal-200">
        <p>© {new Date().getFullYear()} Niyati Group. All rights reserved.</p>
        <p className="flex gap-5">
          <Link to="/terms" className={link}>Terms of Service</Link>
          <Link to="/privacy" className={link}>Privacy Policy</Link>
        </p>
        <a href="https://www.click2biz.in" target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 ${link}`}>
          Made by <img src="/logo.png" alt="" className="h-5 w-5 rounded-full" /> <strong>Team Click2Biz</strong>
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
