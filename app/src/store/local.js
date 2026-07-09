// Local-mode store: profiles, preferences and saved recipes in localStorage.
// Active until Firebase is configured (see FIREBASE_SETUP.md).
// No passwords are stored — local mode is a device profile, not real auth.

const KEYS = { user: 'rb_user', prefs: 'rb_prefs', saved: 'rb_saved', usage: 'rb_usage' }

export const GENERATION_LIMIT = 10
const today = () => new Date().toISOString().slice(0, 10)

const read = (k, fallback) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? fallback } catch { return fallback }
}
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v))

let listeners = []
const emit = user => listeners.forEach(fn => fn(user))

export const localStore = {
  mode: 'local',

  init(onUserChange) {
    listeners.push(onUserChange)
    onUserChange(read(KEYS.user, null))
  },

  async signUp({ name, email }) {
    const user = { name, email, createdAt: Date.now() }
    write(KEYS.user, user)
    emit(user)
    return user
  },

  // in local mode sign-in and sign-up are the same thing
  async signIn(creds) { return this.signUp(creds) },
  async signInGoogle() { throw new Error('Google sign-in needs Firebase — see FIREBASE_SETUP.md') },

  async signOut() {
    localStorage.removeItem(KEYS.user)
    emit(null)
  },

  async getPreferences() { return read(KEYS.prefs, null) },
  async savePreferences(prefs) { write(KEYS.prefs, prefs) },

  async getSaved() { return read(KEYS.saved, []) },

  async saveRecipe(recipe, servingsChosen) {
    const saved = read(KEYS.saved, []).filter(s => s.recipe.id !== recipe.id)
    saved.unshift({ recipe, servingsChosen, savedAt: Date.now() })
    write(KEYS.saved, saved)
  },

  async removeSaved(recipeId) {
    write(KEYS.saved, read(KEYS.saved, []).filter(s => s.recipe.id !== recipeId))
  },

  async isSaved(recipeId) {
    return read(KEYS.saved, []).some(s => s.recipe.id === recipeId)
  },

  async getUsage() {
    const u = read(KEYS.usage, null)
    return u?.date === today() ? u : { date: today(), count: 0 }
  },

  async incrementUsage() {
    const u = await this.getUsage()
    const next = { date: u.date, count: u.count + 1 }
    write(KEYS.usage, next)
    return next
  }
}
