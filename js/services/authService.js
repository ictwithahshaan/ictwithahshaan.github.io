/**
 * IWA Digital Academy — Authentication & Student Profile Service (Phase 03)
 *
 * Features:
 * - Firebase Auth: Google Sign-In, Email/Password Sign-In & Sign-Up, Forgot Password, Logout
 * - Cloud Firestore Student Profiles (`users/{uid}`)
 * - Verified Admin Check (Auth Custom Claims OR server-managed `admins/{uid}` doc)
 * - Pure Role-Based Route Guard Evaluator (`checkRouteAccess`)
 */

import { initFirebase } from './firebase.js';

export const ALLOWED_GRADES = ['Grade 10', 'Grade 11'];

const listeners = new Set();
let authReadyResolve = null;
let authReadyPromise = new Promise((resolve) => {
  authReadyResolve = resolve;
});
let initialized = false;

let state = {
  status: 'initializing', // 'initializing' | 'unconfigured' | 'guest' | 'authenticated'
  configured: false,
  user: null,
  profile: null,
  profileComplete: false,
  role: 'guest', // 'guest' | 'student' | 'admin'
  isAdmin: false,
  error: null,
};

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => {
    try {
      fn(state);
    } catch {
      // Keep subscribers isolated
    }
  });
}

export function getAuthState() {
  return state;
}

