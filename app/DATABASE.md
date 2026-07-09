# Firestore Database Schema

## Collections

### `users/{uid}`
Created on first sign-in (uid = Firebase Auth UID).

| Field | Type | Notes |
|---|---|---|
| displayName | string | from auth provider |
| email | string | |
| createdAt | timestamp | |
| generationsToday | number | reset daily; enforce ≤ 10 |
| generationsResetAt | timestamp | midnight local |

### `users/{uid}/preferences` (single doc: `default`)
Pre-fills the guided flow.

| Field | Type |
|---|---|
| dietRestrictions | string[] (vegetarian, vegan, halal, gluten-free, dairy-free) |
| allergies | string[] (nuts, peanuts, dairy, gluten, egg, soy, shellfish, fish, sesame) |
| defaultServings | number |
| favoriteCuisines | string[] |

### `users/{uid}/savedRecipes/{recipeId}`
Full recipe document copied at save time (enables offline access via
Firestore persistence — recipe remains available even if the master
recipe changes or is removed).

| Field | Type |
|---|---|
| recipe | map (full recipe object per recipe-schema.json) |
| savedAt | timestamp |
| servingsChosen | number |

### `recipes/{recipeId}`
Master seed recipe catalog — the 60 recipes from `data/recipes-*.json`,
uploaded once via seeding script (Phase 4). Read-only for clients.
Structure = `data/recipe-schema.json`.

## Security rules (summary)
- `users/{uid}/**`: read/write only if `request.auth.uid == uid`
- `recipes/**`: read for authenticated users; write denied (admin/seed only)
- Rate limit (10/day) enforced client-side in v1; move to Cloud Function in Phase 6

## Offline
Enable Firestore offline persistence (`persistentLocalCache`) so
`savedRecipes` are readable without a connection.
