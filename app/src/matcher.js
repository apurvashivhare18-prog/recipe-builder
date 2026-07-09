// Recipe matching engine (Phase 2) — pure functions, no dependencies.
// Same logic will later move into a Cloud Function (Phase 6) unchanged.

const norm = s => String(s).trim().toLowerCase()

const COMPLEXITY_ORDER = { easy: 0, medium: 1, advanced: 2 }

// "rice" matches "basmati rice", "moong dal" matches "moong dal (soaked)"
const ingredientsMatch = (a, b) => {
  const x = norm(a), y = norm(b)
  return x === y || x.includes(y) || y.includes(x)
}

/**
 * Hard filters — recipes that violate these are never shown.
 * Allergy and diet safety are non-negotiable.
 */
function passesFilters(recipe, input, { ignoreCuisine = false, ignoreMealTime = false } = {}) {
  if (!ignoreCuisine && input.cuisine && recipe.cuisine !== input.cuisine) return false
  if (!ignoreMealTime && input.mealTime && !recipe.mealTimes.includes(input.mealTime)) return false
  if (input.dietRestrictions?.length &&
      !input.dietRestrictions.every(d => recipe.dietTags.includes(d))) return false
  if (input.allergies?.length &&
      recipe.allergens.some(a => input.allergies.includes(a))) return false
  const maxCal = Number(input.maxCalories)
  if (maxCal > 0 && recipe.nutritionPerServing.calories > maxCal) return false
  return true
}

/**
 * Ingredient analysis: which recipe ingredients the user already has,
 * and which they'd need to buy (optional ingredients don't count as missing).
 */
export function analyzeIngredients(recipe, userIngredients) {
  const required = recipe.ingredients.filter(i => !i.optional)
  const have = [], missing = []
  for (const ing of required) {
    if (userIngredients.some(u => ingredientsMatch(u, ing.item))) have.push(ing.item)
    else missing.push(ing.item)
  }
  const matchedUser = userIngredients.filter(u =>
    recipe.ingredients.some(i => ingredientsMatch(u, i.item)))
  return { have, missing, matchedUser }
}

function scoreRecipe(recipe, input) {
  const parts = []   // [score 0..1, weight]

  // ingredient overlap — the dominant signal when the user listed ingredients
  if (input.ingredients?.length) {
    const { have, missing, matchedUser } = analyzeIngredients(recipe, input.ingredients)
    const recipeCoverage = have.length / Math.max(have.length + missing.length, 1)
    const userCoverage = matchedUser.length / input.ingredients.length
    parts.push([0.6 * recipeCoverage + 0.4 * userCoverage, 55])
  }

  // complexity closeness (soft — a great easy recipe still shows for "medium")
  if (input.complexity) {
    const dist = Math.abs(COMPLEXITY_ORDER[recipe.complexity] - COMPLEXITY_ORDER[input.complexity])
    parts.push([dist === 0 ? 1 : dist === 1 ? 0.5 : 0, 25])
  }

  // nutrition goals via diet tags (high-protein / low-calorie / high-fiber)
  if (input.nutritionGoals?.length) {
    const hit = input.nutritionGoals.filter(g => recipe.dietTags.includes(g)).length
    parts.push([hit / input.nutritionGoals.length, 20])
  }

  if (!parts.length) return 0.5
  const totalW = parts.reduce((s, [, w]) => s + w, 0)
  return parts.reduce((s, [v, w]) => s + v * w, 0) / totalW
}

/**
 * Main entry. Returns { results, relaxed } where results is the top `limit`
 * scored matches and `relaxed` names the filter that had to be dropped to
 * find anything (null = normal match, 'mealTime' or 'cuisine' = fallback).
 * Diet restrictions and allergies are NEVER relaxed.
 */
export function matchRecipes(recipes, input, limit = 3) {
  let pool = recipes.filter(r => passesFilters(r, input))
  let relaxed = null

  if (!pool.length) {
    pool = recipes.filter(r => passesFilters(r, input, { ignoreMealTime: true }))
    relaxed = 'mealTime'
  }
  if (!pool.length) {
    pool = recipes.filter(r => passesFilters(r, input, { ignoreMealTime: true, ignoreCuisine: true }))
    relaxed = 'cuisine'
  }
  if (!pool.length) return { results: [], relaxed: null }

  const results = pool
    .map(recipe => ({
      recipe,
      score: scoreRecipe(recipe, input),
      ingredients: analyzeIngredients(recipe, input.ingredients ?? [])
    }))
    .sort((a, b) => b.score - a.score || a.recipe.prepTimeMinutes - b.recipe.prepTimeMinutes)
    .slice(0, limit)

  return { results, relaxed }
}

/** Scale an ingredient quantity from the recipe's base to chosen servings. */
export function scaleQuantity(quantity, servingsBase, servings) {
  const v = (quantity * servings) / servingsBase
  return Math.round(v * 100) / 100
}

/** Render 0.25/0.33/0.5/0.66/0.75 as pretty fractions where close. */
export function formatQuantity(v) {
  if (v === 0) return ''
  const whole = Math.floor(v)
  const frac = v - whole
  const FRACS = [[0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.66, '⅔'], [0.75, '¾']]
  for (const [f, sym] of FRACS) {
    if (Math.abs(frac - f) < 0.04) return whole ? `${whole}${sym}` : sym
  }
  return String(Math.round(v * 100) / 100)
}