export function subscribeAuth(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function waitForAuthReady() {
  return authReadyPromise;
}

/* ---------- Pure Validation & Helper Utilities ---------- */

export function isProfileComplete(profile) {
  if (!profile || typeof profile !== 'object') return false;
  const hasName =
    typeof profile.firstName === 'string' &&
    profile.firstName.trim().length > 0 &&
    typeof profile.lastName === 'string' &&
    profile.lastName.trim().length > 0;
  const hasEmail = typeof profile.email === 'string' && profile.email.includes('@');
  const hasGrade = ALLOWED_GRADES.includes(profile.grade);
  const hasSchool = typeof profile.school === 'string' && profile.school.trim().length >= 2;
  const hasCity = typeof profile.city === 'string' && profile.city.trim().length >= 2;
  return hasName && hasEmail && hasGrade && hasSchool && hasCity;
}

export function splitDisplayName(displayName = '') {
  const cleaned = String(displayName || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return { firstName: '', lastName: '' };
  const parts = cleaned.split(' ');
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

export function validateProfileInput(input = {}) {
  const firstName = String(input.firstName || '').trim();
  const lastName = String(input.lastName || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const grade = String(input.grade || '').trim();
  const school = String(input.school || '').trim();
  const city = String(input.city || '').trim();

  const errors = {};
  if (firstName.length < 1 || firstName.length > 60) {
    errors.firstName = 'Please enter your first name.';
  }
  if (lastName.length < 1 || lastName.length > 60) {
    errors.lastName = 'Please enter your last name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }
  if (!ALLOWED_GRADES.includes(grade)) {
    errors.grade = 'Please select Grade 10 or Grade 11.';
  }
  if (school.length < 2 || school.length > 120) {
    errors.school = 'Please enter your school name.';
  }
  if (city.length < 2 || city.length > 80) {
    errors.city = 'Please enter your city.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: { firstName, lastName, email, grade, school, city },
  };
}

export function formatAuthError(error) {
  const code = error?.code || '';
  const map = {
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/invalid-credential': 'Incorrect email or password. Please try again.',
    'auth/user-not-found': 'No account found with this email address.',
    'auth/wrong-password': 'Incorrect password. Please try again or reset your password.',
    'auth/email-already-in-use': 'An account with this email already exists. Please log in instead.',
    'auth/weak-password': 'Password must be at least 6 characters long.',
    'auth/popup-closed-by-user': 'Google sign-in popup was closed before completing.',
    'auth/popup-blocked': 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.',
    'auth/cancelled-popup-request': 'Another sign-in popup is already open.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
    'auth/unauthorized-domain':
      'This domain is not yet authorized in Firebase Authentication settings.',
    'permission-denied':
      'Permission denied by Firestore Security Rules. Please contact the administrator.',
  };
  return map[code] || error?.message || 'An unexpected authentication error occurred.';
}

/**
 * Pure Role-Based Route Guard Evaluator
 * @param {{ guestOnly?: boolean, requiresAuth?: boolean, requiresProfileComplete?: boolean, requiresAdmin?: boolean }} guard
 * @param {typeof state} authState
 * @param {string} currentPath
 */
export function checkRouteAccess(guard = {}, authState = state, currentPath = '/') {
  if (!guard || (!guard.guestOnly && !guard.requiresAuth && !guard.requiresAdmin)) {
    return { allowed: true };
  }

  if (authState.status === 'initializing') {
    return { allowed: false, action: 'loading' };
  }

  // Guest-only routes (#/login, #/signup)
  if (guard.guestOnly) {
    if (authState.status === 'authenticated') {
      return {
        allowed: false,
        action: 'redirect',
        to: authState.profileComplete ? '#/dashboard' : '#/complete-profile',
      };
    }
    return { allowed: true };
  }

  // Admin-protected routes (#/admin, #/admin/*)
  if (guard.requiresAdmin) {
    if (authState.status !== 'authenticated') {
      const next = encodeURIComponent(currentPath);
      return { allowed: false, action: 'redirect', to: `#/login?next=${next}` };
    }
    if (!authState.isAdmin) {
      return {
        allowed: false,
        action: 'forbidden',
        reason: 'Administrator access is required to view this area.',
      };
    }
    return { allowed: true };
  }

  // Authenticated student routes (#/complete-profile, #/dashboard*)
  if (guard.requiresAuth) {
    if (authState.status !== 'authenticated') {
      const next = encodeURIComponent(currentPath);
      return { allowed: false, action: 'redirect', to: `#/login?next=${next}` };
    }

    if (guard.requiresProfileComplete && !authState.profileComplete) {
      return { allowed: false, action: 'redirect', to: '#/complete-profile' };
    }

    if (guard.onlyIncompleteProfile && authState.profileComplete) {
      return { allowed: false, action: 'redirect', to: '#/dashboard' };
    }
  }

  return { allowed: true };
}

/* ---------- Firebase Auth & Firestore Sync ---------- */

async function resolveAdminPrivileges(bundle, user) {
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult?.claims?.admin === true) {
      return true;
    }
  } catch {
    // Fall through to server-managed admins/{uid} check
  }

  try {
    const { doc, getDoc } = bundle.firestoreMod;
    const adminSnap = await getDoc(doc(bundle.db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

async function fetchUserProfile(bundle, uid) {
  const { doc, getDoc } = bundle.firestoreMod;
  const snap = await getDoc(doc(bundle.db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function initAuth() {
  if (initialized) return authReadyPromise;
  initialized = true;

  const bundle = await initFirebase();
  if (!bundle.ready) {
    setState({
      status: 'unconfigured',
      configured: bundle.configured,
      user: null,
      profile: null,
      profileComplete: false,
      role: 'guest',
      isAdmin: false,
      error: bundle.error,
    });
    authReadyResolve(state);
    return authReadyPromise;
  }

  const { onAuthStateChanged } = bundle.authMod;
  let firstResolved = false;

  onAuthStateChanged(bundle.auth, async (firebaseUser) => {
    if (!firebaseUser) {
      setState({
        status: 'guest',
        configured: true,
        user: null,
        profile: null,
        profileComplete: false,
        role: 'guest',
        isAdmin: false,
        error: null,
      });
      if (!firstResolved) {
        firstResolved = true;
        authReadyResolve(state);
      }
      return;
    }

    try {
      const [profile, isAdmin] = await Promise.all([
        fetchUserProfile(bundle, firebaseUser.uid),
        resolveAdminPrivileges(bundle, firebaseUser),
      ]);

      const complete = isProfileComplete(profile);
      setState({
        status: 'authenticated',
        configured: true,
        user: {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || '',
          photoURL: firebaseUser.photoURL || null,
          providerId: firebaseUser.providerData?.[0]?.providerId || 'password',
        },
        profile,
        profileComplete: complete,
        role: isAdmin ? 'admin' : 'student',
        isAdmin,
        error: null,
      });
    } catch (err) {
      setState({
        status: 'authenticated',
        configured: true,
        user: {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || '',
          photoURL: firebaseUser.photoURL || null,
          providerId: firebaseUser.providerData?.[0]?.providerId || 'password',
        },
        profile: null,
        profileComplete: false,
        role: 'student',
        isAdmin: false,
        error: formatAuthError(err),
      });
    } finally {
      if (!firstResolved) {
        firstResolved = true;
        authReadyResolve(state);
      }
    }
  });

  return authReadyPromise;
}

async function requireReadyBundle() {
  const bundle = await initFirebase();
  if (!bundle.ready) {
    throw new Error(
      'Firebase is not configured yet. Add your Firebase Web App config in js/config/firebaseConfig.js to enable authentication.'
    );
  }
  return bundle;
}

export async function signInWithGoogle() {
  const bundle = await requireReadyBundle();
  const { GoogleAuthProvider, signInWithPopup } = bundle.authMod;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(bundle.auth, provider);
  return cred.user;
}

export async function signInWithEmail(email, password) {
  const bundle = await requireReadyBundle();
  const { signInWithEmailAndPassword } = bundle.authMod;
  const cred = await signInWithEmailAndPassword(bundle.auth, email.trim(), password);
  return cred.user;
}

export async function signUpWithEmail(email, password) {
  const bundle = await requireReadyBundle();
  const { createUserWithEmailAndPassword } = bundle.authMod;
  const cred = await createUserWithEmailAndPassword(bundle.auth, email.trim(), password);
  return cred.user;
}

export async function sendPasswordReset(email) {
  const bundle = await requireReadyBundle();
  const { sendPasswordResetEmail } = bundle.authMod;
  await sendPasswordResetEmail(bundle.auth, email.trim());
}

export async function logoutUser() {
  const bundle = await initFirebase();
  if (bundle.ready && bundle.auth) {
    const { signOut } = bundle.authMod;
    await signOut(bundle.auth);
  }
  setState({
    status: bundle.ready ? 'guest' : 'unconfigured',
    user: null,
    profile: null,
    profileComplete: false,
    role: 'guest',
    isAdmin: false,
    error: null,
  });
}

/**
 * Creates or updates the student's profile in Cloud Firestore (`users/{uid}`).
 * Security: NEVER accepts a role parameter from client UI; always enforces `role: 'student'` on create
 * and preserves existing `role` on update (mirrored server-side by firestore.rules).
 */
export async function saveStudentProfile(input) {
  const bundle = await requireReadyBundle();
  const currentUser = bundle.auth.currentUser;
  if (!currentUser) {
    throw new Error('You must be signed in to save your profile.');
  }

  const validation = validateProfileInput({
    ...input,
    email: currentUser.email || input.email,
  });

  if (!validation.valid) {
    const firstErr = Object.values(validation.errors)[0];
    throw new Error(firstErr || 'Please check all required profile fields.');
  }

  const { doc, getDoc, setDoc, updateDoc, serverTimestamp } = bundle.firestoreMod;
  const userRef = doc(bundle.db, 'users', currentUser.uid);
  const existingSnap = await getDoc(userRef);

  const photoURL = currentUser.photoURL || existingSnap.data()?.photoURL || null;

  if (!existingSnap.exists()) {
    const payload = {
      uid: currentUser.uid,
      ...validation.sanitized,
      photoURL,
      role: 'student',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, payload);
  } else {
    const existing = existingSnap.data();
    await updateDoc(userRef, {
      uid: existing.uid || currentUser.uid,
      ...validation.sanitized,
      photoURL,
      role: existing.role || 'student',
      updatedAt: serverTimestamp(),
    });
  }

  const freshSnap = await getDoc(userRef);
  const savedProfile = freshSnap.data() || {
    uid: currentUser.uid,
    ...validation.sanitized,
    photoURL,
    role: state.isAdmin ? 'admin' : 'student',
  };

  setState({
    profile: savedProfile,
    profileComplete: isProfileComplete(savedProfile),
  });

  return savedProfile;
}
