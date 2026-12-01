# M STUDIOS PORTAL — Firebase Setup & Deployment Guide

## 1. Environment Variables
In AI Studio, Firebase configuration is automatically provisioned in `firebase-applet-config.json`.  
For external hosting (Vercel, Netlify, Firebase Hosting), you may also set these environment variables in `.env`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## 2. Create / Open Your Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Select your provisioned project (`gen-lang-client-0557210231` or your own project).

## 3. Enable Authentication Providers
1. Open **Authentication → Sign-in method**.
2. **Google**: Enable Google Sign-In and set your support email.
3. **Email/Password**: Enable **Email/Password** (required for email login, account registration, email verification, and password reset).

## 4. Configure Cloud Firestore
1. Open **Firestore Database** and ensure your database is active.
2. Deploy `firestore.rules` (already deployed via AI Studio, or run `firebase deploy --only firestore:rules`).

## 5. Configure Firebase Storage
1. Open **Storage → Get Started** in the Firebase Console.
2. Copy the rules from `storage.rules` into **Storage → Rules** and publish them (or run `firebase deploy --only storage`).

## 6. Configure Authorized Domains
1. Open **Authentication → Settings → Authorized domains**.
2. Add your production domain (and preview Cloud Run URLs if testing externally).

## 7. First Administrator Account
- The studio owner email (`mstudiosdofficial@gmail.com`, verified) is automatically authorized as the primary Administrator.
- Once signed in to `/admin`, the studio owner can grant or revoke Administrator access for other verified accounts under **Settings → Administrator Access Control**.

## 8. Custom Bootloader Asset
- Place your opening animation at `/public/assets/m-studios-bootloader.mp4` (or configure `.webm`, `.gif`, or Lottie `.json` in **Admin Dashboard → Design → Custom Bootloader Animation**).

## 9. Build & Deploy
```bash
npm install
npm run build
```
Deploy the `dist/` directory to Firebase Hosting or your preferred static/SPA host with SPA fallback routing to `index.html`.
