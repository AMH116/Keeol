import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, PhoneAuthProvider } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

// Configuration loaded directly from the workspace config file
const firebaseConfig = {
  apiKey: "AIzaSyAB0ARLJ8Rq49cw1xflbwF3xTTFdS3YbrM",
  authDomain: "folkloric-jigsaw-lcf5x.firebaseapp.com",
  projectId: "folkloric-jigsaw-lcf5x",
  storageBucket: "folkloric-jigsaw-lcf5x.firebasestorage.app",
  messagingSenderId: "486629888391",
  appId: "1:486629888391:web:88c99595cbfa616fae8322",
  firestoreDatabaseId: "ai-studio-keeolrestaurant-d4941330-d938-419d-8295-27e8610bd0f2"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore with custom databaseId if provided and enable experimentalForceLongPolling and disable useFetchStreams to prevent connection issues in the sandbox environment
const firestoreSettings: any = {
  experimentalForceLongPolling: true,
  useFetchStreams: false
};

export const db = firebaseConfig.firestoreDatabaseId 
  ? initializeFirestore(app, firestoreSettings, firebaseConfig.firestoreDatabaseId)
  : initializeFirestore(app, firestoreSettings);

// Auth Providers
export const googleProvider = new GoogleAuthProvider();
// Set custom parameters if needed
googleProvider.setCustomParameters({ prompt: 'select_account' });

export default app;
