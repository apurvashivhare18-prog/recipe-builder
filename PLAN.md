# Recipe Builder — Project Plan

## Concept
A mobile app that interviews the user about what they want to eat, then generates a personalized recipe with full nutrition breakdown using AI.

## Decisions Made
- **Platform:** Web app first (fast build, deploy, preview) → mobile app later
- **Framework:** React (web v1); React Native + Expo for mobile phase — shared logic where possible
- **Backend/hosting:** Firebase — Auth, Firestore, Cloud Functions, Hosting
- **Recipe engine:** v1 uses a **static recipe database** (no API cost) with a matching algorithm; Claude API integration deferred until the app proves successful
- **Ingredient input:** Free text with autocomplete suggestions
- **Accounts:** Full accounts — login, saved recipes, remembered preferences

## Recipe Engine — v1: Static Database
- **Seed database:** 60–100 curated recipes as structured JSON, covering the matrix of cuisines (Indian, Mexican, European, Japanese, Thai) × meal times × complexity levels × common diet restrictions.
- **Must-have recipes (user-specified, health-focused):**
  - Moong dal cheela
  - Feta cheese salad bowl
  - Feta cheese toast
  - Sattu drink
  - Seasoned veg salad
  - Overnight soaked oats
  - Ragi chilla
  - Ragi & bajra roti
- **Seed set skew:** prioritize healthy, high-protein, millet/whole-grain Indian recipes in this style, then balance across other cuisines.
- **Each recipe record contains:** name, cuisine, meal time, complexity, servings (base), ingredient list with quantities, step-by-step instructions, prep/cook time, per-serving nutrition (calories, protein, carbs, fat, fiber, key micronutrients), diet tags (veg/vegan/halal/gluten-free…), allergen flags.
- **Matching algorithm (runs client-side or in a Cloud Function):**
  1. Hard filters: cuisine, meal time, diet restrictions, allergens
  2. Score by ingredient overlap with what the user has
  3. Score by complexity match and nutrition goals
  4. Return top 3 matches; show "missing ingredients" list per recipe
- **Serving scaling:** multiply quantities and nutrition by servings/base.
- Nutrition values pre-computed per recipe — more reliable than AI estimates.

## Claude API (deferred — Phase 6, post-success)
- Claude.ai subscriptions don't include API access; needs a Claude Console account (platform.claude.com) with pay-per-token billing.
- When integrated: single API key server-side only (Cloud Function env config), never in frontend; per-user rate limits to control cost.
- Migration is clean: the app already consumes recipe JSON, so the Cloud Function just swaps "look up in DB" for "generate via Claude" behind the same interface.

## User Inputs (guided flow, one step at a time)
1. **Cuisine** — suggestion chips: Indian, Mexican, European, Japanese, Thai, + "Surprise me"
2. **Ingredients on hand** — free text with autocomplete from a common-ingredients list
3. **Complexity** — Easy / Medium / Advanced
4. **Meal time** — Breakfast / Lunch / Dinner / Snack
5. **Dietary restrictions** — veg, vegan, halal, allergies (nuts, gluten, dairy…)
6. **Servings** — number of people (scales quantities + nutrition)
7. **Nutrition goals** — optional targets, e.g. high-protein, under 600 kcal

## Outputs (recipe result screen)
- **Step-by-step recipe** — numbered steps, ingredient list with quantities
- **Nutrition breakdown** — per serving: calories, protein, carbs, fat, fiber, plus key micronutrients (iron, calcium, vitamins)
- **Prep + cook time** — separate estimates, total time
- Actions: save to favorites, regenerate, adjust servings

## Tech Stack
| Layer | Technology | Status |
|---|---|---|
| Web frontend | React 18 + Vite, plain CSS | ✅ built (Phase 1) |
| Recipe engine (v1) | Client-side matching over bundled JSON | Phase 2 |
| Database | Cloud Firestore (offline persistence for saved recipes) | Phase 3 |
| Auth | Firebase Auth (email/password + Google) | Phase 3 |
| Hosting | Firebase Hosting | Phase 4 |
| Server logic | Firebase Cloud Functions (rate limits, Claude API proxy) | Phase 6 |
| Mobile | React Native + Expo (same backend + shared logic) | Phase 5 |

## Architecture (high level)
```
React web app (v1) ── later: Expo mobile app (same backend)
   │
   ├── Auth + user data ──► Firebase Auth + Firestore
   │                          - accounts, saved recipes, preferences
   │
   └── Recipe generation ──► Firebase Cloud Function
                              - holds Claude API key (env config)
                              - calls Claude API with structured prompt
                              - returns recipe JSON (steps, nutrition, times)
                              - enforces per-user rate limits
```
Notes:
- Claude API key must live on the server, never in the app.
- Recipe response should be structured JSON so the UI can render steps/nutrition consistently.
- Nutrition values are AI estimates — show a small disclaimer. (Later: validate via a nutrition API, hybrid approach.)

