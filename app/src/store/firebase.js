// Firebase-mode store: real accounts (Firebase Auth) + Firestore with
// offline persistence. Activates automatically once firebase-config.js
// is filled in. Matches the schema in DATABASE.md.
//
// Note: Google sign-in requires the app to run over http(s) — use
// `npm run dev` or Firebase Hosting, not a file:// page.

import { initializeApp } from 'firebase/app'
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider,
  updateProfile, signOut as fbSignOut
} from 'firebase/auth'
import {
  initializeFirestore, persistentLocalCache,
  doc, getDoc, setDoc, deleteDoc, collection, getDocs,
  serverTimestamp, query, orderBy
} from 'firebase/firestore'
import { firebaseConfig } from '../firebase-config.js'
import { localStore } from './local.js'

let auth, db

const userDoc = (...path) => doc(db, 'users', auth.currentUser.uid, ...path)

export const firebaseStore = {
  mode: 'firebase',

  init(onUserChange) {
    const app = initializeApp(firebaseConfig)
    auth = getAuth(app)
    db = initializeFirestore(app, { localCache: persistentLocalCache() })
    onAuthStateChanged(auth, u =>
      onUserChange(u ? { name: u.displayName ?? u.email, email: u.email, uid: u.uid } : null))
  },

  async signUp({ name, email, password }) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName: name })
    await setDoc(doc(db, 'users', cred.user.uid), {
      displayName: name, email, createdAt: serverTimestamp()
    }, { merge: true })
    return cred.user
  },

  async signIn({ email, password }) {
    return (await signInWithEmailAndPassword(auth, email, password)).user
  },

  async signInGoogle() {
    const cred = await signInWithPopup(auth, new GoogleAuthProvider())
    await setDoc(doc(db, 'users', cred.user.uid), {
      displayName: cred.user.displayName, email: cred.user.email
    }, { merge: true })
    return cred.user
  },

  async signOut() { await fbSignOut(auth) },

  async getPreferences() {
    if (!auth.currentUser) return null
    const snap = await getDoc(userDoc('preferences', 'default'))
    return snap.exists() ? snap.data() : null
  },

  async savePreferences(prefs) {
    await setDoc(userDoc('preferences', 'default'), prefs)
  },

  async getSaved() {
    if (!auth.currentUser) return []
    const snap = await getDocs(query(
      collection(db, 'users', auth.currentUser.uid, 'savedRecipes'),
      orderBy('savedAt', 'desc')))
    return snap.docs.map(d => d.data())
  },

  async saveRecipe(recipe, servingsChosen) {
    await setDoc(userDoc('savedRecipes', recipe.id), {
      recipe, servingsChosen, savedAt: Date.now()
    })
  },

  async removeSaved(recipeId) {
    await deleteDoc(userDoc('savedRecipes', recipeId))
  },

  async isSaved(recipeId) {
    const snap = await getDoc(userDoc('savedRecipes', recipeId))
    return snap.exists()
  },

  // Usage: per-account in Firestore; per-device (localStorage) when signed out.
  async getUsage() {
    if (!auth.currentUser) return localStore.getUsage()
    const today = new Date().toISOString().slice(0, 10)
    const snap = await getDoc(doc(db, 'users', auth.currentUser.uid))
    const d = snap.exists() ? snap.data() : {}
    return d.usageDate === today
      ? { date: today, count: d.generationsToday ?? 0 }
      : { date: today, count: 0 }
  },

  async incrementUsage() {
    if (!auth.currentUser) return localStore.incrementUsage()
    const u = await this.getUsage()
    const next = { date: u.date, count: u.count + 1 }
    await setDoc(doc(db, 'users', auth.currentUser.uid),
      { usageDate: next.date, generationsToday: next.count }, { merge: true })
    return next
  }
}
