# CARDEXIO — Shadow Hunter (Website)

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Firebase (Auth, Firestore, Storage, optional App Check).
The website talks **directly to the same Firebase project as the CARDEXIO Android app** — one database, two platforms. No WebView, no separate website data.

## 1. Finish the Firebase connection (REQUIRED — 5 minutes)

The Firebase Web App values were **not present** in the build conversation, so the six variables in `.env` are empty and the site shows a "Firebase is not configured yet" banner. Nothing was invented.

1. Firebase Console → your **existing CARDEXIO project** → ⚙ Project settings → *General* → *Your apps*.
2. No Web app yet? Click **Add app → Web (`</>`)** (this does not touch the Android app). Copy the `firebaseConfig` values.
3. Put them in `.env` (local) and in your host's environment variables:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```
4. **Rebuild** (`npm run build`) — `NEXT_PUBLIC_*` values are baked in at build time.

(Firebase web API keys are public identifiers, not secrets; security comes from the rules below. Never put a service-account key in this project.)

## 2. Align the data model with your Android app

All collection names live in **`src/lib/types.ts` → `COL`**. Layout the website expects:

| Path | Purpose |
|---|---|
| `users/{uid}` | name, email, phone, photoURL, `membership` (`FREE`/`SHADOW PRO`/`ROYAL MEMBER`), `membershipExpiry` (ms, optional) |
| `users/{uid}/progress/{courseId}` | `completedLessons[]`, `lastLessonId`, `updatedAt` |
| `users/{uid}/quizResults/{courseId_lessonId}` | score, total, percent |
| `users/{uid}/unlockedCourses/{courseId}` | entitlement from verified purchase / redeem / admin grant |
| `users/{uid}/notifications/*` | personal notifications |
| `courses/{id}` | title, description, category, thumbnail, banner, price, currency, `accessTier`, outcomes[], published, lessonCount |
| `courses/{id}/lessons/{lid}` | **public** metadata: title, description, order, duration, isPreview |
| `courses/{id}/lessonContent/{lid}` | **protected**: videoUrl, notes, resources[], quiz[] |
| `categories`, `announcements`, `settings/site`, `settings/appUpdate` | catalogue & admin settings |
| `purchases`, `redeemCodes/{CODE}`, `redemptions` | purchase workflow |

If your Android app uses different names/fields, change `COL` and the field mapping (`src/lib/queries.ts`, `src/lib/data.ts`). Where the Android app keeps video URLs inside the lesson document, move them to `lessonContent` (or update the Android app) — otherwise they cannot be protected by rules.

## 3. Security rules (REQUIRED for real access control)

Access control is enforced by **Firestore/Storage rules**, not just by hidden buttons. Proposed rules are in `firebase/firestore.rules` and `firebase/storage.rules`:

* admin = authenticated + **verified** email `surajdubai27@gmail.com` (no UID invented; adjust to a custom claim / `admins/{uid}` if you prefer),
* `lessonContent` readable only with membership tier / unlocked course / free-preview lesson,
* `unlockedCourses` writable only by admin or by a validated redeem transaction (`getAfter` checks),
* purchases can only be created as `pending` by the owner; only admin can verify.

**Do not overwrite your current rules.** Merge them with the Android app's needs, then test in *Firestore → Rules → Playground* / the Emulator before publishing. These rules have **not** been run against your real project.

Caveat: Firebase Storage download URLs contain a token — anyone who has the link can open the file. The URLs are stored only in protected `lessonContent`, but they are capability links, not per-user authorisation.

## 4. Firebase Console checklist

* **Authentication → Sign-in method**: enable *Email/Password* and *Google*.
* **Authentication → Settings → Authorized domains**: add your deployed domain(s) (`your-site.vercel.app`, your custom domain). `localhost` is allowed by default.
* **Admin login**: the admin account must have a **verified email** (Google sign-in is verified automatically).
* Optional **App Check**: register a reCAPTCHA v3 site key, set `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, then enforce in console only after confirming the Android app also sends App Check tokens.
* Stay on the **Spark (free) plan**: nothing here needs Cloud Functions or billing. Reads are scoped (per-course lessons, per-user progress, counts via aggregation queries).

## 5. Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm run start
```

## 6. Deploy (free options)

**Vercel (recommended, free Hobby)** — import the repo, add the six env vars (+ optional `NEXT_PUBLIC_ADMIN_EMAIL`), deploy. HTTPS is automatic. Add the resulting domain to Firebase *Authorized domains*.

**Netlify** — same, using the Next.js runtime.

**Custom domain** — buy it yourself (nothing was purchased), add it in Vercel → Domains, create the DNS records Vercel shows, wait for the certificate, then add it to Firebase Authorized domains.

The `DATABASE_URL`/Postgres/Drizzle files come from the starter template and are not used by the website; `/api/health` is kept for the platform health-check.

## 7. Admin panel

`/admin/login` → Dashboard, Courses (+categories), Lessons (video/notes/PDF/quiz), Uploads (thumbnail/banner/logo/PDF with preview + progress + validation), Purchases (approve/reject), Redeem codes, Memberships, Users (grant/revoke course), Settings (WhatsApp, email, prices, instructions, announcements), App updates.

## 8. PWA

Manifest, icons, theme colour, install prompt via browser menu, offline fallback page (`public/offline.html`, `public/sw.js`). A PWA is a browser-installed shortcut — **not** the native Android APK.

## 9. Known limits

See `TEST_REPORT.md` for exactly what was and was not tested.
