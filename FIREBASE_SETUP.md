# M STUDIOS PORTAL — Firebase Setup & Deployment Guide

## 1. Environment Configuration
In AI Studio, Firebase configuration is automatically provisioned in `firebase-applet-config.json`.
For external hosting (Vercel, Netlify, or Firebase Hosting), define these client variables in `.env`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## 2. Firebase Project
1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Select project `gen-lang-client-0557210231` (or your own configured project).

## 3. Enable Authentication Providers
1. Go to **Authentication → Sign-in method**.
2. **Email/Password**: Enable **Email/Password** so the owner can sign in at `/admin` using email and password, use **Remember me**, **Forgot password**, and **Change password**.
3. **Google**: Enable **Google** Sign-In and select your support email.
4. Do **not** enable public registration routes in the app; `/admin` is strictly for authorized M Studios owner accounts.

## 4. Owner Administrator Account Setup
1. In **Authentication → Users**, create the owner account with the verified studio email (e.g., `mstudiosdofficial@gmail.com`). Never hardcode passwords in source code.
2. In **Firestore Database**, the bootstrapped owner email (`mstudiosdofficial@gmail.com`, verified) is automatically granted full administrator access by `firestore.rules`.
3. To authorize an additional owner account, add a document under `admins/{uid}` (with `uid`, `email`, `grantedBy`, and `createdAt`) from the bootstrapped owner session or via a trusted backend/Admin SDK script (or assign a Firebase Auth custom claim).
4. Visit `/admin` to sign in. Unverified or non-administrator accounts cannot access the dashboard or modify portal data.

## 5. Cloud Firestore Rules
Deploy `firestore.rules` (deployed automatically via AI Studio, or manually with):
```bash
firebase deploy --only firestore:rules
```

Key collection access rules:
- `portal_states/published`: Public read, administrator write.
- `portal_states/draft`: Administrator read/write only.
- `users/{uid}` & `admins/{uid}`: Administrator-only; public registration disabled.
- `analytics_events/{id}`: Public append-only event creation; administrator read only.
- `inquiries/{id}`: Public create with `status = 'new'`; administrator read/update/delete only.

## 6. Firebase Storage Rules
1. Open **Storage → Get Started** in the Firebase Console.
2. Publish the rules from `storage.rules` (or run `firebase deploy --only storage`).
3. Only verified administrator accounts can upload or delete files under `/portal/` and `/portfolio/`.

## 7. Authorized Domains
Under **Authentication → Settings → Authorized domains**, add your production custom domain when publishing externally.

## 8. Custom Bootloader Asset
Place your opening animation file at:
```text
/public/assets/m-studios-bootloader.mp4
```
You can also switch between `.mp4`, `.webm`, `.gif`, or Lottie `.json` (or upload a file directly) inside **Admin Dashboard → Bootloader**. If the file is missing, visitors skip straight to the public portal cleanly without any substitute animation.

## 9. Build & Deploy
```bash
npm install
npm run build
```
Serve `dist/` with SPA fallback routing to `index.html`, or run the full-stack server via `npm start`.
