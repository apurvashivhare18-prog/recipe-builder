// Run: node test/matcher.test.mjs  (from app/)
import { readFileSync } from 'fs'
import { matchRecipes } from '../src/matcher.js'

const recipes = JSON.parse(readFileSync(new URL('../src/data/recipes.json', import.meta.url)))
const samples = JSON.parse(readFileSync(new URL('../../data/sample-inputs.json', import.meta.url)))

let failed = 0

for (const s of samples) {
  const input = { ...s.input, maxCalories: s.input.nutritionGoals?.maxCaloriesPerServing ?? '' }
  // normalize sample's nutritionGoals object → app's array format
  input.nutritionGoals = s.input.nutritionGoals
    ? Object.entries(s.input.nutritionGoals)
        .filter(([k, v]) => v === true)
        .map(([k]) => ({ highProtein: 'high-protein', lowCalorie: 'low-calorie', highFiber: 'high-fiber' }[k]))
        .filter(Boolean)
    : []

  const { results, relaxed } = matchRecipes(recipes, input)
  const topIds = results.map(r => r.recipe.id)

  const misses = s.expectedTopMatches.filter(e => !topIds.includes(e))
  const ok = misses.length === 0

  // safety: no allergen violations ever
  const unsafe = results.filter(r =>
    r.recipe.allergens.some(a => (s.input.allergies ?? []).includes(a)))

  if (!ok || unsafe.length) {
    failed++
    console.log(`✗ ${s.id}`)
    if (misses.length) console.log(`    expected ${misses.join(', ')} in top 3; got [${topIds.join(', ')}]`)
    if (unsafe.length) console.log(`    ALLERGEN VIOLATION: ${unsafe.map(r => r.recipe.id).join(', ')}`)
  } else {
    console.log(`✓ ${s.id}  → [${topIds.join(', ')}]${relaxed ? ` (relaxed: ${relaxed})` : ''}`)
  }
}

console.log(failed ? `\n${failed} test(s) FAILED` : '\nAll tests passed')
process.exit(failed ? 1 : 0)
