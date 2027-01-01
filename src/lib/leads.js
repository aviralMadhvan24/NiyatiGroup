import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export const LEADS_COLLECTION = 'calculatorLeads';
const FALLBACK_URL = 'https://formspree.io/f/meozelgj'; // emails the lead if the database refuses it

let lastSaved = '';

// Records who used which calculator. Never throws: a failed save must not stop
// the visitor from seeing their result.
export const saveLead = async ({ calculator, name, phone, email, details }) => {
  const lead = { calculator, name: name.trim(), phone: phone.trim(), email: email || '', details };
  const key = JSON.stringify(lead);
  if (key === lastSaved) return;
  lastSaved = key;
  try {
    await addDoc(collection(db, LEADS_COLLECTION), { ...lead, createdAt: serverTimestamp() });
  } catch (error) {
    console.error('Could not save calculator lead, emailing it instead:', error);
    try {
      await fetch(FALLBACK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...lead, details: JSON.stringify(details) }),
      });
    } catch (fallbackError) {
      console.error('Could not email calculator lead:', fallbackError);
    }
  }
};
