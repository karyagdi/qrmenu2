const FIREBASE_APP_URL = "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
const FIREBASE_FIRESTORE_URL = "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBli_KkHgp4vRRK1VqYbMJUvp26zXn44Vw",
  authDomain: "kafeqr-b5ff9.firebaseapp.com",
  projectId: "kafeqr-b5ff9",
  storageBucket: "kafeqr-b5ff9.firebasestorage.app",
  messagingSenderId: "223179248390",
  appId: "1:223179248390:web:fa6efa61c4ed27e9bd4487",
};

let clientPromise: Promise<{ db: unknown; firestore: any }> | null = null;

export function getFirebaseClient() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Firebase istemcisi yalnızca tarayıcıda kullanılabilir."));
  }

  if (!clientPromise) {
    clientPromise = Promise.all([
      import(/* @vite-ignore */ FIREBASE_APP_URL),
      import(/* @vite-ignore */ FIREBASE_FIRESTORE_URL),
    ]).then(([appModule, firestoreModule]: any[]) => {
      const existingApps = appModule.getApps();
      const app = existingApps.length > 0 ? existingApps[0] : appModule.initializeApp(firebaseConfig);
      const db = firestoreModule.getFirestore(app);
      return { db, firestore: firestoreModule };
    });
  }

  return clientPromise;
}
