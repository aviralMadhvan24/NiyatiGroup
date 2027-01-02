import React, { useEffect, useState } from 'react';
import { addDoc, collection, doc, getDocs, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { FiCheck, FiPlus } from 'react-icons/fi';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { DONE, IN_PROGRESS, WORK_COLLECTION, WORK_TYPES, daysAgo, isoDate, readableDate, staffError } from '../lib/staff';

const control = 'w-full px-4 py-3 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-teal-500';
const label = 'block text-slate-700 font-bold mb-2 text-sm';
const newEntry = () => ({ date: isoDate(), type: WORK_TYPES[0], customer: '', quantity: '1', status: DONE, note: '' });
const newestFirst = (a, b) => b.date.localeCompare(a.date) || b.added - a.added;

const StaffWork = () => {
  const { user, staff } = useAuth();
  const [month, setMonth] = useState(isoDate().slice(0, 7));
  const [work, setWork] = useState([]);
  const [status, setStatus] = useState('loading');
  const [entry, setEntry] = useState(newEntry);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let current = true;
    getDocs(query(collection(db, WORK_COLLECTION), where('uid', '==', user.uid), where('month', '==', month)))
      .then((snapshot) => {
        if (!current) return;
        setWork(snapshot.docs.map((d) => ({ id: d.id, ...d.data(), added: d.data().createdAt?.toMillis() || 0 })).sort(newestFirst));
        setStatus('ready');
      })
      .catch((error) => {
        console.error('Error loading work:', error);
        if (current) setStatus('error');
      });
    return () => { current = false; };
  }, [user.uid, month]);

  const set = (key) => (e) => setEntry((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const record = {
      uid: user.uid, date: entry.date, month: entry.date.slice(0, 7), type: entry.type, status: entry.status,
      customer: entry.customer.trim(), quantity: Number(entry.quantity), note: entry.note.trim(),
    };
    try {
      const { id } = await addDoc(collection(db, WORK_COLLECTION), { ...record, createdAt: serverTimestamp() });
      if (record.month === month) setWork((prev) => [{ id, ...record, added: Date.now() }, ...prev].sort(newestFirst));
      setEntry((prev) => ({ ...newEntry(), date: prev.date, type: prev.type }));
      setMessage({ ok: true, text: 'Work saved.' });
    } catch (error) {
      console.error('Error saving work:', error);
      setMessage({ ok: false, text: staffError(error) });
    } finally {
      setSaving(false);
    }
  };

  const markDone = async (id) => {
    try {
      await updateDoc(doc(db, WORK_COLLECTION, id), { status: DONE, updatedAt: serverTimestamp() });
      setWork((prev) => prev.map((w) => (w.id === id ? { ...w, status: DONE } : w)));
    } catch (error) {
      console.error('Error updating work:', error);
      setMessage({ ok: false, text: staffError(error) });
    }
  };

  const total = (list) => list.filter((w) => w.status === DONE).reduce((sum, w) => sum + w.quantity, 0);
  const summary = [
    ...(month === isoDate().slice(0, 7) ? [['Done today', total(work.filter((w) => w.date === isoDate()))]] : []),
    ['Done this month', total(work)],
    ['In progress', work.filter((w) => w.status === IN_PROGRESS).length],
  ];

  return (
    <div className="min-h-screen bg-[var(--niyati-bg)] py-12">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">My work</h1>
        <p className="text-slate-600 mb-8">{staff.name}, add each piece of work here. The office can see it.</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-teal-100 shadow-lg shadow-teal-900/5 p-5 md:p-7 mb-10">
          <h2 className="text-xl text-slate-800 mb-5">Add work</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label><span className={label}>Type of work</span>
              <select value={entry.type} onChange={set('type')} className={control}>{WORK_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </label>
            <label><span className={label}>Customer name (optional)</span>
              <input value={entry.customer} onChange={set('customer')} maxLength="100" className={control} />
            </label>
            <label><span className={label}>Date</span>
              <input type="date" required min={daysAgo(7)} max={isoDate()} value={entry.date} onChange={set('date')} className={control} />
            </label>
            <label><span className={label}>How many</span>
              <input type="number" inputMode="numeric" required min="1" max="999" step="1" value={entry.quantity} onChange={set('quantity')} className={control} />
            </label>
            <label><span className={label}>Status</span>
              <select value={entry.status} onChange={set('status')} className={control}><option>{DONE}</option><option>{IN_PROGRESS}</option></select>
            </label>
            <label><span className={label}>Note (optional)</span>
              <input value={entry.note} onChange={set('note')} maxLength="300" className={control} />
            </label>
          </div>
          <button type="submit" disabled={saving}
            className="mt-6 w-full sm:w-auto px-8 py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer">
            <FiPlus aria-hidden="true" /> {saving ? 'Saving...' : 'Save work'}
          </button>
          {message && <p role="status" className={`mt-4 font-bold ${message.ok ? 'text-teal-700' : 'text-red-600'}`}>{message.text}</p>}
        </form>

        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <h2 className="text-xl text-slate-800">Saved work</h2>
          <label className="flex items-center gap-3 text-sm font-bold text-slate-700">Month
            <input type="month" required max={isoDate().slice(0, 7)} value={month} onChange={(e) => { if (e.target.value) { setStatus('loading'); setMonth(e.target.value); } }}
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg font-medium" />
          </label>
        </div>
        {status === 'ready' && (
          <dl className="grid grid-cols-3 gap-3 mb-5">
            {summary.map(([name, value]) => (
              <div key={name} className="bg-white rounded-xl border border-teal-100 p-4">
                <dt className="text-xs text-slate-600">{name}</dt><dd className="text-2xl font-bold text-teal-700">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {status === 'loading' && <p className="text-slate-500">Loading...</p>}
        {status === 'error' && <p role="alert" className="text-red-600 font-bold">Could not load your work. Please tell the office.</p>}
        {status === 'ready' && !work.length && <p className="bg-white rounded-2xl p-8 text-center text-slate-500">No work added for this month.</p>}
        {status === 'ready' && (
          <ul className="space-y-3">
            {work.map((w) => (
              <li key={w.id} className="bg-white rounded-xl border border-teal-100 p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-bold text-slate-800">{w.type}{w.quantity > 1 && ` × ${w.quantity}`}{w.customer && `, ${w.customer}`}</p>
                  {w.note && <p className="text-sm text-slate-600 break-words">{w.note}</p>}
                  <p className="text-xs text-slate-500 mt-1">{readableDate(w.date)}</p>
                </div>
                {w.status === DONE
                  ? <span className="text-sm font-bold text-teal-700 inline-flex items-center gap-1 shrink-0"><FiCheck aria-hidden="true" /> Done</span>
                  : <button type="button" onClick={() => markDone(w.id)} className="shrink-0 px-4 py-2.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-teal-950 text-sm font-bold cursor-pointer">Mark done</button>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default StaffWork;
