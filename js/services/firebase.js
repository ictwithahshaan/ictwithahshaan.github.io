/**
 * IWA Digital Academy — Firebase Modular SDK v10 Loader
 * Loads official Firebase ESM modules on demand when valid public configuration is provided.
 * Keeps all public pages runnable with zero errors when Firebase is not yet configured.
 */

import {
  FIREBASE_SDK_VERSION,
  getFirebaseConfig,
  isFirebaseConfigured,
} from '../config/firebaseConfig.js';

const CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;

let bundlePromise = null;
let cachedBundle = null;

/**
 * Lazily initializes Firebase App, Auth, and Firestore using Modular ESM SDK.
 * @returns {Promise<{
 *   ready: boolean,
 *   configured: boolean,
 *   app: object|null,
 *   auth: object|null,
 *   db: object|null,
 *   authMod: object|null,
 *   firestoreMod: object|null,
 *   error: string|null
 * }>}
 */
export async function initFirebase() {
  if (cachedBundle) return cachedBundle;
  if (bundlePromise) return bundlePromise;

  const config = getFirebaseConfig();
  if (!isFirebaseConfigured(config)) {
    cachedBundle = {
      ready: false,
      configured: false,
      app: null,
      auth: null,
      db: null,
      authMod: null,
      firestoreMod: null,
      error: 'Firebase Web App configuration has not been supplied yet.',
    };
    return cachedBundle;
  }

  bundlePromise = (async () => {
    try {
      const [appMod, authMod, firestoreMod] = await Promise.all([
        import(`${CDN_BASE}/firebase-app.js`),
        import(`${CDN_BASE}/firebase-auth.js`),
        import(`${CDN_BASE}/firebase-firestore.js`),
      ]);

      const existingApps = appMod.getApps ? appMod.getApps() : [];
      const app =
        existingApps.length > 0 ? existingApps[0] : appMod.initializeApp(config);
      const auth = authMod.getAuth(app);
      const db = firestoreMod.getFirestore(app);

      cachedBundle = {
        ready: true,
        configured: true,
        app,
        auth,
        db,
        authMod,
        firestoreMod,
        error: null,
      };
      return cachedBundle;
    } catch (err) {
      cachedBundle = {
        ready: false,
        configured: true,
        app: null,
        auth: null,
        db: null,
        authMod: null,
        firestoreMod: null,
        error: err?.message || 'Failed to load Firebase SDK modules.',
      };
      return cachedBundle;
    }
  })();

  return bundlePromise;
}

export function getFirebaseStatus() {
  if (cachedBundle) {
    return {
      ready: cachedBundle.ready,
      configured: cachedBundle.configured,
      error: cachedBundle.error,
    };
  }
  return {
    ready: false,
    configured: isFirebaseConfigured(),
    error: null,
  };
}
