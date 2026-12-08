/**
 * CampusConnect — Admin Bootstrap Script
 * ---------------------------------------
 * The admin role can NEVER be selected during sign-up, and Firestore's
 * security rules (see firestore.rules) block any client-side attempt to set
 * role: "admin" on a user document. This script is the documented, supported
 * way to create the very first administrator account once you're running
 * against a real Firebase project (not demo mode).
 *
 * USAGE:
 *   1. In the Firebase Console, go to Project Settings → Service Accounts →
 *      "Generate new private key". Save the downloaded file as
 *      serviceAccountKey.json in this `scripts/` folder (it is already
 *      covered by .gitignore patterns below — never commit it).
 *   2. Have the person sign up normally on the website as a Student or
 *      Recruiter (either works — this script only changes their role).
 *   3. Run:
 *        node scripts/createAdmin.cjs someone@example.com
 *      from the project root (requires `npm install firebase-admin` once,
 *      see below).
 *
 * This script is intentionally NOT part of the website's own dependencies
 * (firebase-admin is a server-side SDK with full privileges) — install it
 * locally just for this one-time setup step:
 *   npm install --no-save firebase-admin
 */

const path = require('path');

const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/createAdmin.cjs <email>');
  process.exit(1);
}

let admin;
try {
  admin = require('firebase-admin');
} catch {
  console.error('firebase-admin is not installed. Run: npm install --no-save firebase-admin');
  process.exit(1);
}

const keyPath = path.join(__dirname, 'serviceAccountKey.json');
let serviceAccount;
try {
  serviceAccount = require(keyPath);
} catch {
  console.error(`Could not find ${keyPath}.`);
  console.error('Download it from Firebase Console → Project Settings → Service Accounts.');
  process.exit(1);
}

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });

async function main() {
  const auth = admin.auth();
  const db = admin.firestore();

  const userRecord = await auth.getUserByEmail(email).catch(() => null);
  if (!userRecord) {
    console.error(`No Firebase Auth user found for ${email}. Ask them to sign up on the website first.`);
    process.exit(1);
  }

  await db.collection('users').doc(userRecord.uid).set({ role: 'admin' }, { merge: true });
  console.log(`✔ ${email} (uid: ${userRecord.uid}) is now an administrator.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to promote user:', err.message);
  process.exit(1);
});