## Screens (v1)
1. Onboarding / login
2. Guided input flow (steps 1–7 above, skippable where optional)
3. Generating screen (loading state)
4. Recipe result (steps, nutrition, times)
5. Saved recipes / favorites
6. Profile (default diet prefs, allergies — pre-fills future flows)

## To-Do List (phased)

### Phase 0 — Seed Data ✅ DONE
- [x] Recipe JSON schema → `data/recipe-schema.json`
- [x] Seed database: 60 recipes (Indian 20 incl. all 8 must-haves; Mexican/European/Japanese/Thai 10 each) → `data/recipes-*.json`
- [x] 10 sample input sets with expected matches → `data/sample-inputs.json`
- [x] Validated: 0 schema errors, no duplicate ids, full meal/complexity coverage, macros↔calories consistent

### Phase 1 — Foundation (Web) ✅ DONE
- [x] React (Vite) project in `app/` — builds clean, verified serving
- [x] DB schema documented → `app/DATABASE.md`; Firebase console steps → `app/FIREBASE_SETUP.md` (user action, needed from Phase 3)
- [x] 7-step guided input flow UI + review screen; ingredient autocomplete from seed data; subtle sage/terracotta design

### Phase 2 — Recipe Engine (Static) ✅ DONE
- [x] Matching algorithm (`app/src/matcher.js`): hard filters (cuisine, meal, diet, allergens, max kcal — diet/allergy never relaxed) + weighted scoring (ingredients 55, complexity 25, goals 20) → top 3
- [x] Missing-ingredients per match; graceful fallback when filters exclude everything
- [x] Results screen (ranked cards, score bars) + recipe detail (scaled ingredients, tappable steps, nutrition panel with macros/micros, prep/cook times)
- [x] All 10 sample-input tests pass incl. allergen-safety checks (`app/test/matcher.test.mjs`)

### Phase 3 — Accounts & Persistence ✅ DONE
- [x] Dual-mode storage layer: localStorage now, Firebase Auth + Firestore (with offline cache) auto-activates when `firebase-config.js` is filled in
- [x] Sign in/up screen (email+password & Google in Firebase mode; device profile in local mode)
- [x] Save/unsave recipes; saved-recipes screen; save prompts sign-in when logged out
- [x] Profile screen: default diet, allergies, servings — pre-fills every new search
- [ ] USER ACTION: complete `app/FIREBASE_SETUP.md` to switch from device storage to real cloud accounts

### Phase 4 — Polish & Deploy (Web) — mostly done
- [x] Loading state, error boundary, "show different matches" (regenerate without using a search)
- [x] Serving-size scaling (Phase 2)
- [x] 10 searches/day limit (per account in Firebase mode, per device otherwise) + usage counter + limit screen
- [x] Offline saved recipes (Firestore persistent cache / localStorage)
- [x] Firebase connected: real config in `src/firebase-config.js` → cloud accounts ACTIVE
- [x] Deploy package: firebase.json, firestore.rules, .firebaserc, seed script, DEPLOY.md
- [~] Recipe photos: 10/60 done (Mexican, via Wikimedia Commons w/ attribution). Remaining 50 blocked: sandbox can't reach Wikimedia; retry when Claude-in-Chrome is connected, or add photos manually. App shows illustrated placeholders meanwhile.
- [ ] USER ACTION — deploy: install Node.js, then `npm i -g firebase-tools && firebase login`, then in `app/`: `npm install && npm run build && firebase deploy` (see DEPLOY.md). Also publish firestore.rules (included in deploy).

### Phase 5 — Mobile (after web sign-off)
- [ ] Expo app reusing backend + flow logic
- [ ] Test on iOS + Android; app store prep

### Phase 6 — Claude API (if app succeeds)
- [ ] Console account + API key, credits, spend limits
- [ ] Cloud Function swaps DB lookup for AI generation (same JSON interface)
- [ ] Per-user rate limits

## Product Decisions (resolved)
- **Usage limit:** 10 recipe generations per user per day (free tier); paid tiers later for monetization.
- **Offline:** saved/favorited recipes must be accessible offline (Firestore offline persistence on web; local storage on mobile).
- **Design:** image-rich UI with subtle/muted color palette; every recipe shows an image of the prepared dish (hero image on result screen, thumbnails in lists).
- **Images source (v1):** curated stock/openly-licensed food photos matched per seed recipe; AI-generated images considered later.
