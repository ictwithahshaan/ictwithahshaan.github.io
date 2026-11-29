/**
 * Firebase Web App Configuration — Example Template
 *
 * Instructions:
 * 1. Create or open your Firebase project in https://console.firebase.google.com
 * 2. Register a Web App (</>) to obtain your public Firebase Web App config.
 * 3. Copy these values into js/config/firebaseConfig.js (or inject window.__IWA_FIREBASE_CONFIG__ before js/app.js).
 * 4. In Firebase Console -> Authentication -> Sign-in method:
 *    - Enable "Google"
 *    - Enable "Email/Password"
 * 5. In Firebase Console -> Authentication -> Settings -> Authorized domains:
 *    - Add: ictwithahshaan.edu.lk
 *    - Add: ictwithahshaan.github.io
 *    - Keep: localhost (and 127.0.0.1 for local testing)
 * 6. Deploy firestore.rules and storage.rules to secure Firestore & Storage.
 *
 * NOTE: Firebase Web App config identifies your Firebase project and is NOT a secret.
 * Real access control is enforced server-side by firestore.rules and Firebase Authentication.
 * NEVER place Firebase Admin SDK service account keys in this repository.
 */

export const FIREBASE_CONFIG_EXAMPLE = {
  apiKey: 'YOUR_FIREBASE_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_FIREBASE_APP_ID',
};
