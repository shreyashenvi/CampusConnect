# CampusConnect

**Find the right internship. Take the next step in your career.**

CampusConnect is a full-stack internship discovery and application platform built for
engineering students, recruiters and administrators. It was built in support of **SDG 8 —
Decent Work and Economic Growth**, to centralize scattered internship listings into one
trustworthy, verified source for an audience of ~840 engineering students across 12
sections.

The app runs in two modes:

- **Demo Mode** (default, zero setup) — uses `localStorage` with realistic seeded sample
  data, so every feature can be explored immediately with no Firebase project required.
- **Firebase Mode** — once you add your Firebase project credentials to `.env`, the exact
  same code switches to real Firebase Authentication + Cloud Firestore automatically.

---

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router 6 |
| Icons | lucide-react |
| Charts (available, not required for MVP) | recharts |
| Backend | Firebase Authentication, Cloud Firestore, Cloud Functions |
| Hosting | Firebase Hosting |

---

## 2. Project Structure

```
campusconnect/
├── public/                 # Static assets (favicon, etc.)
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/         # Modal, Loader, Badges, FormField, EmptyState…
│   │   ├── layout/         # Navbar, Footer, DashboardLayout, ProtectedRoute
│   │   ├── internship/     # InternshipCard, FilterPanel, ListingForm
│   │   ├── dashboard/       # StatCard
│   │   └── chat/           # ConversationList, MessageThread
│   ├── context/             # AuthContext, ToastContext
│   ├── data/                 # sampleData.js (demo seed data)
│   ├── firebase/            # firebase/config.js
│   ├── hooks/
│   ├── pages/
│   │   ├── student/
│   │   ├── recruiter/
│   │   └── admin/
│   ├── services/             # authService, internshipService, applicationService…
│   ├── utils/                # constants, validators, dateUtils
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── functions/                # Cloud Functions (deadline reminders, verification hooks)
├── scripts/createAdmin.cjs   # Documented first-admin bootstrap script
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
├── .env.example
└── package.json
```

---

## 3. Running Locally in VS Code (Demo Mode — no Firebase needed)

1. **Open the project folder in VS Code.**
2. **Install dependencies** (requires Node.js 18+):
   ```bash
   npm install
   ```
3. **Run the dev server:**
   ```bash
   npm run dev
   ```
4. Open the printed local URL (typically `http://localhost:5173`).

That's it — the app is already fully functional in **Demo Mode**. No `.env` file, no
Firebase project, nothing else required.

### Demo accounts

The login page shows one-click buttons for these in demo mode, or type them manually
(password for all: `demo1234`):

| Role | Email |
|---|---|
| Student | `student@demo.com` |
| Recruiter | `recruiter@demo.com` |
| Admin | `admin@demo.com` |

You can also register brand-new Student or Recruiter accounts from scratch — the Admin
role can never be self-selected (see §6).

Demo data lives in your browser's `localStorage` under keys prefixed
`campusconnect_demo_`. To reset everything back to the original seed data, clear your
browser's site data for `localhost`, or open DevTools → Application → Local Storage and
delete those keys.

---

## 4. Testing Demo Mode Features

Everything below works immediately, with no configuration:

- **Student:** register/login → explore & filter internships → view details → save →
  apply with a resume URL + cover letter → track status in *My Applications* → see
  deadline reminders on the dashboard and *Notifications* page → message a recruiter.
- **Recruiter:** register/login → post a new internship (goes to *Pending Verification*)
  → edit/delete your own listings → review applicants and update their status → message
  a candidate.
- **Admin:** log in with `admin@demo.com` → review pending listings → approve/reject with
  an internal note → investigate and resolve reports → manage (deactivate/reactivate)
  user accounts → monitor all applications platform-wide.

---

## 5. Switching to Real Firebase

1. **Create a Firebase project** at https://console.firebase.google.com.
2. **Enable Authentication** → Sign-in method → enable **Email/Password**.
3. **Create a Firestore database** → Build → Firestore Database → Create database
   (start in production mode; the rules below will govern access).
4. **Register a Web App** in Project Settings → your project will get a config object
   with `apiKey`, `authDomain`, `projectId`, etc.
5. **Copy `.env.example` to `.env`** and paste in those values:
   ```bash
   cp .env.example .env
   ```
