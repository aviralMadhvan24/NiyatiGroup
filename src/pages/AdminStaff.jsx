import React, { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, getDocs, orderBy, query, updateDoc, where } from 'firebase/firestore';
import { FiCopy, FiDownload, FiTrash2, FiUserPlus } from 'react-icons/fi';
import { db } from '../firebase';
import { downloadCsv } from '../lib/csv';
import { DONE, IN_PROGRESS, STAFF_COLLECTION, WORK_COLLECTION, createStaff, daysAgo, isoDate, readableDate, sendPasswordLink, staffError } from '../lib/staff';

const control = 'w-full px-4 py-3 bg-white border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-teal-500';
const label = 'block text-slate-700 font-bold mb-2 text-sm';
const card = 'bg-white rounded-2xl border border-teal-100 shadow-lg shadow-teal-900/5 p-5 md:p-7';
const RANGES = [
  ['Today', () => isoDate()], ['Last 7 days', () => daysAgo(6)], ['This month', () => `${isoDate().slice(0, 7)}-01`],
];

// No look-alike characters, so it can be read out over the phone.
const newPassword = () => {
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => letters[n % letters.length]).join('');
};

const AddEmployee = ({ onAdded }) => {
  const [form, setForm] = useState({ name: '', email: '', password: newPassword() });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);
  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setCreated(null);
    setCopied(false);
    try {
      const login = { name: form.name.trim(), email: form.email.trim().toLowerCase(), password: form.password };
      onAdded(await createStaff(login));
      setCreated(login);
      setForm({ name: '', email: '', password: newPassword() });
    } catch (err) {
      console.error('Error adding employee:', err);
      setError(staffError(err));
    } finally {
      setSaving(false);
    }
  };

  const details = created && `Niyati Group employee login\nPage: ${window.location.origin}/staff\nID: ${created.email}\nPassword: ${created.password}`;
  const copy = () => navigator.clipboard.writeText(details).then(() => setCopied(true), () => setError('Could not copy. Select the text and copy it by hand.'));

  return (
    <form onSubmit={handleSubmit} className={card} autoComplete="off">
      <h2 className="text-xl text-slate-800 mb-5">Add an employee</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <label><span className={label}>Name</span><input required maxLength="100" value={form.name} onChange={set('name')} className={control} /></label>
        <label><span className={label}>Login ID (their email)</span><input type="email" required maxLength="200" autoComplete="off" value={form.email} onChange={set('email')} className={control} /></label>
        <label><span className={label}>Password</span><input required minLength="8" maxLength="100" autoComplete="off" value={form.password} onChange={set('password')} className={control} /></label>
      </div>
      <button type="submit" disabled={saving}
        className="mt-6 w-full sm:w-auto px-8 py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer">
        <FiUserPlus aria-hidden="true" /> {saving ? 'Creating...' : 'Create login'}
      </button>
      {error && <p role="alert" className="mt-4 text-red-600 font-bold">{error}</p>}
      {created && (
        <div role="status" className="mt-5 p-4 rounded-xl bg-gold-100 border border-gold-300">
          <p className="font-bold text-slate-800 mb-2">Login created for {created.name}. The password is shown only now, so copy it.</p>
          <p className="whitespace-pre-line break-words text-sm text-slate-800 mb-3">{details}</p>
          <button type="button" onClick={copy} className="px-4 py-2.5 bg-teal-700 text-white rounded-lg text-sm font-bold inline-flex items-center gap-2 cursor-pointer">
            <FiCopy aria-hidden="true" /> {copied ? 'Copied' : 'Copy login details'}
          </button>
        </div>
      )}
    </form>
  );
};

