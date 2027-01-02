// context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  signOut, 
  signInWithEmailAndPassword, 
  signInWithPopup,
  GoogleAuthProvider
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, provider } from "../firebase";
import { ADMIN_EMAIL } from "../config/admin";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // The employee record: undefined while it is being checked, null for everyone who is not an employee.
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const check = Boolean(user) && user.email !== ADMIN_EMAIL;
      setStaff(check ? undefined : null);
      setUser(user);
      setLoading(false);
      if (!check) return;
      const settle = (record) => { if (auth.currentUser?.uid === user.uid) setStaff(record); };
      getDoc(doc(db, "staff", user.uid))
        .then((snapshot) => settle(snapshot.exists() ? snapshot.data() : null))
        .catch((error) => {
          console.error("Could not check employee access:", error);
          settle(null);
        });
    });
    return () => unsubscribe();
  }, []);

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const googleLogin = () => {
    return signInWithPopup(auth, provider);
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--niyati-bg)]">
       <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-100 border-t-teal-600"></div>
    </div>
  );

  // Fills in calculator forms. Blank for the office, who use them for customers.
  const isCustomer = user && staff === null && user.email !== ADMIN_EMAIL;
  const visitor = { name: (isCustomer && user.displayName) || "", email: (isCustomer && user.email) || "" };

  return (
    <AuthContext.Provider value={{ user, visitor, staff, loading, login, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);