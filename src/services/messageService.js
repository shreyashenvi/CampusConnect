import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { demoStore } from './demoStore';

const COLLECTION = 'messages';

export function buildConversationId(studentId, recruiterId, internshipId) {
  return `${studentId}_${recruiterId}_${internshipId}`;
}

export async function listAllMessages() {
  if (isFirebaseConfigured) {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return demoStore.getAll(COLLECTION);
}

export async function listMessagesForConversation(conversationId) {
  const all = await listAllMessages();
  return all
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => new Date(a.timestamp?.toDate ? a.timestamp.toDate() : a.timestamp) - new Date(b.timestamp?.toDate ? b.timestamp.toDate() : b.timestamp));
}

/** Returns one row per conversation this user participates in, newest first. */
export async function listConversationsForUser(userId) {
  const all = await listAllMessages();
  const mine = all.filter((m) => m.senderId === userId || m.receiverId === userId);
  const byConversation = new Map();
  mine.forEach((m) => {
    const existing = byConversation.get(m.conversationId);
    const ts = new Date(m.timestamp?.toDate ? m.timestamp.toDate() : m.timestamp).getTime();
    if (!existing || ts > existing._ts) {
      byConversation.set(m.conversationId, { ...m, _ts: ts });
    }
  });
  return Array.from(byConversation.values()).sort((a, b) => b._ts - a._ts);
}

export async function sendMessage({ conversationId, internshipId, senderId, receiverId, text }) {
  if (!text?.trim()) throw new Error('Message cannot be empty.');
  const payload = { conversationId, internshipId, senderId, receiverId, text: text.trim() };
  if (isFirebaseConfigured) {
    const ref = await addDoc(collection(db, COLLECTION), { ...payload, timestamp: serverTimestamp() });
    return { id: ref.id, ...payload };
  }
  return demoStore.add(COLLECTION, { ...payload, timestamp: Date.now() });
}
