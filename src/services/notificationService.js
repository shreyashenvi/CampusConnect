import { collection, doc, addDoc, updateDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { demoStore } from './demoStore';
import { isDeadlineSoon, isDeadlineExpired } from '../utils/dateUtils';

const COLLECTION = 'notifications';

export async function listNotificationsForUser(userId) {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.timestamp?.toDate ? b.timestamp.toDate() : b.timestamp) - new Date(a.timestamp?.toDate ? a.timestamp.toDate() : a.timestamp));
  }
  return demoStore
    .query(COLLECTION, (n) => n.userId === userId)
    .sort((a, b) => b.timestamp - a.timestamp);
}

export async function createNotification({ userId, type, message, internshipId = null }) {
  const payload = { userId, type, message, internshipId, read: false };
  if (isFirebaseConfigured) {
    await addDoc(collection(db, COLLECTION), { ...payload, timestamp: serverTimestamp() });
    return;
  }
  demoStore.add(COLLECTION, { ...payload, timestamp: Date.now() });
}

export async function markNotificationRead(id) {
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, COLLECTION, id), { read: true });
    return;
  }
  demoStore.update(COLLECTION, id, { read: true });
}

export async function markAllNotificationsRead(userId) {
  const notifications = await listNotificationsForUser(userId);
  await Promise.all(notifications.filter((n) => !n.read).map((n) => markNotificationRead(n.id)));
}

/**
 * Computes live deadline reminders for a student from their saved internships
 * and active applications - this is what powers the demo-mode reminders
 * described in the README (no Cloud Functions required to see them locally).
 */
export function computeDeadlineReminders(internships, thresholdDays = 3) {
  return internships
    .map((i) => ({ internship: i, soon: isDeadlineSoon(i.deadline, thresholdDays), expired: isDeadlineExpired(i.deadline) }))
    .filter((r) => r.soon || r.expired);
}
