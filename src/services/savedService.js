import { collection, doc, addDoc, deleteDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { demoStore } from './demoStore';

const COLLECTION = 'savedItems';

export async function listSavedByStudent(studentId) {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((s) => s.studentId === studentId);
  }
  return demoStore.query(COLLECTION, (s) => s.studentId === studentId);
}

export async function isInternshipSaved(studentId, internshipId) {
  const saved = await listSavedByStudent(studentId);
  return saved.find((s) => s.internshipId === internshipId) || null;
}

export async function saveInternship(studentId, internshipId) {
  const existing = await isInternshipSaved(studentId, internshipId);
  if (existing) return existing;
  const payload = { studentId, internshipId };
  if (isFirebaseConfigured) {
    const ref = await addDoc(collection(db, COLLECTION), { ...payload, savedAt: serverTimestamp() });
    return { id: ref.id, ...payload };
  }
  return demoStore.add(COLLECTION, { ...payload, savedAt: Date.now() });
}

export async function unsaveInternship(studentId, internshipId) {
  const existing = await isInternshipSaved(studentId, internshipId);
  if (!existing) return;
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, COLLECTION, existing.id));
    return;
  }
  demoStore.remove(COLLECTION, existing.id);
}
