import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { FiArrowRight, FiCheckCircle, FiChevronRight, FiFileText, FiHome, FiPercent, FiPhone } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { db } from '../firebase';
import { PHONES, SERVICES, TAGLINE, WHATSAPP } from '../config/site';
import CalculatorCard from '../components/calculators/CalculatorCard';
import CharteredAccountant from '../components/ui/CharteredAccountant';
import Office from '../components/ui/Office';
import SectionTitle from '../components/ui/SectionTitle';
import ServiceIcon from '../components/ui/ServiceIcon';
import logoFull from '../assets/niyati-logo-full.webp';

const TOP_CALCULATORS = [
  { path: '/calculator', icon: <FiFileText />, title: 'Income tax', text: 'Compare the old and new regimes and see your tax.' },
  { path: '/gst-calculator', icon: <FiPercent />, title: 'GST', text: 'Add or remove GST from any price.' },
  { path: '/loans/eligibility', icon: <FiCheckCircle />, title: 'Loan eligibility', text: 'See how much loan you could get.' },
  { path: '/loans/calculate', icon: <FiHome />, title: 'Loan EMI', text: 'Work out the monthly EMI for any loan.' },
];

const Home = () => {
  const [hasNewJobs, setHasNewJobs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasNewLoans, setHasNewLoans] = useState(false);
  const [loanLoading, setLoanLoading] = useState(true);

  useEffect(() => {
    const fetchLoanOffers = async () => {
      try {
        const q = query(collection(db, 'loanOffers'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const loanData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        const recentLoans = loanData.filter(loan => {
          const createdDate = loan.createdAt?.toDate();
          return createdDate > oneWeekAgo && loan.isActive;
        });
        
        setHasNewLoans(recentLoans.length > 0);
      } catch (error) {
        console.error("Error fetching loans:", error);
      } finally {
        setLoanLoading(false);
      }
    };
    
    fetchLoanOffers();
  }, []);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const q = query(collection(db, 'jobPosts'), orderBy('postedAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const jobData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        const recentJobs = jobData.filter(job => {
          const postedDate = job.postedAt?.toDate();
          return postedDate > oneWeekAgo;
        });
        
        setHasNewJobs(recentJobs.length > 0);
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchJobs();
  }, []);

  const notices = [
    !loading && hasNewJobs && { text: 'New job openings this week', to: '/jobs' },
    !loanLoading && hasNewLoans && { text: 'New loan offers this week', to: '/loanoffers' },
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-[var(--niyati-bg)]">
      {notices.length > 0 && (
        <div className="bg-gold-100 border-b border-gold-300">
          <div className="container mx-auto px-4 py-2.5 flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm">
            {notices.map(({ text, to }) => (
              <Link key={to} to={to} className="font-bold text-teal-800 hover:underline inline-flex items-center gap-1">
                {text} <FiArrowRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Logo and introduction */}
      <section className="bg-white border-b border-teal-100">
        <div className="container mx-auto px-4 md:px-6 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          <img src={logoFull} alt="Niyati Group" width="811" height="720" fetchPriority="high"
            className="w-full max-w-[290px] sm:max-w-sm lg:max-w-md h-auto mx-auto lg:order-2" />
          <div className="text-center lg:text-left">
            <p className="inline-block bg-teal-700 text-white font-semibold italic px-5 py-2 rounded-full border-2 border-gold-500 mb-6">
              {TAGLINE}
            </p>
            <h1 className="text-3xl md:text-5xl font-bold text-slate-800 leading-tight mb-5">
              Tax, loan, investment and job services in <span className="text-gold-600">Bareilly</span>
            </h1>
            <p className="text-slate-600 md:text-lg leading-relaxed mb-8 max-w-xl mx-auto lg:mx-0">
              One trusted team for your returns, your finances and your career, since 2019.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <a href={PHONES[0].href}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-colors">
                <FiPhone aria-hidden="true" /> Call {PHONES[0].label}
              </a>
              <Link to="/services"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-white border-2 border-gold-500 text-teal-800 hover:bg-gold-100 font-bold rounded-xl transition-colors">
                Our services <FiChevronRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container mx-auto px-4 md:px-6 py-14 md:py-20">
        <SectionTitle>Our <span className="text-gold-600">Services</span></SectionTitle>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
          {SERVICES.map(({ key, path, name, text }) => (
            <Link key={key} to={path}
              className="group bg-white rounded-2xl border border-teal-100 border-t-4 border-t-gold-500 hover:border-t-teal-600 shadow-lg shadow-teal-900/5 p-4 md:p-7 flex flex-col items-center text-center transition-colors">
              <ServiceIcon name={key} className="w-16 h-16 md:w-20 md:h-20 mb-4" />
              <h3 className="text-base md:text-xl text-slate-800 mb-2">{name}</h3>
              <p className="text-slate-600 text-xs md:text-sm leading-relaxed flex-grow">{text}</p>
              <span className="mt-4 text-sm font-bold text-teal-600 inline-flex items-center gap-1">
                Know more <FiArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Calculators */}
      <section className="bg-white border-y border-teal-100 py-14 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <SectionTitle text="Get your result in a minute, with a PDF. No login needed.">
            Free <span className="text-gold-600">Calculators</span>
          </SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TOP_CALCULATORS.map((calculator) => <CalculatorCard key={calculator.path} {...calculator} />)}
          </div>
          <div className="text-center mt-8">
            <Link to="/calculators"
              className="inline-flex items-center gap-2 px-8 py-4 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-colors">
              View all calculators <FiChevronRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <CharteredAccountant />

      {/* Office */}
      <section className="container mx-auto px-4 md:px-6 pb-14 md:pb-20">
        <SectionTitle>Our <span className="text-gold-600">Office</span></SectionTitle>
        <Office />
      </section>

      <section className="bg-teal-700 border-y-4 border-gold-500">
        <div className="container mx-auto px-4 md:px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h2 className="text-2xl md:text-3xl text-white mb-2">Not sure where to start?</h2>
            <p className="text-teal-100">Send us a message and our team will guide you.</p>
          </div>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gold-500 hover:bg-gold-400 text-teal-950 font-bold rounded-xl transition-colors">
            <FaWhatsapp className="text-xl" aria-hidden="true" /> Chat on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
};

export default Home;
