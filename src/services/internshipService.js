import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs, getDoc, serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { demoStore } from './demoStore';
import { VERIFICATION_STATUSES } from '../utils/constants';
import { toDate, isDeadlineExpired } from '../utils/dateUtils';

const COLLECTION = 'internships';

export async function listAllInternships() {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return demoStore.getAll(COLLECTION);
}

export async function getInternshipById(id) {
  if (isFirebaseConfigured) {
    const snap = await getDoc(doc(db, COLLECTION, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  }
  return demoStore.getById(COLLECTION, id);
}

export async function listInternshipsByRecruiter(recruiterId) {
  const all = await listAllInternships();
  return all.filter((i) => i.recruiterId === recruiterId);
}

export async function createInternship(recruiterId, data) {
  const payload = {
    ...data,
    recruiterId,
    verificationStatus: VERIFICATION_STATUSES.PENDING,
    reviewNote: '',
  };
  if (isFirebaseConfigured) {
    const ref = await addDoc(collection(db, COLLECTION), { ...payload, createdAt: serverTimestamp() });
    return { id: ref.id, ...payload };
  }
  return demoStore.add(COLLECTION, { ...payload, createdAt: Date.now() });
}

export async function updateInternship(id, patch) {
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COLLECTION, id), patch);
    const snap = await getDoc(doc(db, COLLECTION, id));
    return { id, ...snap.data() };
  }
  return demoStore.update(COLLECTION, id, patch);
}

export async function deleteInternship(id) {
  if (isFirebaseConfigured) {
    await deleteDoc(doc(db, COLLECTION, id));
    return;
  }
  demoStore.remove(COLLECTION, id);
}

/** Admin action: approve, reject or re-set a listing to pending. */
export async function setVerificationStatus(id, status, reviewNote = '') {
  return updateInternship(id, { verificationStatus: status, reviewNote });
}

/**
 * Applies every discovery-page filter + sort in one place so the listing
 * page, dashboard "recommended" widgets, etc. all behave consistently.
 */
export function filterAndSortInternships(internships, filters = {}) {
  const {
    search = '', domain = '', skills = [], location = '', workMode = '',
    duration = '', minStipend = '', eligibilityKeyword = '', sortBy = 'newest',
    excludeExpired = false, onlyVerified = false,
  } = filters;

  let result = internships.filter((i) => {
    if (onlyVerified && i.verificationStatus !== VERIFICATION_STATUSES.VERIFIED) return false;
    if (excludeExpired && isDeadlineExpired(i.deadline)) return false;

    if (search) {
      const q = search.toLowerCase();
      const haystack = `${i.title} ${i.companyName}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (domain && i.domain !== domain) return false;
    if (location && !i.location?.toLowerCase().includes(location.toLowerCase())) return false;
    if (workMode && i.workMode !== workMode) return false;
    if (duration && i.duration !== duration) return false;
    if (minStipend && Number(i.stipend || 0) < Number(minStipend)) return false;
    if (eligibilityKeyword && !i.eligibility?.toLowerCase().includes(eligibilityKeyword.toLowerCase())) return false;
    if (skills.length) {
      const internshipSkills = (i.skills || []).map((s) => s.toLowerCase());
      const matchesAny = skills.some((s) => internshipSkills.includes(s.toLowerCase()));
      if (!matchesAny) return false;
    }
    return true;
  });

  result = [...result].sort((a, b) => {
    if (sortBy === 'deadline') return toDate(a.deadline) - toDate(b.deadline);
    if (sortBy === 'stipend-high') return Number(b.stipend || 0) - Number(a.stipend || 0);
    if (sortBy === 'stipend-low') return Number(a.stipend || 0) - Number(b.stipend || 0);
    // newest
    return toDate(b.createdAt) - toDate(a.createdAt);
  });

  return result;
}

/** Counts how many of a student's skills overlap with an internship's required skills. */
export function matchScore(studentSkills = [], internshipSkills = []) {
  const studentSet = new Set(studentSkills.map((s) => s.toLowerCase()));
  const overlap = internshipSkills.filter((s) => studentSet.has(s.toLowerCase()));
  return { matched: overlap.length, total: internshipSkills.length, skills: overlap };
}

export function recommendInternships(internships, studentSkills = [], limit = 6) {
  return internships
    .filter((i) => i.verificationStatus === VERIFICATION_STATUSES.VERIFIED && !isDeadlineExpired(i.deadline))
    .map((i) => ({ internship: i, score: matchScore(studentSkills, i.skills || []).matched }))
    .sort((a, b) => b.score - a.score || toDate(b.internship.createdAt) - toDate(a.internship.createdAt))
    .slice(0, limit)
    .map((r) => r.internship);
}