const AdminStaff = () => {
  const [staff, setStaff] = useState([]);
  const [work, setWork] = useState([]);
  const [from, setFrom] = useState(RANGES[2][1]);
  const [to, setTo] = useState(isoDate);
  const [person, setPerson] = useState('all');
  const [staffStatus, setStaffStatus] = useState('loading');
  const [workStatus, setWorkStatus] = useState('loading');

  useEffect(() => {
    getDocs(query(collection(db, STAFF_COLLECTION), orderBy('name')))
      .then((snapshot) => {
        setStaff(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setStaffStatus('ready');
      })
      .catch((error) => {
        console.error('Error loading employees:', error);
        setStaffStatus('error');
      });
  }, []);

  useEffect(() => {
    let current = true;
    getDocs(query(collection(db, WORK_COLLECTION), where('date', '>=', from), where('date', '<=', to), orderBy('date', 'desc')))
      .then((snapshot) => {
        if (!current) return;
        setWork(snapshot.docs.map((d) => ({ id: d.id, ...d.data(), addedOn: isoDate(d.data().createdAt?.toDate()) })));
        setWorkStatus('ready');
      })
      .catch((error) => {
        console.error('Error loading work:', error);
        if (current) setWorkStatus('error');
      });
    return () => { current = false; };
  }, [from, to]);

  const setRange = (start, end) => {
    if (!start || !end || (start === from && end === to)) return;
    setWorkStatus('loading');
    setFrom(start);
    setTo(end);
  };

  const nameOf = (uid) => staff.find((s) => s.id === uid)?.name || 'Unknown';
  const shown = work.filter((w) => person === 'all' || w.uid === person);
  const totals = staff
    .filter((s) => (person === 'all' ? s.active || work.some((w) => w.uid === s.id) : s.id === person))
    .map((s) => {
      const own = work.filter((w) => w.uid === s.id);
      const done = own.filter((w) => w.status === DONE);
      const types = {};
      done.forEach((w) => { types[w.type] = (types[w.type] || 0) + w.quantity; });
      return {
        ...s, done: done.reduce((sum, w) => sum + w.quantity, 0), open: own.filter((w) => w.status === IN_PROGRESS).length,
        types: Object.entries(types).sort((a, b) => b[1] - a[1]).map(([type, count]) => `${type} ${count}`).join(', '),
      };
    })
    .sort((a, b) => b.done - a.done);

  const setActive = async ({ id, name, active }) => {
    if (active && !window.confirm(`Stop ${name}'s access? Their saved work stays.`)) return;
    try {
      await updateDoc(doc(db, STAFF_COLLECTION, id), { active: !active });
      setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, active: !active } : s)));
    } catch (error) {
      console.error('Error changing access:', error);
      alert(staffError(error));
    }
  };

  const resetPassword = async ({ name, email }) => {
    if (!window.confirm(`Email ${name} a link to set a new password? It goes to ${email}.`)) return;
    try {
      await sendPasswordLink(email);
      alert(`Link sent to ${email}.`);
    } catch (error) {
      console.error('Error sending password link:', error);
      alert(staffError(error));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this work entry? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, WORK_COLLECTION, id));
      setWork((prev) => prev.filter((w) => w.id !== id));
    } catch (error) {
      console.error('Error deleting work:', error);
      alert(staffError(error));
    }
  };

  const exportCsv = () => downloadCsv(`employee-work-${from}-to-${to}.csv`, [
    ['Date', 'Employee', 'Type of work', 'Customer', 'How many', 'Status', 'Note', 'Added on'],
    ...shown.map((w) => [w.date, nameOf(w.uid), w.type, w.customer, w.quantity, w.status, w.note, w.addedOn]),
  ]);

  return (
    <div className="min-h-screen bg-[var(--niyati-bg)] py-12">
      <div className="max-w-5xl mx-auto px-4 md:px-6 space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">Employees and work</h1>
          <p className="text-slate-600">Create logins and see how much work each person did.</p>
        </div>

        <section className={card}>
          <h2 className="text-xl text-slate-800 mb-5">Work report</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {RANGES.map(([name, start]) => (
              <button key={name} type="button" aria-pressed={from === start() && to === isoDate()} onClick={() => setRange(start(), isoDate())}
                className="px-4 py-2.5 rounded-lg text-sm font-bold border border-teal-200 text-teal-800 aria-pressed:bg-teal-700 aria-pressed:text-white cursor-pointer">{name}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end mb-6">
            <label><span className={label}>From</span><input type="date" max={to} value={from} onChange={(e) => setRange(e.target.value, to)} className={control} /></label>
            <label><span className={label}>To</span><input type="date" min={from} value={to} onChange={(e) => setRange(from, e.target.value)} className={control} /></label>
            <label><span className={label}>Employee</span>
              <select value={person} onChange={(e) => setPerson(e.target.value)} className={control}>
                <option value="all">Everyone</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
            <button type="button" onClick={exportCsv} disabled={workStatus !== 'ready' || !shown.length}
              className="px-4 py-3 bg-teal-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"><FiDownload aria-hidden="true" /> Excel (CSV)</button>
          </div>

          {workStatus === 'loading' && <p className="text-slate-500">Loading...</p>}
          {workStatus === 'error' && <p role="alert" className="text-red-600 font-bold">Could not load the work. Check that the latest Firestore rules are published.</p>}
          {workStatus === 'ready' && totals.length > 0 && (
            <table className="w-full text-sm text-left mb-6">
              <thead><tr className="border-b-2 border-gold-500 text-slate-700"><th className="py-2 pr-3">Employee</th><th className="py-2 pr-3 text-right">Done</th><th className="py-2 text-right">In progress</th></tr></thead>
              <tbody>
                {totals.map((t) => (
                  <tr key={t.id} className="border-b border-teal-100 align-top">
                    <td className="py-3 pr-3"><span className="font-bold text-slate-800">{t.name}</span>{t.types && <span className="block text-xs text-slate-600">{t.types}</span>}</td>
                    <td className="py-3 pr-3 text-right font-bold text-teal-700 text-base">{t.done}</td>
                    <td className="py-3 text-right text-base">{t.open}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {workStatus === 'ready' && !shown.length && <p className="text-slate-500">No work added in these dates.</p>}
          {workStatus === 'ready' && (
            <ul className="divide-y divide-teal-100">
              {shown.map((w) => (
                <li key={w.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0 text-sm">
                    <p className="font-bold text-slate-800">{w.type}{w.quantity > 1 && ` × ${w.quantity}`}{w.customer && `, ${w.customer}`}</p>
                    {w.note && <p className="text-slate-600 break-words">{w.note}</p>}
                    <p className="text-xs text-slate-500 mt-1">{nameOf(w.uid)}, {readableDate(w.date)}, {w.status}{w.addedOn !== w.date && ` (added ${readableDate(w.addedOn)})`}</p>
                  </div>
                  <button type="button" onClick={() => handleDelete(w.id)} aria-label={`Delete ${w.type} entry by ${nameOf(w.uid)}`} className="p-2.5 text-red-600 shrink-0 cursor-pointer"><FiTrash2 /></button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={card}>
          <h2 className="text-xl text-slate-800 mb-4">Employees</h2>
          {staffStatus === 'loading' && <p className="text-slate-500">Loading...</p>}
          {staffStatus === 'error' && <p role="alert" className="text-red-600 font-bold">Could not load the employees. Check that the latest Firestore rules are published.</p>}
          {staffStatus === 'ready' && !staff.length && <p className="text-slate-500">No employees yet. Add the first one below.</p>}
          <ul className="divide-y divide-teal-100">
            {staff.map((s) => (
              <li key={s.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-slate-800">{s.name}{!s.active && <span className="ml-2 text-xs text-red-600">Access stopped</span>}</p>
                  <p className="text-sm text-slate-600 break-all">{s.email}</p>
                </div>
                <div className="flex gap-4 text-sm font-bold">
                  <button type="button" onClick={() => resetPassword(s)} className="py-2 text-teal-700 cursor-pointer">Reset password</button>
                  <button type="button" onClick={() => setActive(s)} className={`py-2 cursor-pointer ${s.active ? 'text-red-600' : 'text-teal-700'}`}>{s.active ? 'Stop access' : 'Allow access'}</button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <AddEmployee onAdded={(s) => setStaff((prev) => [...prev, s].sort((a, b) => a.name.localeCompare(b.name)))} />
      </div>
    </div>
  );
};

export default AdminStaff;
