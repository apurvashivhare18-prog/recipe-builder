# Deploying to Firebase Hosting

Prerequisite: complete `FIREBASE_SETUP.md` (project created, config pasted
into `src/firebase-config.js`). Needs Node.js ≥ 18 on your machine.

## One-time setup
```bash
npm install -g firebase-tools
firebase login                       # opens browser, sign in with Google

cd app
cp .firebaserc.template .firebaserc  # then edit: replace YOUR_FIREBASE_PROJECT_ID
```

## Every deploy
```bash
cd app
npm run build
firebase deploy
```

You'll get a live URL like `https://<project-id>.web.app` — shareable with
anyone, and Google sign-in works there (add the domain under Authentication
→ Settings → Authorized domains if prompted).

## Optional: seed the recipe catalog to Firestore
The app bundles all 60 recipes, so this is NOT required to launch. Seed
Firestore only when you want to update recipes without redeploying the app
(and for the Phase 5 mobile app to share the catalog):

```bash
# 1. Firebase console → Project settings → Service accounts
#    → Generate new private key → save as app/serviceAccount.json (never commit!)
npm install firebase-admin
node scripts/seed-firestore.mjs
```
