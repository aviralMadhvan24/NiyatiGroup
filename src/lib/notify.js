// Emails the office when someone fills in a form. Formspree forwards each post to the owner's inbox.
const CONTACT_FORM = 'https://formspree.io/f/xjkokeey';
const OTHER_FORMS = 'https://formspree.io/f/meozelgj';

const post = async (url, fields) => {
  // Blank fields are left out: Formspree rejects the whole post if "email" is empty.
  const filled = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== '' && value != null));
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(filled),
  });
  if (!response.ok) throw new Error(`Email service answered ${response.status}`);
};

// The contact form has no other copy of the message, so a failure must reach the visitor.
export const sendContactMessage = (fields) => post(CONTACT_FORM, { ...fields, _subject: `New message from ${fields.name}` });

// For entries that are also in the database: a failed email is logged and never shown.
export const notifyOffice = (subject, fields) =>
  post(OTHER_FORMS, { _subject: subject, ...fields }).catch((error) => console.error('Could not email the office:', error));
