# Recipe Builder — Web App

## Run it

**Quick preview (no setup):** open `app/dist/index.html` in your browser.

**Development (needs Node.js ≥ 18):**
```bash
cd app
npm install
npm run dev     # → http://localhost:5173
```

## What's built (Phase 1)
- 7-step guided input flow: cuisine → ingredients (autocomplete from 228
  seed ingredients) → complexity → meal time → diet & allergies →
  servings → nutrition goals
- Review screen showing captured inputs
- Subtle sage/terracotta design system, mobile-friendly
- Seed data bundled: 60 recipes (`src/data/recipes.json`)

## Not yet built
- Phase 2: matching engine + recipe result screen
- Phase 3: Firebase accounts, saved recipes (see `FIREBASE_SETUP.md`, `DATABASE.md`)
- Phase 4: images, offline, rate limit, deploy

## Structure
```
app/
├── index.html
├── src/
│   ├── App.jsx            # flow state machine + review screen
│   ├── components.jsx     # ProgressBar, chips, ingredient input, stepper
│   ├── flowConfig.js      # step options & constants
│   ├── firebase-config.js # fill in during Firebase setup
│   ├── styles.css         # design system
│   └── data/              # bundled recipes + ingredient list
├── DATABASE.md            # Firestore schema
└── FIREBASE_SETUP.md      # your one-time console steps
```
