import React, { useState, useEffect } from 'react'
import { store } from './store/index.js'
import { StepCard, ChipGroup, ServingsStepper } from './components.jsx'
import { DIET_RESTRICTIONS, ALLERGENS } from './flowConfig.js'
import { RecipeDetail } from './results.jsx'

const toggle = (list, id) =>
  list.includes(id) ? list.filter(x => x !== id) : [...list, id]

export function AuthScreen({ onDone, onCancel }) {
  const isLocal = store.mode === 'local'
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true); setError('')
    try {
      if (mode === 'signup' || isLocal) await store.signUp(form)
      else await store.signIn(form)
      onDone()
    } catch (e) {
      setError(friendlyAuthError(e))
    } finally { setBusy(false) }
  }

  const google = async () => {
    setBusy(true); setError('')
    try { await store.signInGoogle(); onDone() }
    catch (e) { setError(friendlyAuthError(e)) }
    finally { setBusy(false) }
  }

  const valid = form.email.includes('@') &&
    (isLocal || form.password.length >= 6) &&
    (mode === 'signin' || form.name.trim() || isLocal)

  return (
    <StepCard
      kicker={isLocal ? 'Device profile' : mode === 'signup' ? 'Create account' : 'Welcome back'}
      title={isLocal ? 'Set up your profile' : mode === 'signup' ? 'Join Recipe Builder' : 'Sign in'}
      sub={isLocal
        ? 'Stored on this device only. Cloud accounts activate automatically once Firebase is connected.'
        : 'Your saved recipes and preferences sync across devices.'}
    >
      {(mode === 'signup' || isLocal) && (
        <input className="ing-input auth-field" placeholder="Your name"
          value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
      )}
      <input className="ing-input auth-field" type="email" placeholder="Email"
        value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
      {!isLocal && (
        <input className="ing-input auth-field" type="password" placeholder="Password (min 6 characters)"
          value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
          onKeyDown={e => e.key === 'Enter' && valid && submit()} />
      )}

      {error && <p className="auth-error">{error}</p>}

      <div className="auth-actions">
        <button className="btn btn-primary" disabled={!valid || busy} onClick={submit}>
          {busy ? '…' : isLocal ? 'Save profile' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>
        {!isLocal && (
          <button className="btn btn-ghost" disabled={busy} onClick={google}>
            Continue with Google
          </button>
        )}
      </div>

      {!isLocal && (
        <p className="auth-switch">
          {mode === 'signup' ? 'Already have an account?' : 'New here?'}{' '}
          <button onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError('') }}>
            {mode === 'signup' ? 'Sign in' : 'Create one'}
          </button>
        </p>
      )}

      <div className="nav-row">
        <button className="btn btn-ghost" onClick={onCancel}>← Back</button>
      </div>
    </StepCard>
  )
}

function friendlyAuthError(e) {
  const code = e?.code ?? ''
  if (code.includes('invalid-credential') || code.includes('wrong-password')) return 'Email or password is incorrect.'
  if (code.includes('email-already-in-use')) return 'An account with this email already exists — try signing in.'
  if (code.includes('weak-password')) return 'Password needs at least 6 characters.'
  if (code.includes('invalid-email')) return 'That email address doesn’t look right.'
  return e?.message ?? 'Something went wrong — please try again.'
}

export function SavedScreen({ onBack }) {
  const [saved, setSaved] = useState(null)
  const [open, setOpen] = useState(null)

  const load = () => store.getSaved().then(setSaved)
  useEffect(() => { load() }, [])

  if (open) {
    return (
      <RecipeDetail
        result={{ recipe: open.recipe, score: 1, ingredients: { have: [], missing: [], matchedUser: [] } }}
        servings={open.servingsChosen}
        saved={true}
        onToggleSave={async () => { await store.removeSaved(open.recipe.id); setOpen(null); load() }}
        onBack={() => setOpen(null)}
      />
    )
  }

  return (
    <StepCard kicker="Your collection" title="Saved recipes"
      sub={saved?.length ? `${saved.length} recipe${saved.length > 1 ? 's' : ''} — available offline once Firebase sync is on.` : undefined}>
      {saved === null && <p className="step-sub">Loading…</p>}
      {saved?.length === 0 && (
        <p className="step-sub">Nothing saved yet. Find a recipe you like and tap ♡ Save.</p>
      )}
      {saved?.map(s => (
        <button key={s.recipe.id} className="saved-row" onClick={() => setOpen(s)}>
          <span className="saved-name">{s.recipe.name}</span>
          <span className="saved-meta">
            {s.recipe.nutritionPerServing.calories} kcal · {s.recipe.prepTimeMinutes + s.recipe.cookTimeMinutes} min
          </span>
        </button>
      ))}
      <div className="nav-row">
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
      </div>
    </StepCard>
  )
}

export function ProfileScreen({ user, onBack, onSignOut }) {
  const [prefs, setPrefs] = useState(null)
  const [savedFlash, setSavedFlash] = useState(false)

  useEffect(() => {
    store.getPreferences().then(p => setPrefs(p ?? {
      dietRestrictions: [], allergies: [], defaultServings: 2
    }))
  }, [])

  const save = async () => {
    await store.savePreferences(prefs)
    setSavedFlash(true)
    setTimeout(() => setSavedFlash(false), 2000)
  }

  if (!prefs) return <StepCard kicker="Profile" title="Loading…" />

  return (
    <StepCard kicker="Profile" title={user.name || user.email}
      sub={`${user.email} · ${store.mode === 'local' ? 'stored on this device' : 'synced via Firebase'}. These defaults pre-fill every new recipe search.`}>

      <p className="mini-label">Default diet</p>
      <ChipGroup options={DIET_RESTRICTIONS} selected={prefs.dietRestrictions}
        onToggle={id => setPrefs({ ...prefs, dietRestrictions: toggle(prefs.dietRestrictions, id) })} />

      <p className="mini-label">Allergies</p>
      <ChipGroup options={ALLERGENS} selected={prefs.allergies}
        onToggle={id => setPrefs({ ...prefs, allergies: toggle(prefs.allergies, id) })} />

      <p className="mini-label">Usual servings</p>
      <ServingsStepper value={prefs.defaultServings}
        onChange={v => setPrefs({ ...prefs, defaultServings: v })} />

      <div className="nav-row">
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <div>
          <button className="btn btn-ghost" onClick={onSignOut}>Sign out</button>
          <button className="btn btn-primary" onClick={save}>
            {savedFlash ? '✓ Saved' : 'Save preferences'}
          </button>
        </div>
      </div>
    </StepCard>
  )
}
