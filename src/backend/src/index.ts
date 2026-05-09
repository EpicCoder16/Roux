import express, { Request, Response } from 'express'
import cors from 'cors'
import { initDatabase } from './db/database'
// Initialize Firebase Admin (import triggers initialization)
import './firebase/admin'

// Routes
import authRoutes from './routes/auth'
import userRoutes from './routes/users'
import recipeRoutes from './routes/recipes'
import searchRoutes from './routes/search'
import shopRoutes from './routes/shop'
import completionRoutes from './routes/completions'
import dailyChallengeRoutes from './routes/dailyChallenges'
import progressionRoutes from './routes/progression'
import earningsRoutes from './routes/earnings'
import withdrawalRoutes from './routes/withdrawals'
import subscriptionRoutes from './routes/subscription'

const app = express()
const PORT = process.env.PORT || 8080

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173', // Vite default
  credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Initialize database
try {
  initDatabase()
  console.log('✅ Database initialized')
} catch (error: any) {
  console.error('❌ Database initialization failed:', error.message)
  // Don't crash - continue anyway (database might already exist)
}

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/recipes', recipeRoutes)
app.use('/api/search', searchRoutes)
app.use('/api/shop', shopRoutes)
app.use('/api/completions', completionRoutes)
app.use('/api/daily-challenges', dailyChallengeRoutes)
app.use('/api/progression', progressionRoutes)
app.use('/api/earnings', earningsRoutes)
app.use('/api/withdrawals', withdrawalRoutes)
app.use('/api/subscription', subscriptionRoutes)

// Serve images (if uploads folder exists)
app.use('/uploads', express.static('uploads'))

// Error handling middleware (should be last, after all routes)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err)
  res.status(500).json({ error: err.message || 'Internal server error' })
})

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`)
  console.log(`✅ Health check: http://localhost:${PORT}/health`)
  console.log(`✅ API endpoint: http://localhost:${PORT}/api`)
})
