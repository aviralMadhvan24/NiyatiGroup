import React from 'react';
import ContactForm from '../components/sections/ContactForm';
import Offices from '../components/ui/Offices';
import SectionTitle from '../components/ui/SectionTitle';
import { motion } from 'framer-motion';

const Contact = () => {
  return (
    <div className="relative min-h-screen bg-[var(--niyati-bg)] pt-14 pb-20 overflow-hidden">
      
      {/* Content Section */}
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <motion.div
            className="inline-flex items-center px-4 py-2 mb-6 font-bold rounded-full text-teal-700 bg-teal-50 border border-teal-100 shadow-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span className="relative flex h-3 w-3 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-500"></span>
            </span>
            Get in Touch
          </motion.div>

          <motion.h1
            className="text-4xl md:text-6xl font-bold text-slate-800 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Connect with Our <span className="text-gold-600">Experts</span>
          </motion.h1>

          <motion.p
            className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
          >
            Reach out to our professionals for expert advice, support, and personalized solutions tailored to your financial and staffing goals.
          </motion.p>
        </div>

        {/* Contact Form Wrapper - Updated for theme consistency */}
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-[3rem] overflow-hidden shadow-2xl shadow-teal-900/10 border border-teal-50"
          >
            <ContactForm />
          </motion.div>
        </div>

        <div className="mt-16 md:mt-20 max-w-6xl mx-auto">
          <SectionTitle>Visit our <span className="text-gold-600">offices</span></SectionTitle>
          <Offices />
        </div>
      </div>
    </div>
  );
};

export default Contact;