6. **Restart the dev server** (`npm run dev`). CampusConnect detects the presence of
   valid Firebase config at startup and automatically switches every service (auth,
   internships, applications, messages, etc.) from `localStorage` to real Firestore
   calls — no code changes needed.
7. **Deploy Firestore security rules** (see §7) before going live, so access control is
   enforced server-side rather than only in the UI.

---

## 6. Admin Setup (Important — Read Before Deploying)

The Admin role can **never** be chosen during registration, and Firestore's security
rules (`firestore.rules`) explicitly block any client request that tries to set
`role: "admin"` on a user document. This is intentional: admin access must always be
granted deliberately, out-of-band.

**To create your first administrator on a real Firebase project:**

1. Have that person register normally on the website as a Student or Recruiter (either
   works — their role will be overwritten).
2. Download a service account key: Firebase Console → Project Settings → Service
   Accounts → *Generate new private key* → save it as
   `scripts/serviceAccountKey.json` (already git-ignored — never commit this file).
3. Install the admin SDK locally (one-time, not a project dependency):
   ```bash
   npm install --no-save firebase-admin
   ```
4. Run:
   ```bash
   node scripts/createAdmin.cjs someone@example.com
   ```

They can now log in and will land on the Admin Dashboard. Once at least one admin
exists, that admin can be trusted to vet any further administrators manually by editing
Firestore directly (or extending this script) — CampusConnect's UI deliberately has no
"promote to admin" button anywhere.

In **Demo Mode**, this isn't needed — `admin@demo.com` / `demo1234` is already seeded.

---

## 7. Deploying Firestore Rules & Indexes

```bash
npm install -g firebase-tools   # one-time
firebase login
firebase use --add              # select your Firebase project
firebase deploy --only firestore:rules,firestore:indexes
```

The rules in `firestore.rules` enforce (server-side, not just in the UI):

- Students can only read/write their own profile, applications and saved items.
- Recruiters can only manage their own listings and only read applications addressed to
  their own listings.
- Only admins can set an internship's `verificationStatus` to `verified`/`rejected`.
- Only conversation participants can read or send a given message.

---

## 8. Deploying Cloud Functions (optional, for scheduled reminders)

`functions/index.js` includes:
- `generateDeadlineReminders` — a scheduled function (runs daily) that creates
  in-app notifications for students whose saved internships close within 3 days.
  **Requires the Blaze (pay-as-you-go) plan**, since scheduled functions need it.
- `onInternshipCreated` — notifies all admins whenever a recruiter posts a new listing.

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

If you skip this step, deadline reminders still work — they're computed live on the
client from each student's saved internships and notification preferences (see
`src/services/notificationService.js`), so nothing is lost in Demo Mode or on the free
Spark plan.

**Important:** no email or push-notification service is wired up anywhere in this
project. Reminders and messages are strictly in-app notifications — the code never
pretends to send an email or push notification it hasn't actually sent.

---

## 9. Deploying to Firebase Hosting

```bash
npm run build
firebase deploy --only hosting
```

`firebase.json` is already configured to serve `dist/` with SPA rewrites so client-side
routing (React Router) works on a hard refresh/direct link.

---

## 10. Notes & Known Trade-offs (for your project report)

- Filtering/sorting of internships happens client-side across the full dataset. This
  keeps the demo simple and avoids requiring a large matrix of Firestore composite
  indexes; at production scale this would move server-side/paginated.
- Messaging and notifications use simple polling (re-fetch on navigation/action) rather
  than Firestore's `onSnapshot` real-time listeners, to keep the code approachable for a
  college project. Swapping in `onSnapshot` in `messageService.js` /
  `notificationService.js` would make them live without any UI changes.
- Resumes are linked via URL (Google Drive/Dropbox/portfolio links) rather than file
  upload, to avoid requiring Firebase Storage + billing setup for this project.

---

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| Blank page after `npm run dev` | Check the terminal for the actual error; run `npm install` again. |
| "Invalid email or password" with demo accounts | Password is `demo1234` for all seeded accounts. |
| Firebase mode not activating after editing `.env` | Fully restart `npm run dev` — Vite only reads `.env` at startup. |
| Want to start demo data over | Clear `localStorage` for the site (DevTools → Application → Local Storage). |

---

Built as a student project demonstrating a complete internship discovery and
application platform in support of **SDG 8 — Decent Work and Economic Growth**.
