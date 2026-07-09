export const CUISINES = [
  { id: 'indian', label: 'Indian', icon: '🍛', hint: 'Dals, millets, curries' },
  { id: 'mexican', label: 'Mexican', icon: '🌮', hint: 'Tacos, beans, salsa' },
  { id: 'european', label: 'European', icon: '🥗', hint: 'Mediterranean & more' },
  { id: 'japanese', label: 'Japanese', icon: '🍣', hint: 'Sushi, ramen, teriyaki' },
  { id: 'thai', label: 'Thai', icon: '🍜', hint: 'Curries, noodles, salads' },
  { id: null, label: 'Surprise me', icon: '🎲', hint: 'Any cuisine works' }
]

export const COMPLEXITIES = [
  { id: 'easy', label: 'Easy', icon: '🌱', hint: 'Minimal effort, few steps' },
  { id: 'medium', label: 'Medium', icon: '🍳', hint: 'Some technique needed' },
  { id: 'advanced', label: 'Advanced', icon: '👨‍🍳', hint: 'For ambitious cooks' }
]

export const MEAL_TIMES = [
  { id: 'breakfast', label: 'Breakfast', icon: '🌅' },
  { id: 'lunch', label: 'Lunch', icon: '☀️' },
  { id: 'dinner', label: 'Dinner', icon: '🌙' },
  { id: 'snack', label: 'Snack', icon: '🥨' }
]

export const DIET_RESTRICTIONS = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'halal', label: 'Halal' },
  { id: 'gluten-free', label: 'Gluten-free' },
  { id: 'dairy-free', label: 'Dairy-free' }
]

export const ALLERGENS = [
  { id: 'nuts', label: 'Tree nuts' },
  { id: 'peanuts', label: 'Peanuts' },
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'egg', label: 'Egg' },
  { id: 'soy', label: 'Soy' },
  { id: 'shellfish', label: 'Shellfish' },
  { id: 'fish', label: 'Fish' },
  { id: 'sesame', label: 'Sesame' }
]

export const NUTRITION_GOALS = [
  { id: 'high-protein', label: 'High protein', icon: '💪' },
  { id: 'low-calorie', label: 'Low calorie', icon: '🪶' },
  { id: 'high-fiber', label: 'High fiber', icon: '🌾' }
]

export const INITIAL_INPUT = {
  cuisine: undefined,       // undefined = not chosen yet; null = surprise me
  ingredients: [],
  complexity: null,
  mealTime: null,
  dietRestrictions: [],
  allergies: [],
  servings: 2,
  nutritionGoals: [],
  maxCalories: ''
}
