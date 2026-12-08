import { collection, doc, updateDoc, getDocs, getDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { demoStore } from './demoStore';

const COLLECTION = 'users';

export async function listAllUsers() {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return demoStore.getAll(COLLECTION);
}

export async function getUserById(id) {
  if (isFirebaseConfigured) {
    const snap = await getDoc(doc(db, COLLECTION, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  }
  return demoStore.getById(COLLECTION, id);
}

export async function updateUserProfile(id, patch) {
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COLLECTION, id), patch);
    const snap = await getDoc(doc(db, COLLECTION, id));
    return { id, ...snap.data() };
  }
  return demoStore.update(COLLECTION, id, patch);
}

export async function setUserActive(id, active) {
  return updateUserProfile(id, { active });
}
