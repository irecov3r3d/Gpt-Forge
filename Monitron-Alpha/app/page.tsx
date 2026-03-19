'use client';

import { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';

// Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export default function Dashboard() {
  const [telemetry, setTelemetry] = useState<any[]>([]);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Monitor Auth State
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    // Only fetch data if the user is authenticated
    if (!user) {
      setTelemetry([]);
      return;
    }

    // Subscribe to the latest processed telemetry data
    const q = query(
      collection(db, 'processed_telemetry'),
      orderBy('processedAt', 'desc'),
      limit(20)
    );

    const unsubscribeDB = onSnapshot(q, (snapshot) => {
      const newData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTelemetry(newData);
    });

    return () => unsubscribeDB();
  }, [user]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Sign-in failed", error);
    }
  };

  const handleSignOut = () => {
    auth.signOut();
  };

  if (!user) {
    return (
      <div style={{ padding: '50px', fontFamily: 'sans-serif', textAlign: 'center' }}>
        <h1>Monitron-Alpha Dashboard</h1>
        <p>Please sign in to view real-time telemetry.</p>
        <button onClick={handleSignIn} style={{ padding: '10px 20px', fontSize: '16px' }}>
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Monitron-Alpha Dashboard</h1>
        <div>
          <span style={{ marginRight: '15px' }}>Logged in as {user.email}</span>
          <button onClick={handleSignOut}>Sign Out</button>
        </div>
      </div>
      <h2>Real-Time Telemetry Stream</h2>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #ccc', textAlign: 'left' }}>
            <th>ID</th>
            <th>Value</th>
            <th>Status</th>
            <th>Processed At</th>
          </tr>
        </thead>
        <tbody>
          {telemetry.map(item => (
            <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
              <td>{item.id}</td>
              <td>{item.value}</td>
              <td style={{ color: item.status === 'CRITICAL' ? 'red' : 'green' }}>
                {item.status}
              </td>
              <td>{item.processedAt ? new Date(item.processedAt.toDate()).toLocaleString() : 'Pending...'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
