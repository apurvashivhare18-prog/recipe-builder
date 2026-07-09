# Firebase Setup Guide (one-time, ~10 minutes)

These are the steps YOU do in the Firebase console (needs your Google
account). The app runs fine without this — Firebase becomes required in
Phase 3 (accounts) and Phase 4 (hosting).

## 1. Create the project
1. Go to https://console.firebase.google.com → **Add project**
2. Name: `recipe-builder` (any name works)
3. Google Analytics: optional — fine to disable

## 2. Register the web app
1. Project overview → **</>** (Web) icon → nickname `recipe-builder-web`
2. Copy the `firebaseConfig` object it shows you
3. Paste it into `app/src/firebase-config.js` (template already in repo)

## 3. Enable services
- **Authentication** → Get started → enable **Email/Password** and **Google** sign-in
- **Firestore Database** → Create database → production mode → region `asia-south1` (Mumbai)
- **Hosting** → Get started (needed in Phase 4 for deployment)

## 4. Free tier notes
The Spark (free) plan covers this app comfortably: 50K Firestore
reads/day, 1 GB storage, 10 GB hosting bandwidth/month. No credit card
needed.

## What's already wired in the code
- `src/firebase-config.js` — paste your config here (git-ignore it if repo goes public)
- Database schema: see `DATABASE.md`
- Phase 3 will add: login UI, saved recipes, preference pre-fill
- Phase 4 will add: `firebase deploy` hosting setup + recipe catalog seeding script
