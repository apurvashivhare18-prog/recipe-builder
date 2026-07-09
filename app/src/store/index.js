// Picks the storage backend: Firebase once configured, localStorage until then.
import { isFirebaseConfigured } from '../firebase-config.js'
import { localStore } from './local.js'
import { firebaseStore } from './firebase.js'

export const store = isFirebaseConfigured() ? firebaseStore : localStore
