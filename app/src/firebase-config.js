// Firebase web app config for project: apurva-receipe-builder-01
// (This config is safe to ship in client code — security comes from
// Firestore rules and Auth, not from hiding these values.)
export const firebaseConfig = {
  apiKey: 'AIzaSyBuMCtWCTIZiDXMofByWBrM6IrqlbyM4WA',
  authDomain: 'apurva-receipe-builder-01.firebaseapp.com',
  projectId: 'apurva-receipe-builder-01',
  storageBucket: 'apurva-receipe-builder-01.firebasestorage.app',
  messagingSenderId: '326802376360',
  appId: '1:326802376360:web:c9e7b00a56bbcf28b9249d',
  measurementId: 'G-QY162B5BKF'
}

export const isFirebaseConfigured = () => Boolean(firebaseConfig.projectId)
