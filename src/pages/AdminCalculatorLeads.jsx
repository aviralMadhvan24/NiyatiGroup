import React, { useEffect, useMemo, useState } from 'react';
import { collection, deleteDoc, doc, getDocs, orderBy, query } from 'firebase/firestore';
import { FiDownload, FiMessageCircle, FiPhone, FiTrash2 } from 'react-icons/fi';
import { db } from '../firebase';
import { LEADS_COLLECTION } from '../lib/leads';

const LABELS = {
  ref: 'Ref',
  type: 'Type', income: 'Income', betterRegime: 'Better regime', tax: 'Tax', turnover: 'Turnover', profit: 'Profit',
  amount: 'Amount', rate: 'Rate %', years: 'Years', value: 'End value', plan: 'Plan', people: 'People', ages: 'Ages',
  cover: 'Cover', estimate: 'Estimate', loanType: 'Loan', emi: 'EMI', gains: 'Capital gains', mode: 'Mode', gst: 'GST', total: 'Total',
  monthlyIncome: 'Monthly income', eligible: 'Eligible up to', hra: 'HRA a year', rent: 'Rent a year', exempt: 'Exempt', city: 'City',
  target: 'Goal', monthlySip: 'SIP needed',
};
const MONEY = ['income', 'tax', 'turnover', 'profit', 'amount', 'value', 'emi', 'gains', 'gst', 'total',
  'monthlyIncome', 'eligible', 'hra', 'rent', 'exempt', 'target', 'monthlySip'];
const show = (key, value) => (MONEY.includes(key) ? `₹${Number(value).toLocaleString('en-IN')}` : String(value));
const describe = (details = {}) => Object.entries(details).map(([k, v]) => `${LABELS[k] || k}: ${show(k, v)}`).join(' | ');
const whatsappNumber = (phone) => `91${phone.replace(/\D/g, '').slice(-10)}`;

// A leading = + - or @ would run as a formula when the file is opened in Excel.
const csvCell = (value) => {
  const text = String(value ?? '');
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

const AdminCalculatorLeads = () => {
  const [leads, setLeads] = useState([]);
  const [status, setStatus] = useState('loading');
  const [calculator, setCalculator] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    getDocs(query(collection(db, LEADS_COLLECTION), orderBy('createdAt', 'desc')))
      .then((snapshot) => {
        setLeads(snapshot.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate() })));
        setStatus('ready');
      })
      .catch((error) => {
        console.error('Error loading calculator leads:', error);
        setStatus('error');
      });
  }, []);

  const names = useMemo(() => [...new Set(leads.map((l) => l.calculator))].sort(), [leads]);
  const shown = leads.filter((l) =>
    (calculator === 'all' || l.calculator === calculator)
    && `${l.name} ${l.phone} ${l.email} ${l.details?.ref || ''}`.toLowerCase().includes(search.trim().toLowerCase()));

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, LEADS_COLLECTION, id));
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch (error) {
      console.error('Error deleting lead:', error);
      alert('Could not delete the record. Please try again.');
    }
  };

  const exportCsv = () => {
    const rows = [['Date', 'Calculator', 'Name', 'Phone', 'Email', 'Details'],
      ...shown.map((l) => [l.createdAt?.toLocaleString('en-IN') || '', l.calculator, l.name, l.phone, l.email, describe(l.details)])];
    const blob = new Blob(['\uFEFF', rows.map((r) => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: 'calculator-users.csv' });
    link.click();
    URL.revokeObjectURL(url);
  };

  const control = 'px-4 py-3 bg-white border border-slate-200 rounded-xl font-medium';
  return (
    <div className="min-h-screen bg-[var(--niyati-bg)] py-12">
      <div className="max-w-5xl mx-auto px-4 md:px-6">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">Calculator users</h1>
        <p className="text-slate-500 mb-8">Who used which calculator, newest first.</p>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input type="search" aria-label="Search by name, phone, email or reference number" placeholder="Search name, phone, email or ref no."
            value={search} onChange={(e) => setSearch(e.target.value)} className={`${control} flex-grow`} />
          <select aria-label="Calculator" value={calculator} onChange={(e) => setCalculator(e.target.value)} className={control}>
            <option value="all">All calculators</option>
            {names.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <button type="button" onClick={exportCsv} disabled={!shown.length}
            className="px-5 py-3 bg-teal-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer">
            <FiDownload /> Excel (CSV)
          </button>
        </div>

        {status === 'loading' && <p className="text-slate-500">Loading...</p>}
        {status === 'error' && (
          <p role="alert" className="text-red-600 font-bold">
            Could not load the records. Check that the latest Firestore rules are published.
          </p>
        )}
        {status === 'ready' && !shown.length && (
          <p className="bg-white rounded-2xl p-8 text-center text-slate-500">
            {leads.length ? 'No record matches your search.' : 'No one has used a calculator yet.'}
          </p>
        )}

        <ul className="space-y-4">
          {shown.map((l) => (
            <li key={l.id} className="bg-white rounded-2xl border border-teal-50 shadow-lg shadow-teal-900/5 p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-800">{l.name}</p>
                  <p className="text-sm text-slate-500 break-all">{[l.phone, l.email].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="text-sm text-slate-500 sm:text-right">
                  <p className="font-bold text-teal-700">{l.calculator}</p>
                  <p>{l.createdAt?.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
              </div>
              <p className="text-sm text-slate-700 mt-3">{describe(l.details)}</p>
              <div className="flex gap-5 mt-4 text-sm font-bold">
                <a href={`tel:${l.phone}`} className="text-teal-700 flex items-center gap-1.5"><FiPhone /> Call</a>
                <a href={`https://wa.me/${whatsappNumber(l.phone)}`} target="_blank" rel="noopener noreferrer"
                  className="text-teal-700 flex items-center gap-1.5"><FiMessageCircle /> WhatsApp</a>
                <button type="button" onClick={() => handleDelete(l.id)} className="text-red-600 flex items-center gap-1.5 ml-auto cursor-pointer">
                  <FiTrash2 /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdminCalculatorLeads;
