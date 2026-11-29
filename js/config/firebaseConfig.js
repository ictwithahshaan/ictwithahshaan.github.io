/**
 * IWA Digital Academy — Firebase Public Configuration Loader
 *
 * Safe for static GitHub Pages hosting:
 * - Contains NO invented credentials and NO Firebase Admin SDK secrets.
 * - Reads runtime config from `window.__IWA_FIREBASE_CONFIG__` if provided,
 *   or from the `FIREBASE_CONFIG` object below once populated by the project owner.
 * - All public pages (Phase 01 & 02) continue working cleanly even when unconfigured.
 */

const REQUIRED_KEYS = [
  'apiKey',
  'authDomain',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId',
];

/**
 * Populate these values with your real Firebase Web App configuration
 * from Firebase Console -> Project Settings -> General -> Your apps.
 */
export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

/**
 * Resolves active Firebase config (runtime override takes precedence over module object).
 * @returns {Record<string, string>}
 */
export function getFirebaseConfig() {
  const runtime =
    typeof window !== 'undefined' &&
    window.__IWA_FIREBASE_CONFIG__ &&
    typeof window.__IWA_FIREBASE_CONFIG__ === 'object'
      ? window.__IWA_FIREBASE_CONFIG__
      : null;

  return runtime || FIREBASE_CONFIG;
}

/**
 * Checks whether valid, non-placeholder Firebase Web App configuration has been supplied.
 * @param {Record<string, string>} [config]
 * @returns {boolean}
 */
export function isFirebaseConfigured(config = getFirebaseConfig()) {
  if (!config || typeof config !== 'object') return false;
  return REQUIRED_KEYS.every((key) => {
    const val = typeof config[key] === 'string' ? config[key].trim() : '';
    return val.length > 0 && !val.startsWith('YOUR_');
  });
}

export const FIREBASE_SDK_VERSION = '10.14.1';
