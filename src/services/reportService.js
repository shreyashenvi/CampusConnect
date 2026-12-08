import { collection, doc, addDoc, updateDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { demoStore } from './demoStore';

const COLLECTION = 'reports';

export async function listAllReports() {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return demoStore.getAll(COLLECTION);
}

export async function createReport({ reporterId, internshipId, reason, explanation }) {
  const payload = { reporterId, internshipId, reason, explanation, status: 'Open', adminNote: '' };
  if (isFirebaseConfigured) {
    const ref = await addDoc(collection(db, COLLECTION), { ...payload, createdAt: serverTimestamp() });
    return { id: ref.id, ...payload };
  }
  return demoStore.add(COLLECTION, { ...payload, createdAt: Date.now() });
}

export async function resolveReport(id, { adminNote, status = 'Resolved' }) {
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COLLECTION, id), { status, adminNote });
    return;
  }
  demoStore.update(COLLECTION, id, { status, adminNote });
}
