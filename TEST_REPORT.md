# CARDEXIO website — test report

Only items marked **EXECUTED** were actually run in the build sandbox. Everything marked **NOT TESTED** needs the live Firebase project, which was not reachable/configured here.

## Executed

| Test | Result |
|---|---|
| `npx next typegen` | PASS |
| `tsc --noEmit` (strict) | PASS, 0 errors |
| `npm run build` (Next 16 / Turbopack) | PASS — 37 routes generated |
| `build_and_start` (bootstrap, build, start, `/api/health`) | PASS |
| HTTP smoke test of all 43 URLs (all site, auth, admin pages, manifest, sw.js, offline.html, icon, robots, health) | all 200; unknown URL → 404 |
| Security headers present (nosniff, X-Frame-Options, Referrer-Policy) | PASS |
| PWA manifest valid JSON with 192/512/maskable icons | PASS |
| Unconfigured-Firebase behaviour: app renders, shows setup banner, auth buttons disabled, no crash | PASS (SSR output checked) |
| Unit logic — real source transpiled & run: tier access matrix (FREE / SHADOW PRO / ROYAL), unlock grants, expired membership → FREE | 16/16 PASS |
| Unit logic — video URL parsing (YouTube, youtu.be, Drive, mp4, unsupported host → external, invalid → null) | PASS (in the 16) |

## NOT TESTED (blocked: no Firebase Web config was supplied; no Android app/data available)

* Real sign-up / login / Google sign-in / password reset
* Firestore reads/writes, realtime listeners, App ↔ website sync (both directions)
* Course / thumbnail / lesson / PDF creation & upload to Storage
* Video playback against real lesson URLs, quiz submission persistence
* Purchase approval → unlock, redeem-code transaction, duplicate-redemption prevention
* **Firestore/Storage rules** (written, never executed — test in Rules Playground/Emulator)
* Admin security against a real non-admin account
* Mobile responsiveness on physical devices (layouts built mobile-first with a bottom nav; not visually verified in a browser here)
* PWA install prompt and offline fallback in a real browser
* Android-app data-shape compatibility (collection/field names are assumptions — see README §2)

## Blockers / manual actions

1. **Firebase Web config missing** → fill the six `NEXT_PUBLIC_FIREBASE_*` variables and rebuild (README §1).
2. **Android collection names unknown** → align `COL` in `src/lib/types.ts`; move video URLs/notes/PDFs/quiz into `lessonContent` if protection is wanted.
3. **Rules must be merged and published by you** — I cannot access your Firebase console.
4. Legal pages (Privacy/Terms) are template text — review before launch.
5. No payment gateway was added. Payment instructions/WhatsApp number/email/prices are blank until set in Admin → Settings (nothing invented).
6. Design is built from the brand brief (colours, tone); no Android screenshots were available to match pixel-for-pixel.
7. Certificates are generated in-browser (printable) from real progress; they are not server-signed.
8. Admin-by-email is the only admin mechanism implemented (UI + rules); switch to a custom claim if you add more admins.
