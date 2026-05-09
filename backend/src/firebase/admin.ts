import admin from 'firebase-admin'
import path from 'path'

// Initialize Firebase Admin SDK
// Using service account key file (serviceAccountKey.json in backend directory)

let app: admin.app.App

try {
  // Try to initialize with existing app first
  app = admin.app()
} catch (error) {
  // Initialize new app with service account key
  const serviceAccount = require(path.join(__dirname, '../../serviceAccountKey.json'))
  
  app = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  })
  
  console.log('✅ Firebase Admin initialized successfully')
}

export const db = admin.firestore()
export const auth = admin.auth()

export default app
