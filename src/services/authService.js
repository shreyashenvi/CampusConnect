import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import { demoStore, getDemoSessionUid, setDemoSessionUid } from './demoStore';
import { ROLES } from '../utils/constants';

/**
 * Registers a new user. `role` must be 'student' or 'recruiter' - the admin
 * role can never be selected here, by design (see README "Admin Setup").
 */
export async function registerUser({ role, email, password, profile }) {
  if (role !== ROLES.STUDENT && role !== ROLES.RECRUITER) {
    throw new Error('Only student or recruiter accounts can self-register.');
  }

  if (isFirebaseConfigured) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (profile.fullName) {
      await updateProfile(cred.user, { displayName: profile.fullName });
    }
    const userDoc = {
      uid: cred.user.uid,
      role,
      email,
      ...profile,
      active: true,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), userDoc);
    return { uid: cred.user.uid, ...userDoc };
  }

  // ---- Demo mode ----
  const existing = demoStore.query('users', (u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing.length) throw new Error('An account with this email already exists.');

  const uid = `demo-${role}-${Date.now()}`;
  const record = demoStore.add('users', {
    id: uid,
    uid,
    role,
    email,
    password,
    ...profile,
    active: true,
    createdAt: Date.now(),
  });
  setDemoSessionUid(uid);
  notifyDemoAuthChanged();
  return record;
}

export async function loginUser({ email, password }) {
  if (isFirebaseConfigured) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    if (!snap.exists()) throw new Error('No profile found for this account.');
    const profile = { id: snap.id, ...snap.data() };
    if (profile.active === false) {
      await signOut(auth);
      throw new Error('This account has been deactivated. Contact the administrator.');
    }
    return profile;
  }

  // ---- Demo mode ----
  const user = demoStore
    .getAll('users')
    .find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) throw new Error('Invalid email or password.');
  if (user.active === false) throw new Error('This account has been deactivated. Contact the administrator.');
  setDemoSessionUid(user.uid);
  notifyDemoAuthChanged();
  return user;
}

export async function logoutUser() {
  if (isFirebaseConfigured) {
    await signOut(auth);
    return;
  }
  setDemoSessionUid(null);
  notifyDemoAuthChanged();
}

export async function sendPasswordReset(email) {
  if (isFirebaseConfigured) {
    await sendPasswordResetEmail(auth, email);
    return { sent: true, mode: 'firebase' };
  }
  const user = demoStore.getAll('users').find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new Error('No account found with this email.');
  // Demo mode has no real email service - we are explicit about that rather
  // than pretending an email was sent.
  return { sent: false, mode: 'demo', message: `Demo mode: no email service is configured. Your demo password is "${user.password}".` };
}

/**
 * Subscribes to auth state. Calls back with the full user profile document
 * (or null when signed out). Returns an unsubscribe function.
 */
export function subscribeToAuth(callback) {
  if (isFirebaseConfigured) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        callback(null);
        return;
      }
      const snap = await getDoc(doc(db, 'users', fbUser.uid));
      callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    });
  }

  // ---- Demo mode: no real listener API, so we resolve once immediately
  // and expose a manual refresh via window events dispatched on login/logout.
  const resolveDemoUser = () => {
    const uid = getDemoSessionUid();
    if (!uid) return callback(null);
    const user = demoStore.getById('users', uid);
    callback(user || null);
  };
  resolveDemoUser();
  window.addEventListener('campusconnect-auth-changed', resolveDemoUser);
  return () => window.removeEventListener('campusconnect-auth-changed', resolveDemoUser);
}

export function notifyDemoAuthChanged() {
  window.dispatchEvent(new Event('campusconnect-auth-changed'));
}
