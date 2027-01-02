import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { notifyOffice } from './notify';

export const LEADS_COLLECTION = 'calculatorLeads';

let last = { key: '', ref: '' };

// For example NG-270101-4F7K: the date, then four random characters.
const newReference = () => {
  const now = new Date();
  const date = [now.getFullYear() % 100, now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('');
  const letters = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const code = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => letters[n % letters.length]).join('');
  return `NG-${date}-${code}`;
};

const store = async (lead) => {
  const { calculator, name, phone, email, details } = lead;
  const figures = Object.entries(details).map(([key, value]) => `${key}: ${value}`).join(', ');
  notifyOffice(`${calculator}: ${name}`, { calculator, name, phone, email, details: figures });
  try {
    await addDoc(collection(db, LEADS_COLLECTION), { ...lead, createdAt: serverTimestamp() });
  } catch (error) {
    console.error('Could not save calculator lead:', error);
  }
};

// Records who used which calculator and returns its reference number at once.
// Saving and emailing happen in the background and never throw: a failed save must not
// stop the visitor from seeing their result.
export const saveLead = ({ calculator, name, phone, email, details }) => {
  const lead = { calculator, name: name.trim(), phone: phone.trim(), email: (email || '').trim(), details };
  const key = JSON.stringify(lead);
  if (key === last.key) return last.ref; // same person, same figures: one record
  last = { key, ref: newReference() };
  store({ ...lead, details: { ref: last.ref, ...details } });
  return last.ref;
};

// Who a result belongs to, as printed on the PDF.
export const customerRecord = ({ name, phone, email, reference }) => ({
  name: name.trim(), phone: phone.trim(), email: email.trim(), reference,
  when: new Date().toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
});
