// Generic localStorage-backed "collection" engine used in demo mode.
// It mimics the small slice of Firestore's API that CampusConnect's
// service modules need (list / get / query / add / update / remove),
// so the rest of the app doesn't need to care which backend is active.

import {
  SAMPLE_USERS,
  SAMPLE_INTERNSHIPS,
  SAMPLE_APPLICATIONS,
  SAMPLE_SAVED_ITEMS,
  SAMPLE_REPORTS,
  SAMPLE_MESSAGES,
  SAMPLE_NOTIFICATIONS,
} from '../data/sampleData';

const PREFIX = 'campusconnect_demo_';
const SEED_FLAG = `${PREFIX}seeded_v1`;

const SEEDS = {
  users: SAMPLE_USERS,
  internships: SAMPLE_INTERNSHIPS,
  applications: SAMPLE_APPLICATIONS,
  savedItems: SAMPLE_SAVED_ITEMS,
  reports: SAMPLE_REPORTS,
  messages: SAMPLE_MESSAGES,
  notifications: SAMPLE_NOTIFICATIONS,
};

function key(collectionName) {
  return `${PREFIX}${collectionName}`;
}

function readCollection(collectionName) {
  try {
    const raw = localStorage.getItem(key(collectionName));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeCollection(collectionName, items) {
  localStorage.setItem(key(collectionName), JSON.stringify(items));
}

/** Seeds every demo collection once, the very first time the app loads. */
export function ensureSeeded() {
  if (localStorage.getItem(SEED_FLAG)) return;
  Object.entries(SEEDS).forEach(([collectionName, data]) => {
    if (!localStorage.getItem(key(collectionName))) {
      writeCollection(collectionName, data);
    }
  });
  localStorage.setItem(SEED_FLAG, '1');
}

/** Wipes all demo data and re-seeds from scratch (used by "Reset demo data"). */
export function resetDemoData() {
  Object.keys(SEEDS).forEach((collectionName) => localStorage.removeItem(key(collectionName)));
  localStorage.removeItem(SEED_FLAG);
  ensureSeeded();
}

function genId(collectionName) {
  return `${collectionName}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export const demoStore = {
  getAll(collectionName) {
    return readCollection(collectionName);
  },

  getById(collectionName, id) {
    return readCollection(collectionName).find((item) => item.id === id) || null;
  },

  query(collectionName, predicate) {
    return readCollection(collectionName).filter(predicate);
  },

  add(collectionName, data) {
    const items = readCollection(collectionName);
    const id = data.id || genId(collectionName);
    const record = { ...data, id };
    items.push(record);
    writeCollection(collectionName, items);
    return record;
  },

  update(collectionName, id, patch) {
    const items = readCollection(collectionName);
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) throw new Error(`${collectionName} record ${id} not found`);
    items[idx] = { ...items[idx], ...patch };
    writeCollection(collectionName, items);
    return items[idx];
  },

  remove(collectionName, id) {
    const items = readCollection(collectionName).filter((item) => item.id !== id);
    writeCollection(collectionName, items);
  },
};

// ---------------- Demo auth / session helpers ----------------

const SESSION_KEY = `${PREFIX}session_uid`;

export function getDemoSessionUid() {
  return localStorage.getItem(SESSION_KEY);
}

export function setDemoSessionUid(uid) {
  if (uid) localStorage.setItem(SESSION_KEY, uid);
  else localStorage.removeItem(SESSION_KEY);
}
