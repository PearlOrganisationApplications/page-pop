// firebaseSetup.ts
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

// Your Firebase config (from google-services.json)
const firebaseConfig = {
  apiKey: "AIzaSyAjITlINqzA8uMKlsdS_CHNJkWnrfQWaDU",
  authDomain: "rollings-note.firebaseapp.com",
  projectId: "rollings-note",
  storageBucket: "rollings-note.firebasestorage.app",
  messagingSenderId: "123456789",
  appId: "1:123456789:android:abcd1234",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Log error to Firestore
export const logError = async (error: any, type: string) => {
  try {
    // Sanitize everything before saving
    const safeError = {
      type,
      message: typeof error?.message === "string"
        ? error.message
        : JSON.stringify(error?.message ?? error),
      stack: typeof error?.stack === "string"
        ? error.stack
        : null,
      raw: JSON.stringify(error, getCircularReplacer(), 2), // 👈 catch circulars
      timestamp: serverTimestamp(),
    };

    await addDoc(collection(db, "errorLogs"), safeError);
    console.log("✅ Error logged to Firestore");
  } catch (e) {
    console.error("❌ Failed to log error:", e);
  }
};

// Helper to handle circular JSON
function getCircularReplacer() {
  const seen = new WeakSet();
  return (_: any, value: any) => {
    if (typeof value === "object" && value !== null) {
      if (seen.has(value)) return "[Circular]";
      seen.add(value);
    }
    if (typeof value === "function") return "[Function]";
    return value;
  };
}

