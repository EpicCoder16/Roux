// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'
import { getAnalytics } from 'firebase/analytics'

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyB-omxEJgIeJwwKyhOV562gJmgR6R2qlDQ',
  authDomain: 'roux-89930.firebaseapp.com',
  projectId: 'roux-89930',
  storageBucket: 'roux-89930.firebasestorage.app',
  messagingSenderId: '987754656167',
  appId: '1:987754656167:web:0c6f591b593ad40c75c682',
  measurementId: 'G-GTS5MN2R80'
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase services
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null

export default app
