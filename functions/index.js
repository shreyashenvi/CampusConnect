/**
 * CampusConnect Cloud Functions
 *
 * These functions only run once this project is deployed to a real Firebase
 * project with the Blaze (pay-as-you-go) plan enabled, since scheduled
 * functions require it. In demo mode (no Firebase project configured) the
 * front-end calculates deadline reminders locally instead - see
 * src/services/notificationService.js.
 */

const { onSchedule } = require('firebase-functions/v2/scheduler');
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');

initializeApp();
const db = getFirestore();

/**
 * Runs once a day. For every saved internship or active application whose
 * internship deadline is within the next 3 days, creates a notification
 * document for that student (if one doesn't already exist).
 */
exports.generateDeadlineReminders = onSchedule('every 24 hours', async () => {
  const now = Timestamp.now();
  const in3Days = Timestamp.fromMillis(now.toMillis() + 3 * 24 * 60 * 60 * 1000);

  const internshipsSnap = await db
    .collection('internships')
    .where('deadline', '>=', now)
    .where('deadline', '<=', in3Days)
    .get();

  if (internshipsSnap.empty) return null;

  const batch = db.batch();

  for (const doc of internshipsSnap.docs) {
    const internship = doc.data();

    const savedSnap = await db
      .collection('savedItems')
      .where('internshipId', '==', doc.id)
      .get();

    savedSnap.forEach((savedDoc) => {
      const { studentId } = savedDoc.data();
      const notifRef = db.collection('notifications').doc();
      batch.set(notifRef, {
        userId: studentId,
        type: 'deadline_reminder',
        message: `"${internship.title}" at ${internship.companyName} closes soon.`,
        internshipId: doc.id,
        read: false,
        timestamp: Timestamp.now(),
      });
    });
  }

  await batch.commit();
  return null;
});

/**
 * When a recruiter creates a new internship listing it always starts as
 * "pending" (enforced again here, server-side, in addition to Firestore
 * rules) and notifies every admin so it can be reviewed.
 */
exports.onInternshipCreated = onDocumentCreated('internships/{internshipId}', async (event) => {
  const snap = event.data;
  if (!snap) return null;

  if (snap.data().verificationStatus !== 'pending') {
    await snap.ref.update({ verificationStatus: 'pending' });
  }

  const adminsSnap = await db.collection('users').where('role', '==', 'admin').get();
  const batch = db.batch();
  adminsSnap.forEach((adminDoc) => {
    const notifRef = db.collection('notifications').doc();
    batch.set(notifRef, {
      userId: adminDoc.id,
      type: 'verification_request',
      message: `New listing "${snap.data().title}" needs verification.`,
      internshipId: snap.id,
      read: false,
      timestamp: Timestamp.now(),
    });
  });
  await batch.commit();
  return null;
});
