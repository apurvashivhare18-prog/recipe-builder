import React, { useState, useEffect, useRef } from 'react'
import {
  CUISINES, COMPLEXITIES, MEAL_TIMES, DIET_RESTRICTIONS,
  ALLERGENS, NUTRITION_GOALS, INITIAL_INPUT
} from './flowConfig.js'
import {
  ProgressBar, StepCard, OptionGrid, ChipGroup,
  IngredientInput, ServingsStepper
} from './components.jsx'
import { ResultsScreen, RecipeDetail } from './results.jsx'
import { AuthScreen, SavedScreen, ProfileScreen } from './account.jsx'
import { matchRecipes } from './matcher.js'
import { store } from './store/index.js'
import { GENERATION_LIMIT } from './store/local.js'
import ingredients from './data/ingredients.json'
import recipes from './data/recipes.json'

const TOTAL_STEPS = 7

const toggle = (list, id) =>
  list.includes(id) ? list.filter(x => x !== id) : [...list, id]

export default function App() {
  const [step, setStep] = useState(0)
  const [input, setInput] = useState(INITIAL_INPUT)
  const [done, setDone] = useState(false)
  const [selected, setSelected] = useState(null)   // match result → detail view
  const [user, setUser] = useState(null)
  const [view, setView] = useState(null)           // null | 'auth' | 'saved' | 'profile'
  const [menuOpen, setMenuOpen] = useState(false)
  const [savedIds, setSavedIds] = useState([])
  const pendingSave = useRef(null)                 // result awaiting sign-in
  const touched = useRef(false)                    // has the user changed anything?
  const [finding, setFinding] = useState(false)    // brief matching animation
  const [blocked, setBlocked] = useState(false)    // daily limit reached
  const [usage, setUsage] = useState(null)
  const [page, setPage] = useState(0)              // results page (3 per page)

  // auth + preference pre-fill
  useEffect(() => {
    store.init(u => {
      setUser(u)
      if (u) {
        store.getSaved().then(s => setSavedIds(s.map(x => x.recipe.id)))
        store.getPreferences().then(p => {
          if (p && !touched.current) {
            setInput(prev => ({
              ...prev,
              dietRestrictions: p.dietRestrictions ?? [],
              allergies: p.allergies ?? [],
              servings: p.defaultServings ?? 2
            }))
          }
        })
      } else setSavedIds([])
    })
  }, [])

  const set = patch => { touched.current = true; setInput(prev => ({ ...prev, ...patch })) }

  const find = async () => {
    const u = await store.getUsage()
    if (u.count >= GENERATION_LIMIT) { setUsage(u); setBlocked(true); setDone(true); return }
    setUsage(await store.incrementUsage())
    setPage(0)
    setFinding(true)
    setTimeout(() => { setFinding(false); setDone(true) }, 800)
  }

  const next = () => (step < TOTAL_STEPS - 1 ? setStep(step + 1) : find())
  const back = () => {
    if (done) { setDone(false); setSelected(null); setBlocked(false) }
    else if (step > 0) setStep(step - 1)
  }
  const restart = async () => {
    const p = user ? await store.getPreferences() : null
    touched.current = false
    setInput({
      ...INITIAL_INPUT,
      dietRestrictions: p?.dietRestrictions ?? [],
      allergies: p?.allergies ?? [],
      servings: p?.defaultServings ?? 2
    })
    setStep(0); setDone(false); setSelected(null); setBlocked(false); setPage(0)
  }

  const toggleSave = async result => {
    if (!user) { pendingSave.current = result; setView('auth'); return }
    const id = result.recipe.id
    if (savedIds.includes(id)) {
      await store.removeSaved(id)
      setSavedIds(savedIds.filter(x => x !== id))
    } else {
      await store.saveRecipe(result.recipe, input.servings)
      setSavedIds([...savedIds, id])
    }
  }

  const header = (
    <header className="brand">
      <div className="brand-mark">🥘</div>
      <h1>Recipe Builder</h1>
      <div className="account-area">
        {user ? (
          <>
            <button className="account-chip" onClick={() => setMenuOpen(!menuOpen)}>
              {(user.name || user.email || '?')[0].toUpperCase()}
            </button>
            {menuOpen && (
              <div className="account-menu">
                <button onClick={() => { setView('saved'); setMenuOpen(false) }}>♡ Saved recipes</button>
                <button onClick={() => { setView('profile'); setMenuOpen(false) }}>⚙ Profile & preferences</button>
                <button onClick={async () => { await store.signOut(); setMenuOpen(false); setView(null) }}>Sign out</button>
              </div>
            )}
          </>
        ) : (
          <button className="btn btn-ghost signin-link" onClick={() => setView('auth')}>Sign in</button>
        )}
      </div>
    </header>
  )

  // overlay views
  if (view === 'auth') {
    return (
      <div className="app-shell">{header}
        <AuthScreen
          onDone={async () => {
            setView(null)
            if (pendingSave.current) {
              const r = pendingSave.current
              pendingSave.current = null
              await store.saveRecipe(r.recipe, input.servings)
              setSavedIds(ids => [...ids, r.recipe.id])
            }
          }}
          onCancel={() => { pendingSave.current = null; setView(null) }}
        />
      </div>
    )
  }
  if (view === 'saved') {
    return <div className="app-shell">{header}<SavedScreen onBack={() => { setView(null); store.getSaved().then(s => setSavedIds(s.map(x => x.recipe.id))) }} /></div>
  }
  if (view === 'profile') {
    return (
      <div className="app-shell">{header}
        <ProfileScreen user={user} onBack={() => setView(null)}
          onSignOut={async () => { await store.signOut(); setView(null) }} />
      </div>
    )
  }

  if (finding) {
    return (
      <div className="app-shell">{header}
        <div className="step-card finding-card">
          <div className="spinner" />
          <h2 className="step-title">Finding your recipes…</h2>
          <p className="step-sub">Filtering 60 recipes by your diet, allergies, and pantry.</p>
        </div>
      </div>
    )
  }

  if (done && blocked) {
    return (
      <div className="app-shell">{header}
        <StepCard kicker="Daily limit" title="You've used today's 10 searches"
          sub="Free searches reset at midnight. Your saved recipes are always available from the ♡ menu.">
          <div className="nav-row">
            <button className="btn btn-ghost" onClick={back}>← Back</button>
            <button className="btn btn-primary" onClick={() => setView('saved')}>View saved recipes</button>
          </div>
        </StepCard>
      </div>
    )
  }

  if (done) {
    const match = matchRecipes(recipes, {
      cuisine: input.cuisine,
      mealTime: input.mealTime,
      complexity: input.complexity,
      ingredients: input.ingredients,
      dietRestrictions: input.dietRestrictions,
      allergies: input.allergies,
      nutritionGoals: input.nutritionGoals,
      maxCalories: input.maxCalories
    }, 9)

    return (
      <div className="app-shell">{header}
        {selected
          ? <RecipeDetail result={selected} servings={input.servings}
              saved={savedIds.includes(selected.recipe.id)}
              onToggleSave={() => toggleSave(selected)}
              onBack={() => setSelected(null)} />
          : <ResultsScreen match={match} input={input} page={page} onMore={() => setPage(page + 1)}
              usage={usage} limit={GENERATION_LIMIT}
              onSelect={setSelected} onEdit={back} onRestart={restart} />}
      </div>
    )
  }

  return (
    <div className="app-shell">
      {header}

      <ProgressBar step={step} total={TOTAL_STEPS} />

      {step === 0 && (
        <StepCard kicker={`Step 1 of ${TOTAL_STEPS}`} title="What are you craving?" sub="Pick a cuisine, or let us surprise you.">
          <OptionGrid options={CUISINES} value={input.cuisine} onSelect={id => set({ cuisine: id })} />
        </StepCard>
      )}

      {step === 1 && (
        <StepCard kicker={`Step 2 of ${TOTAL_STEPS}`} title="What's in your kitchen?" sub="Add the ingredients you have on hand. Skip if you'd rather browse.">
          <IngredientInput allIngredients={ingredients} picked={input.ingredients} onChange={v => set({ ingredients: v })} />
        </StepCard>
      )}

      {step === 2 && (
        <StepCard kicker={`Step 3 of ${TOTAL_STEPS}`} title="How much effort today?" sub="We'll match recipes to your energy level.">
          <OptionGrid options={COMPLEXITIES} value={input.complexity} onSelect={id => set({ complexity: id })} />
        </StepCard>
      )}

      {step === 3 && (
        <StepCard kicker={`Step 4 of ${TOTAL_STEPS}`} title="Which meal is this for?">
          <OptionGrid options={MEAL_TIMES} value={input.mealTime} onSelect={id => set({ mealTime: id })} />
        </StepCard>
      )}

      {step === 4 && (
        <StepCard kicker={`Step 5 of ${TOTAL_STEPS}`} title="Any dietary needs?"
          sub={user && (input.dietRestrictions.length || input.allergies.length) ? 'Pre-filled from your profile — adjust freely.' : "We'll strictly exclude anything that doesn't fit."}>
          <p className="mini-label">Diet</p>
          <ChipGroup options={DIET_RESTRICTIONS} selected={input.dietRestrictions} onToggle={id => set({ dietRestrictions: toggle(input.dietRestrictions, id) })} />
          <p className="mini-label">Allergies</p>
          <ChipGroup options={ALLERGENS} selected={input.allergies} onToggle={id => set({ allergies: toggle(input.allergies, id) })} />
        </StepCard>
      )}

      {step === 5 && (
        <StepCard kicker={`Step 6 of ${TOTAL_STEPS}`} title="How many servings?" sub="Quantities and nutrition scale automatically.">
          <ServingsStepper value={input.servings} onChange={v => set({ servings: v })} />
        </StepCard>
      )}

      {step === 6 && (
        <StepCard kicker={`Step 7 of ${TOTAL_STEPS}`} title="Any nutrition goals?" sub="Optional — helps us rank your matches.">
          <ChipGroup options={NUTRITION_GOALS} selected={input.nutritionGoals} onToggle={id => set({ nutritionGoals: toggle(input.nutritionGoals, id) })} />
          <div className="kcal-row">
            <input
              type="number" min="100" max="2000" placeholder="e.g. 600"
              value={input.maxCalories}
              onChange={e => set({ maxCalories: e.target.value })}
            />
            <span>max calories per serving (optional)</span>
          </div>
        </StepCard>
      )}

      <div className="nav-row">
        <button className="btn btn-ghost" onClick={back} style={{ visibility: step === 0 ? 'hidden' : 'visible' }}>
          ← Back
        </button>
        <div>
          {stepSkippable(step, input) && (
            <button className="btn btn-ghost" onClick={next}>Skip</button>
          )}
          <button className="btn btn-primary" disabled={!stepValid(step, input)} onClick={next}>
            {step === TOTAL_STEPS - 1 ? 'Find my recipe' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  )
}

function stepValid(step, input) {
  switch (step) {
    case 0: return input.cuisine !== undefined
    case 2: return input.complexity !== null
    case 3: return input.mealTime !== null
    default: return true
  }
}

function stepSkippable(step, input) {
  switch (step) {
    case 1: return input.ingredients.length === 0
    case 4: return input.dietRestrictions.length === 0 && input.allergies.length === 0
    case 6: return input.nutritionGoals.length === 0 && !input.maxCalories
    default: return false
  }
}
