import {
  collection, doc, addDoc, updateDoc, getDocs, getDoc, serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { demoStore } from './demoStore';

const COLLECTION = 'applications';

export async function listAllApplications() {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return demoStore.getAll(COLLECTION);
}

export async function listApplicationsByStudent(studentId) {
  const all = await listAllApplications();
  return all.filter((a) => a.studentId === studentId);
}

export async function listApplicationsByRecruiter(recruiterId) {
  const all = await listAllApplications();
  return all.filter((a) => a.recruiterId === recruiterId);
}

export async function listApplicationsForInternship(internshipId) {
  const all = await listAllApplications();
  return all.filter((a) => a.internshipId === internshipId);
}

export async function hasApplied(studentId, internshipId) {
  const all = await listAllApplications();
  return all.some((a) => a.studentId === studentId && a.internshipId === internshipId);
}

export async function applyToInternship({ studentId, internshipId, recruiterId, resumeUrl, coverLetter }) {
  if (await hasApplied(studentId, internshipId)) {
    throw new Error('You have already applied to this internship.');
  }
  const payload = {
    studentId, internshipId, recruiterId, resumeUrl, coverLetter,
    status: 'Submitted',
  };
  if (isFirebaseConfigured) {
    const ref = await addDoc(collection(db, COLLECTION), {
      ...payload, appliedAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ...payload };
  }
  return demoStore.add(COLLECTION, { ...payload, appliedAt: Date.now(), updatedAt: Date.now() });
}

export async function updateApplicationStatus(id, status) {
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COLLECTION, id), { status, updatedAt: serverTimestamp() });
    const snap = await getDoc(doc(db, COLLECTION, id));
    return { id, ...snap.data() };
  }
  return demoStore.update(COLLECTION, id, { status, updatedAt: Date.now() });
}
