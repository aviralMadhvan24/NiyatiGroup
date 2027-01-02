import { deleteApp, initializeApp } from 'firebase/app';
import { createUserWithEmailAndPassword, deleteUser, inMemoryPersistence, initializeAuth, sendPasswordResetEmail } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export const STAFF_COLLECTION = 'staff';
export const WORK_COLLECTION = 'workLogs';

export const WORK_TYPES = [
  'ITR filing', 'GST work', 'Company registration', 'Loan file', 'Investment', 'Insurance',
  'Job recruitment', 'Customer call', 'Customer visit', 'Document work', 'Other',
];
export const DONE = 'Done';
export const IN_PROGRESS = 'In progress';

// A date as YYYY-MM-DD in the device's own time zone.
export const isoDate = (date = new Date()) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
export const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return isoDate(date);
};
export const readableDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const MESSAGES = {
  'auth/email-already-in-use': 'This email already has an account. Use a different email for this employee.',
  'auth/invalid-email': 'This email address is not valid.',
  'auth/weak-password': 'Use a longer password, at least 8 characters.',
  'auth/operation-not-allowed': 'Turn on Email/Password sign-in in Firebase first (Authentication, Sign-in method).',
  'auth/invalid-credential': 'The email or password is wrong.',
  'auth/wrong-password': 'The email or password is wrong.',
  'auth/user-not-found': 'The email or password is wrong.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'No internet connection. Please try again.',
  'permission-denied': 'The database refused this. Publish the latest Firestore rules, then try again.',
};
export const staffError = (error) => MESSAGES[error.code] || 'Something went wrong. Please try again.';

// Creates the login in a second, temporary Firebase app. Doing it in the main
// one would sign the admin out and the new employee in.
export const createStaff = async ({ name, email, password }) => {
  const app = initializeApp(auth.app.options, `new-staff-${Date.now()}`);
  try {
    const { user } = await createUserWithEmailAndPassword(initializeAuth(app, { persistence: inMemoryPersistence }), email, password);
    try {
      const record = { name, email, active: true };
      await setDoc(doc(db, STAFF_COLLECTION, user.uid), { ...record, createdAt: serverTimestamp() });
      return { id: user.uid, ...record };
    } catch (error) {
      await deleteUser(user).catch(() => {}); // frees the email so the admin can try again
      throw error;
    }
  } finally {
    await deleteApp(app).catch(() => {});
  }
};

export const sendPasswordLink = (email) => sendPasswordResetEmail(auth, email);
