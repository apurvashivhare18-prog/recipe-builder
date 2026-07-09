// Seeds the master recipe catalog into Firestore (recipes/{id}).
// Requires: app/serviceAccount.json (see DEPLOY.md) + `npm install firebase-admin`
// Run from app/: node scripts/seed-firestore.mjs
import { readFileSync } from 'fs'
import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const serviceAccount = JSON.parse(readFileSync(new URL('../serviceAccount.json', import.meta.url)))
const recipes = JSON.parse(readFileSync(new URL('../src/data/recipes.json', import.meta.url)))

initializeApp({ credential: cert(serviceAccount) })
const db = getFirestore()

let n = 0
for (const r of recipes) {
  await db.collection('recipes').doc(r.id).set(r)
  n++
  process.stdout.write(`\rseeded ${n}/${recipes.length}`)
}
console.log('\nDone.')
